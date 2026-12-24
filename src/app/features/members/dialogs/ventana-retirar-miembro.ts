import { Component, input, output } from '@angular/core';
import { Aviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Ventana } from '../../../shared/ui/ventana';

@Component({
  selector: 'app-ventana-retirar-miembro',
  imports: [Aviso, Boton, Ventana],
  template: `
    <app-ventana titulo="Retirar acceso" (cerrar)="cerrar.emit()">
      @if (mensaje()) {
        <app-aviso>{{ mensaje() }}</app-aviso>
      }
      <p>{{ correo() }} dejará de tener acceso a este inventario.</p>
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
          {{ enviando() ? 'Procesando' : 'Retirar acceso' }}
        </button>
      </div>
    </app-ventana>
  `,
})
export class VentanaRetirarMiembro {
  readonly correo = input.required<string>();
  readonly mensaje = input('');
  readonly enviando = input(false);
  readonly cerrar = output<void>();
  readonly confirmar = output<void>();
}
