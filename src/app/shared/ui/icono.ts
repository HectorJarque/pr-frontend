import { Component, input } from '@angular/core';

export type NombreIcono = 'alerta' | 'comprobado' | 'reloj' | 'ojo' | 'ojoTachado';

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
