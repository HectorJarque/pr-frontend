import { Component, computed, input } from '@angular/core';
import { EstadoSolicitud } from '../../core/model/modelos';
import { Icono, NombreIcono } from './icono';

const ESTADOS: Record<EstadoSolicitud, { texto: string; icono: NombreIcono }> = {
  PENDIENTE: { texto: 'Pendiente', icono: 'reloj' },
  APROBADA: { texto: 'Aprobada', icono: 'comprobado' },
  RECHAZADA: { texto: 'Rechazada', icono: 'cruz' },
};

@Component({
  selector: 'app-indicador-solicitud',
  imports: [Icono],
  template: `<app-icono [nombre]="dato().icono" [tamano]="16" />{{ dato().texto }}`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--esp-8);
      font: var(--texto-etiqueta);
    }
    :host(.PENDIENTE) {
      color: var(--color-aviso);
    }
    :host(.APROBADA) {
      color: var(--color-exito);
    }
    :host(.RECHAZADA) {
      color: var(--color-error);
    }
  `,
  host: { '[class]': 'estado()' },
})
export class IndicadorSolicitud {
  readonly estado = input.required<EstadoSolicitud>();
  protected readonly dato = computed(() => ESTADOS[this.estado()]);
}
