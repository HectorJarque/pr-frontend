import { Injectable, signal } from '@angular/core';
import { DatosSesion } from '../model/modelos';

const CLAVE = 'ordexa.sesion';

@Injectable({ providedIn: 'root' })
export class Sesion {
  private readonly datos = signal<DatosSesion | null>(leer());

  token(): string | null {
    return this.activa() ? this.datos()!.token : null;
  }

  correo(): string {
    return this.datos()?.correo ?? '';
  }

  activa(): boolean {
    const datos = this.datos();
    return datos !== null && Date.parse(datos.expiraEn) > Date.now();
  }

  caducada(): boolean {
    return this.datos() !== null && !this.activa();
  }

  abrir(datos: DatosSesion): void {
    sessionStorage.setItem(CLAVE, JSON.stringify(datos));
    this.datos.set(datos);
  }

  cerrar(): void {
    sessionStorage.removeItem(CLAVE);
    this.datos.set(null);
  }
}

function leer(): DatosSesion | null {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE) ?? 'null') as DatosSesion | null;
  } catch {
    return null;
  }
}
