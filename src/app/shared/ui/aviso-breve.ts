import { Component, input } from '@angular/core';

@Component({
  selector: 'app-aviso-breve',
  template: `{{ texto() }}`,
  styles: `
    :host {
      position: fixed;
      bottom: var(--esp-24);
      left: 50%;
      z-index: 2;
      min-width: 280px;
      padding: var(--esp-12) var(--esp-16);
      transform: translateX(-50%);
      border-radius: var(--radius-control);
      background: var(--color-tinta);
      color: var(--color-superficie);
      font: var(--texto-cuerpo-peq);
    }
  `,
  host: { role: 'status' },
})
export class AvisoBreve {
  readonly texto = input.required<string>();
}
