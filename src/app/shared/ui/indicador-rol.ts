import { Component, input } from '@angular/core';
import { NOMBRES_ROL } from '../../core/data/roles.data';
import { Rol } from '../../core/model/modelos';

@Component({
  selector: 'app-indicador-rol',
  template: `<span class="marca" [class]="rol()" aria-hidden="true"></span>{{ nombres[rol()] }}`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--esp-8);
      font: var(--texto-etiqueta);
    }
    .marca {
      width: 8px;
      height: 8px;
      border: 1px solid currentColor;
    }
    .marca.ADMIN {
      background: currentColor;
    }
    .marca.EDITOR {
      background: linear-gradient(transparent 50%, currentColor 50%);
    }
  `,
})
export class IndicadorRol {
  readonly rol = input.required<Rol>();
  protected readonly nombres = NOMBRES_ROL;
}
