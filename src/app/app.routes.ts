import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/muestra/pagina-muestra').then((modulo) => modulo.PaginaMuestra),
  },
];
