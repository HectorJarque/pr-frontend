import { Routes } from '@angular/router';
import { guardaAutenticado } from './core/auth/guarda-autenticado';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Ordexa · Entrar',
    loadComponent: () =>
      import('./features/auth/pages/pagina-login').then((modulo) => modulo.PaginaLogin),
  },
  {
    path: 'registro',
    title: 'Ordexa · Crear cuenta',
    loadComponent: () =>
      import('./features/auth/pages/pagina-registro').then((modulo) => modulo.PaginaRegistro),
  },
  {
    path: 'inventarios',
    title: 'Ordexa · Inventarios',
    canActivate: [guardaAutenticado],
    loadComponent: () =>
      import('./features/inventories/pages/pagina-selector').then(
        (modulo) => modulo.PaginaSelector,
      ),
  },
  {
    path: 'inventarios/:inventarioId',
    canActivate: [guardaAutenticado],
    loadComponent: () => import('./layout/marco-principal').then((modulo) => modulo.MarcoPrincipal),
    children: [
      {
        path: 'objetos',
        title: 'Ordexa · Objetos',
        loadComponent: () =>
          import('./features/items/pages/pagina-listado').then((modulo) => modulo.PaginaListado),
      },
      {
        path: 'objetos/nuevo',
        title: 'Ordexa · Nuevo objeto',
        loadComponent: () =>
          import('./features/items/pages/pagina-formulario').then(
            (modulo) => modulo.PaginaFormulario,
          ),
      },
      {
        path: 'objetos/:objetoId',
        title: 'Ordexa · Objeto',
        loadComponent: () =>
          import('./features/items/pages/pagina-ficha').then((modulo) => modulo.PaginaFicha),
      },
      {
        path: 'objetos/:objetoId/editar',
        title: 'Ordexa · Editar objeto',
        loadComponent: () =>
          import('./features/items/pages/pagina-formulario').then(
            (modulo) => modulo.PaginaFormulario,
          ),
      },
      {
        path: 'expositor',
        title: 'Ordexa · Expositor',
        loadComponent: () =>
          import('./features/showcase/pages/pagina-expositor').then(
            (modulo) => modulo.PaginaExpositor,
          ),
      },
      {
        path: 'historial',
        title: 'Ordexa · Historial',
        loadComponent: () =>
          import('./features/history/pages/pagina-historial').then(
            (modulo) => modulo.PaginaHistorial,
          ),
      },
      {
        path: 'solicitudes',
        title: 'Ordexa · Solicitudes',
        loadComponent: () =>
          import('./features/deletion-requests/pages/pagina-solicitudes').then(
            (modulo) => modulo.PaginaSolicitudes,
          ),
      },
      {
        path: 'miembros',
        title: 'Ordexa · Miembros',
        loadComponent: () =>
          import('./features/members/pages/pagina-miembros').then(
            (modulo) => modulo.PaginaMiembros,
          ),
      },
      {
        path: 'cuentas-pendientes',
        title: 'Ordexa · Cuentas pendientes',
        loadComponent: () =>
          import('./features/pending-accounts/pages/pagina-cuentas-pendientes').then(
            (modulo) => modulo.PaginaCuentasPendientes,
          ),
      },
      { path: '**', redirectTo: 'objetos' },
    ],
  },
  { path: '**', redirectTo: 'inventarios' },
];
