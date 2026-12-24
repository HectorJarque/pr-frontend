import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Sesion } from './sesion';

export const interceptorToken: HttpInterceptorFn = (peticion, siguiente) => {
  const token = inject(Sesion).token();
  const privada = peticion.url.startsWith('/api/') && !peticion.url.startsWith('/api/auth/');
  return siguiente(
    token && privada
      ? peticion.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : peticion,
  );
};
