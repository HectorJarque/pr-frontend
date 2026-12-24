import { HttpClient } from '@angular/common/http';
import { Component, effect, inject, input, signal } from '@angular/core';
import { Icono } from './icono';

@Component({
  selector: 'app-foto-objeto',
  imports: [Icono],
  template: `
    @if (imagen(); as url) {
      <img [src]="url" [alt]="nombre()" />
    } @else if (!ruta()) {
      <app-icono nombre="imagenTachada" [tamano]="tamanoIcono()" />
    }
  `,
  styles: `
    :host {
      display: flex;
      flex: none;
      align-items: center;
      justify-content: center;
      width: 56px;
      height: 42px;
      overflow: hidden;
      border: 1px solid var(--color-borde-suave);
      border-radius: var(--radius-control);
      background: var(--color-fondo-alt);
      color: var(--color-texto-suave);
    }
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  `,
})
export class FotoObjeto {
  readonly ruta = input<string | null>(null);
  readonly nombre = input('');
  readonly tamanoIcono = input(20);
  protected readonly imagen = signal<string | null>(null);

  constructor() {
    const http = inject(HttpClient);
    effect((alLimpiar) => {
      const ruta = this.ruta();
      if (!ruta) {
        return;
      }
      let url = '';
      const peticion = http.get(ruta, { responseType: 'blob' }).subscribe({
        next: (archivo) => {
          url = URL.createObjectURL(archivo);
          this.imagen.set(url);
        },
        error: () => this.imagen.set(null),
      });
      alLimpiar(() => {
        peticion.unsubscribe();
        this.imagen.set(null);
        if (url) {
          URL.revokeObjectURL(url);
        }
      });
    });
  }
}
