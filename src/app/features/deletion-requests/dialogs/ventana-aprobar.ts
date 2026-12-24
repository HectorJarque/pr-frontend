import { Component, input, output } from '@angular/core';
import { Aviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Ventana } from '../../../shared/ui/ventana';

@Component({
  selector: 'app-ventana-aprobar',
  imports: [Aviso, Boton, Ventana],
  template: `
    <app-ventana titulo="Aprobar eliminación" (cerrar)="cerrar.emit()">
      @if (mensaje()) {
        <app-aviso>{{ mensaje() }}</app-aviso>
      }
      <p>Se eliminarán el objeto {{ nombre() }} y su foto. El historial conservará el registro.</p>
      <div class="acciones-ventana">
        <button app-boton tipo="secundario" type="button" (click)="cerrar.emit()">Cancelar</button>
        <button
          app-boton
          tipo="destructivo"
          type="button"
          class="confirmar"
          [cargando]="enviando()"
          (click)="confirmar.emit()"
        >
          {{ enviando() ? 'Procesando' : 'Aprobar y eliminar' }}
        </button>
      </div>
    </app-ventana>
  `,
})
export class VentanaAprobar {
  readonly nombre = input.required<string>();
  readonly mensaje = input('');
  readonly enviando = input(false);
  readonly cerrar = output<void>();
  readonly confirmar = output<void>();
}
