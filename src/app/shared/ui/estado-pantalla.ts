import { Component, input, output } from '@angular/core';
import { Boton } from './boton';
import { Icono } from './icono';

@Component({
  selector: 'app-estado-pantalla',
  imports: [Boton, Icono],
  template: `
    @if (tipo() === 'cargando') {
      <div class="barras" role="status" aria-label="Cargando">
        <span></span><span></span><span></span><span class="corta"></span>
      </div>
    } @else {
      <app-icono [nombre]="tipo() === 'error' ? 'alerta' : 'inventario'" [tamano]="32" />
      <h2>{{ titulo() }}</h2>
      <p>{{ texto() }}</p>
      @if (accion()) {
        <button app-boton tipo="secundario" type="button" (click)="pulsada.emit()">
          {{ accion() }}
        </button>
      }
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--esp-12);
      padding: var(--esp-48) var(--esp-16);
      text-align: center;
      color: var(--color-texto-suave);
    }
    :host(.error) app-icono {
      color: var(--color-error);
    }
    h2 {
      color: var(--color-tinta);
      font: var(--texto-subtitulo);
    }
    .barras {
      display: flex;
      flex-direction: column;
      gap: var(--esp-12);
      width: min(480px, 100%);
    }
    .barras span {
      height: 64px;
      background: var(--color-fondo-alt);
    }
    .barras .corta {
      width: 63%;
      height: 16px;
    }
  `,
  host: { '[class]': 'tipo()' },
})
export class EstadoPantalla {
  readonly tipo = input<'vacio' | 'error' | 'cargando'>('vacio');
  readonly titulo = input('');
  readonly texto = input('');
  readonly accion = input('');
  readonly pulsada = output<void>();
}
