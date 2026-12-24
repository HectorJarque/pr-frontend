import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Sesion } from '../auth/sesion';

export const interceptorErrores: HttpInterceptorFn = (peticion, siguiente) => {
  const sesion = inject(Sesion);
  const router = inject(Router);
  return siguiente(peticion).pipe(
    catchError((error: unknown) => {
      const sinSesion = error instanceof HttpErrorResponse && error.status === 401;
      if (sinSesion && !peticion.url.startsWith('/api/auth/')) {
        sesion.cerrar();
        router.navigate(['/login'], { queryParams: { motivo: 'caducada' } });
      }
      return throwError(() => error);
    }),
  );
};
