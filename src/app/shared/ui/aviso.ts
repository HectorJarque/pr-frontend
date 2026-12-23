import { Component, computed, input } from '@angular/core';
import { Icono, NombreIcono } from './icono';

export type TipoAviso = 'error' | 'exito' | 'aviso';

const ICONOS: Record<TipoAviso, NombreIcono> = {
  error: 'alerta',
  exito: 'comprobado',
  aviso: 'reloj',
};

@Component({
  selector: 'app-aviso',
  imports: [Icono],
  template: `
    <app-icono [nombre]="icono()" />
    <div class="texto"><ng-content /></div>
  `,
  styleUrl: './aviso.css',
  host: {
    '[class]': 'tipo()',
    '[attr.role]': "tipo() === 'error' ? 'alert' : 'status'",
  },
})
export class Aviso {
  readonly tipo = input<TipoAviso>('error');
  protected readonly icono = computed(() => ICONOS[this.tipo()]);
}
