import { Component, input } from '@angular/core';

export type TipoBoton = 'primario' | 'secundario' | 'destructivo';

@Component({
  selector: 'button[app-boton]',
  template: `
    @if (cargando()) {
      <span class="giro" aria-hidden="true"></span>
    }
    <ng-content />
  `,
  styleUrl: './boton.css',
  host: {
    '[class]': 'tipo()',
    '[class.pequeno]': 'pequeno()',
    '[class.cargando]': 'cargando()',
    '[disabled]': 'deshabilitado() || cargando()',
    '[attr.aria-busy]': 'cargando() || null',
  },
})
export class Boton {
  readonly tipo = input<TipoBoton>('primario');
  readonly pequeno = input(false);
  readonly cargando = input(false);
  readonly deshabilitado = input(false);
}
