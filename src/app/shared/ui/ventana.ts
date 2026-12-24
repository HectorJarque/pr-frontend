import { afterNextRender, Component, ElementRef, input, output, viewChild } from '@angular/core';
import { Icono } from './icono';

@Component({
  selector: 'app-ventana',
  imports: [Icono],
  template: `
    <dialog #dialogo aria-labelledby="titulo-ventana" (cancel)="cerrar.emit()">
      <div class="cabeza">
        <h2 id="titulo-ventana" class="texto-seccion">{{ titulo() }}</h2>
        <button type="button" class="equis" aria-label="Cerrar ventana" (click)="cerrar.emit()">
          <app-icono nombre="cerrar" [tamano]="24" />
        </button>
      </div>
      <ng-content />
    </dialog>
  `,
  styles: `
    dialog {
      margin: auto;
      width: min(480px, calc(100vw - 32px));
      padding: var(--esp-24);
      border: 1px solid var(--color-tinta);
      border-radius: var(--radius-panel);
      background: var(--color-superficie);
      color: var(--color-tinta);
    }
    dialog[open] {
      display: flex;
      flex-direction: column;
      gap: var(--esp-16);
    }
    dialog::backdrop {
      background: rgb(31 35 40 / 0.5);
    }
    .cabeza {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .equis {
      display: inline-flex;
      padding: 10px;
      cursor: pointer;
    }
  `,
})
export class Ventana {
  readonly titulo = input.required<string>();
  readonly cerrar = output<void>();
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  constructor() {
    afterNextRender(() => {
      const dialogo = this.dialogo().nativeElement;
      if (dialogo.showModal) {
        dialogo.showModal();
      } else {
        dialogo.setAttribute('open', '');
      }
    });
  }
}
