import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {CapacitorSQLite,SQLiteConnection,SQLiteDBConnection} from '@capacitor-community/sqlite';
import { environment } from 'src/environments/environment';
import { Animal } from '../models/animal.model';

@Injectable({
  providedIn: 'root'
})

export class DatabaseService {

  private sqlite: SQLiteConnection;
  private db: SQLiteDBConnection | null = null;

  private readonly DATABASE_NAME = environment.databaseName;
  private readonly TABLE_ANIMALS = environment.tableNameAnimal;
  private readonly TABLE_USERS = 'users';

  constructor() {
    this.sqlite = new SQLiteConnection(CapacitorSQLite);
  }

  async initializeDatabase(): Promise<boolean> {

    try {

      const platform = Capacitor.getPlatform();

      if (platform === 'web') {
        console.warn('SQLite desativado no navegador');
        return true;
      }

      await this.sqlite.checkConnectionsConsistency();

      const isConnection = await this.sqlite.isConnection(this.DATABASE_NAME, false);

      if (isConnection.result) {

        this.db = await this.sqlite.retrieveConnection(this.DATABASE_NAME, false);

      } else {

        this.db = await this.sqlite.createConnection(
                                    this.DATABASE_NAME,
                                    false,
                                    'no-encryption',
                                    1,
                                    false
                                  );
      }

      await this.db.open();
      await this.createTables();

      console.log('Banco inicializado');
      return true;

    } catch (error) {

      console.error('Erro ao iniciar banco:', error);
      return false;
    }
  }

  private async createTables() {

    this.checkDatabase();

    await this.db!.execute(`
      CREATE TABLE IF NOT EXISTS ${this.TABLE_ANIMALS} (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        image TEXT,
        type TEXT,
        latitude REAL NOT NULL,
        longitude REAL NOT NULL,
        timestamp DATETIME
        DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await this.db!.execute(`
      CREATE TABLE IF NOT EXISTS ${this.TABLE_USERS} (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario TEXT NOT NULL,
        senha TEXT NOT NULL
      );
    `);
  }

  async addUser(usuario: string, senha: string): Promise<number> {

    this.checkDatabase();

    const result =
      await this.db!.run(
        `INSERT INTO
        ${this.TABLE_USERS}
        (
          usuario,
          senha
        )
        VALUES (?, ?)`,
        [
          usuario,
          senha
        ]
      );

    return (result.changes?.lastId ?? 0);
  }

  async addMissingAnimal(description: string,
                         title: string,
                         image: string,
                         latitude: number,
                         longitude: number): Promise<number> {
    this.checkDatabase();

    const result = await this.db!.run(
        `INSERT INTO ${this.TABLE_ANIMALS}
        (
          description,
          title,
          image,
          latitude,
          longitude
        )
        VALUES (?, ?, ?, ?, ?)`,
        [
          description,
          title,
          image,
          latitude,
          longitude
        ]
      );

    return (result.changes?.lastId?? 0);
  }

  private mapAnimal(row: any): Animal {
    return {
      id: row.id,
      title: row.title,
      description: row.description,
      type: row.type ?? '',
      image: row.image,
      timestamp: row.timestamp,
      location: {
        latitude: row.latitude ?? 0,
        longitude: row.longitude ?? 0,
      }
    };
  }

  async getAnimals(): Promise<Animal[]> {

    this.checkDatabase();
    const result = await this.db!.query(`SELECT * FROM ${this.TABLE_ANIMALS} ORDER BY timestamp DESC`);
    const rows = result.values ?? [];
    return rows.map((row: any) => this.mapAnimal(row));
  }

  async getAnimalById(id: number): Promise<Animal | null> {

    this.checkDatabase();

    const result = await this.db!.query(`SELECT * FROM ${this.TABLE_ANIMALS} WHERE id = ?`, [id] );
    const row = result.values?.[0];
    return row ? this.mapAnimal(row) : null;
  }

  async updateAnimal(id: number, data: Partial<Animal>): Promise<boolean> {

    this.checkDatabase();

    const result = await this.db!.run(
        `UPDATE ${this.TABLE_ANIMALS}
        SET
          title = ?,
          description = ?,
          image = ?,
          latitude = ?,
          longitude = ?
        WHERE id = ?`,
        [
          data.title ?? '',
          data.description ?? '',
          data.image ?? '',
          data.location!.latitude ?? 0,
          data.location!.longitude ?? 0,
          id
        ]
      );

    return (result.changes?.changes ?? 0) > 0;
  }

  async deleteAnimal(id: number): Promise<boolean> {

    this.checkDatabase();
    const result = await this.db!.run(`DELETE FROM ${this.TABLE_ANIMALS} WHERE id = ?`, [id]);
    return (result.changes?.changes ?? 0) > 0;
  }

  async closeDatabase():Promise<void> {
    if (!this.db) {
      return;
    }

    await this.db.close();
    await this.sqlite.closeConnection(this.DATABASE_NAME, false);
    this.db = null;
  }

  isInitialized(): boolean {
    return this.db !== null;
  }

  private checkDatabase(): void {
    if (!this.db) {throw new Error('Banco não inicializado');}
  }
}