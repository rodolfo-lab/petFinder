import { Animal } from './../models/animal.model';
import { Injectable } from '@angular/core';
import { DatabaseService } from './database';

@Injectable({
  providedIn: 'root',
})
export class AnimalService {

  private animals: Animal[] = [];

  constructor(private databaseService: DatabaseService) {}

  async getAllAnimals(): Promise<Animal[]>{
    try {
      this.animals = await this.databaseService.getAnimals();
    } catch (error) {
      console.error('Erro ao carregar cães:', error);
    }
    return [...this.animals];
  }

  async getAnimal(animalId: number): Promise<Animal | undefined> {
    try {
      const animalFound = this.animals.find((animal) => animal.id === animalId);
      if (animalFound) {
        return { ...animalFound };
      }
      const animalFromDb = await this.databaseService.getAnimalById(animalId);
      return animalFromDb ?? undefined;
    } catch (error) {
      console.error('Erro ao buscar cão:', error);
      return undefined;
    }
  }

  async newAnimal(animal: Animal): Promise<number> {
    try {
      const newId = await this.databaseService.addMissingAnimal(
        animal.description,
        animal.title,
        animal.image,
        animal.location.latitude,
        animal.location.longitude
      );
      if (newId > 0) {
        await this.getAllAnimals();
      }
      return newId;
    } catch (error) {
      console.error('Erro ao criar cão:', error);
      return 0;
    }
  }

  async animalFound(animal: Animal) {
    const animalFound = await this.databaseService.deleteAnimal(animal.id);
    if (animalFound) {
      await this.getAllAnimals();
    }
    return animalFound;
  }

}
