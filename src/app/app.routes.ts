import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'animals',
    pathMatch: 'full',
  },
  {
    path: 'animals',
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/animals/animals.page').then( m => m.AnimalsPage)
      },
      {
        path: 'report',
        loadComponent: () => import('./pages/animals/animal-report/animal-report.page').then( m => m.AnimalReportPage)
      },
      {
        path: ':animalId',
        loadComponent: () => import('./pages/animals/animal-detail/animal-detail.page').then( m => m.AnimalDetailPage)
      },
    ]
  },
];
