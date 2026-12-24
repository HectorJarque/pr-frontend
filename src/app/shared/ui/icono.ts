import { Component, input } from '@angular/core';

export type NombreIcono =
  | 'alerta'
  | 'buscar'
  | 'camara'
  | 'cerrar'
  | 'copiar'
  | 'cruz'
  | 'comprobado'
  | 'flechaAbajo'
  | 'flechaDerecha'
  | 'imagenTachada'
  | 'inventario'
  | 'ojo'
  | 'ojoTachado'
  | 'reloj';

@Component({
  selector: 'app-icono',
  template: `
    <svg
      [attr.width]="tamano()"
      [attr.height]="tamano()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      @switch (nombre()) {
        @case ('buscar') {
          <svg:circle cx="11" cy="11" r="8" />
          <svg:path d="m21 21-4.3-4.3" />
        }
        @case ('camara') {
          <svg:path
            d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"
          />
          <svg:circle cx="12" cy="13" r="3" />
        }
        @case ('cerrar') {
          <svg:path d="M18 6 6 18" />
          <svg:path d="m6 6 12 12" />
        }
        @case ('copiar') {
          <svg:rect width="14" height="14" x="8" y="8" rx="2" />
          <svg:path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
        }
        @case ('cruz') {
          <svg:circle cx="12" cy="12" r="10" />
          <svg:path d="m15 9-6 6" />
          <svg:path d="m9 9 6 6" />
        }
        @case ('flechaAbajo') {
          <svg:path d="m6 9 6 6 6-6" />
        }
        @case ('flechaDerecha') {
          <svg:path d="m9 18 6-6-6-6" />
        }
        @case ('imagenTachada') {
          <svg:path d="M2 2l20 20" />
          <svg:path d="M10.4 10.4a2 2 0 1 1-2.8-2.8" />
          <svg:path d="M13.5 13.5 6 21" />
          <svg:path d="m18 12 3 3" />
          <svg:path d="M3.6 3.6A2 2 0 0 0 3 5v14a2 2 0 0 0 2 2h14a2 2 0 0 0 1.4-.6" />
          <svg:path d="M21 15V5a2 2 0 0 0-2-2H9" />
        }
        @case ('inventario') {
          <svg:path
            d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
          />
          <svg:path d="m3.3 7 8.7 5 8.7-5" />
          <svg:path d="M12 22V12" />
        }
        @case ('alerta') {
          <svg:path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3" />
          <svg:path d="M12 9v4" />
          <svg:path d="M12 17h.01" />
        }
        @case ('comprobado') {
          <svg:path d="M20 6 9 17l-5-5" />
        }
        @case ('reloj') {
          <svg:circle cx="12" cy="12" r="10" />
          <svg:path d="M12 6v6l4 2" />
        }
        @case ('ojo') {
          <svg:path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <svg:circle cx="12" cy="12" r="3" />
        }
        @case ('ojoTachado') {
          <svg:path d="M9.9 4.2A9 9 0 0 1 12 4c7 0 10 8 10 8a13 13 0 0 1-1.7 2.7" />
          <svg:path d="M6.6 6.6A13.5 13.5 0 0 0 2 12s3 7 10 7a9.7 9.7 0 0 0 5.4-1.6" />
          <svg:path d="M2 2l20 20" />
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      flex: none;
    }
  `,
})
export class Icono {
  readonly nombre = input.required<NombreIcono>();
  readonly tamano = input(20);
}
