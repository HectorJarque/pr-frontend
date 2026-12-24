import { Component, computed, input, output } from '@angular/core';
import { Boton } from './boton';
import { Icono } from './icono';

@Component({
  selector: 'app-paginacion',
  imports: [Boton, Icono],
  template: `
    <label class="tamano">
      Por página:
      <select (change)="cambiarTamano.emit(+$any($event.target).value)">
        @for (opcion of opciones; track opcion) {
          <option [value]="opcion" [selected]="opcion === tamano()">{{ opcion }}</option>
        }
      </select>
      <app-icono nombre="flechaAbajo" [tamano]="16" />
    </label>
    <button
      app-boton
      tipo="secundario"
      type="button"
      class="anterior"
      [pequeno]="true"
      [deshabilitado]="pagina() <= 1"
      (click)="cambiarPagina.emit(pagina() - 1)"
    >
      Anterior
    </button>
    <span>Página {{ pagina() }} de {{ paginas() }}</span>
    <button
      app-boton
      tipo="secundario"
      type="button"
      class="siguiente"
      [pequeno]="true"
      [deshabilitado]="pagina() >= paginas()"
      (click)="cambiarPagina.emit(pagina() + 1)"
    >
      Siguiente
    </button>
  `,
  styles: `
    :host {
      display: flex;
      align-items: center;
      gap: var(--esp-12);
      min-height: 56px;
      padding: 0 var(--esp-8);
      flex-wrap: wrap;
      font: var(--texto-dato);
    }
    .tamano {
      display: flex;
      align-items: center;
      gap: var(--esp-4);
      margin-right: auto;
    }
    @media (max-width: 1023px) {
      :host {
        justify-content: space-between;
        padding: var(--esp-12) var(--esp-8);
      }
      .tamano {
        width: 100%;
      }
    }
    select {
      appearance: none;
      background: transparent;
      cursor: pointer;
    }
  `,
})
export class Paginacion {
  readonly pagina = input.required<number>();
  readonly tamano = input.required<number>();
  readonly total = input.required<number>();
  readonly cambiarPagina = output<number>();
  readonly cambiarTamano = output<number>();

  protected readonly opciones = [20, 50];
  protected readonly paginas = computed(() => Math.max(1, Math.ceil(this.total() / this.tamano())));
}
