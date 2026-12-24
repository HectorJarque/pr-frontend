import { Component, inject, input, output, signal } from '@angular/core';
import { leerErrorApi } from '../../../core/http/error-api';
import { TEXTOS_COMUNES } from '../../../shared/data/textos-comunes.data';
import { Aviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Campo } from '../../../shared/ui/campo';
import { Ventana } from '../../../shared/ui/ventana';
import { ServicioSolicitudes } from '../../deletion-requests/services/servicio-solicitudes';

const MOTIVO_MAXIMO = 300;

@Component({
  selector: 'app-ventana-solicitar-eliminacion',
  imports: [Aviso, Boton, Campo, Ventana],
  template: `
    <app-ventana titulo="Solicitar eliminación" (cerrar)="cerrar.emit()">
      @if (mensaje()) {
        <app-aviso>{{ mensaje() }}</app-aviso>
      }
      <app-campo
        etiqueta="Motivo"
        [lineas]="3"
        [error]="error()"
        [ayuda]="motivo().length + ' / 300'"
        [(valor)]="motivo"
      />
      <app-aviso tipo="aviso">No incluyas datos personales en el motivo.</app-aviso>
      <div class="acciones-ventana">
        <button app-boton tipo="secundario" type="button" (click)="cerrar.emit()">Cancelar</button>
        <button app-boton type="button" class="enviar" [cargando]="enviando()" (click)="enviar()">
          {{ enviando() ? 'Enviando' : 'Enviar solicitud' }}
        </button>
      </div>
    </app-ventana>
  `,
})
export class VentanaSolicitarEliminacion {
  readonly inventarioId = input.required<string>();
  readonly objetoId = input.required<string>();
  readonly cerrar = output<void>();
  readonly enviada = output<void>();
  private readonly solicitudes = inject(ServicioSolicitudes);

  protected readonly motivo = signal('');
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly enviando = signal(false);

  protected enviar(): void {
    const motivo = this.motivo().trim();
    this.mensaje.set('');
    this.error.set(
      !motivo
        ? 'Escribe el motivo.'
        : motivo.length > MOTIVO_MAXIMO
          ? 'El motivo admite como máximo 300 caracteres.'
          : '',
    );
    if (this.error()) {
      return;
    }
    this.enviando.set(true);
    this.solicitudes.solicitar(this.inventarioId(), this.objetoId(), motivo).subscribe({
      next: () => this.enviada.emit(),
      error: (respuesta) => {
        this.enviando.set(false);
        this.mensaje.set(
          leerErrorApi(respuesta)?.codigo === 'SOLICITUD_YA_PENDIENTE'
            ? 'Este objeto ya tiene una solicitud pendiente.'
            : TEXTOS_COMUNES.servidor,
        );
      },
    });
  }
}
