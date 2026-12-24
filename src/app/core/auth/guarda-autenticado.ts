import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Sesion } from './sesion';

export const guardaAutenticado: CanActivateFn = () => {
  const sesion = inject(Sesion);
  if (sesion.activa()) {
    return true;
  }
  const queryParams = sesion.caducada() ? { motivo: 'caducada' } : {};
  sesion.cerrar();
  return inject(Router).createUrlTree(['/login'], { queryParams });
};
