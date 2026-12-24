import { Component, input, output, signal } from '@angular/core';
import { Aviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Campo } from '../../../shared/ui/campo';
import { Ventana } from '../../../shared/ui/ventana';

@Component({
  selector: 'app-ventana-rechazar',
  imports: [Aviso, Boton, Campo, Ventana],
  template: `
    <app-ventana titulo="Rechazar solicitud" (cerrar)="cerrar.emit()">
      @if (mensaje()) {
        <app-aviso>{{ mensaje() }}</app-aviso>
      }
      <app-campo etiqueta="Motivo del rechazo (opcional)" [lineas]="3" [(valor)]="motivo" />
      <div class="acciones-ventana">
        <button app-boton tipo="secundario" type="button" (click)="cerrar.emit()">Cancelar</button>
        <button
          app-boton
          type="button"
          class="confirmar"
          [cargando]="enviando()"
          [deshabilitado]="motivo().length > 300"
          (click)="confirmar.emit(motivo().trim())"
        >
          {{ enviando() ? 'Procesando' : 'Rechazar' }}
        </button>
      </div>
    </app-ventana>
  `,
})
export class VentanaRechazar {
  readonly mensaje = input('');
  readonly enviando = input(false);
  readonly cerrar = output<void>();
  readonly confirmar = output<string>();
  protected readonly motivo = signal('');
}
