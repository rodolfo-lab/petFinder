import { bootstrapApplication } from '@angular/platform-browser';
import { APP_INITIALIZER } from '@angular/core';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { defineCustomElements as jeepSqlite } from 'jeep-sqlite/loader';
import { DatabaseService } from './app/services/database';

jeepSqlite(window);


bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    {
      provide: APP_INITIALIZER,
      useFactory: (database: DatabaseService) => {
        return async () => {
          const initialized = await database.initializeDatabase();
          if (!initialized) {
            console.error('Erro ao inicializar o banco de dados na inicialização do app');
          }
        };
      },
      deps: [DatabaseService],
      multi: true,
    },
  ],
});
