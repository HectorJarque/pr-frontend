import { Component, computed, inject, input, output, signal } from '@angular/core';
import { leerErrorApi } from '../../../core/http/error-api';
import { Objeto, TipoMovimiento } from '../../../core/model/modelos';
import { TEXTOS_COMUNES } from '../../../shared/data/textos-comunes.data';
import { Aviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Campo, Opcion } from '../../../shared/ui/campo';
import { Ventana } from '../../../shared/ui/ventana';
import { ServicioObjetos } from '../services/servicio-objetos';

const MOVIMIENTO_MAXIMO = 1_000_000;

@Component({
  selector: 'app-ventana-movimiento',
  imports: [Aviso, Boton, Campo, Ventana],
  template: `
    <app-ventana titulo="Movimiento de stock" (cerrar)="cerrar.emit()">
      @if (mensaje()) {
        <app-aviso>{{ mensaje() }}</app-aviso>
      }
      <app-campo etiqueta="Tipo" [opciones]="tipos" [(valor)]="tipo" />
      <app-campo etiqueta="Cantidad" teclado="numeric" [error]="error()" [(valor)]="cantidad" />
      <p class="texto-dato">
        Stock actual: {{ objeto().cantidad }} &nbsp; Stock resultante: {{ resultante() }}
      </p>
      <div class="acciones-ventana">
        <button app-boton tipo="secundario" type="button" (click)="cerrar.emit()">Cancelar</button>
        <button
          app-boton
          type="button"
          class="registrar"
          [cargando]="enviando()"
          (click)="registrar()"
        >
          {{ enviando() ? 'Registrando' : 'Registrar' }}
        </button>
      </div>
    </app-ventana>
  `,
})
export class VentanaMovimiento {
  readonly inventarioId = input.required<string>();
  readonly objeto = input.required<Objeto>();
  readonly cerrar = output<void>();
  readonly registrado = output<Objeto>();
  private readonly objetos = inject(ServicioObjetos);

  protected readonly tipos: Opcion[] = [
    { valor: 'ENTRADA', texto: 'Entrada' },
    { valor: 'SALIDA', texto: 'Salida' },
  ];
  protected readonly tipo = signal('ENTRADA');
  protected readonly cantidad = signal('');
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly enviando = signal(false);

  private readonly numero = computed(() => {
    const texto = this.cantidad().trim();
    const valor = Number(texto);
    return /^\d+$/.test(texto) && valor > 0 && valor <= MOVIMIENTO_MAXIMO ? valor : null;
  });
  protected readonly resultante = computed(() => {
    const signo = this.tipo() === 'ENTRADA' ? 1 : -1;
    return this.objeto().cantidad + signo * (this.numero() ?? 0);
  });

  protected registrar(): void {
    const cantidad = this.numero();
    this.mensaje.set('');
    this.error.set(cantidad === null ? 'La cantidad debe ser un entero mayor que 0.' : '');
    if (cantidad === null) {
      return;
    }
    this.enviando.set(true);
    this.objetos
      .mover(this.inventarioId(), this.objeto().id, this.tipo() as TipoMovimiento, cantidad)
      .subscribe({
        next: (objeto) => this.registrado.emit(objeto),
        error: (respuesta) => {
          this.enviando.set(false);
          this.mensaje.set(
            leerErrorApi(respuesta)?.codigo === 'STOCK_INSUFICIENTE'
              ? 'No hay stock suficiente para esa salida.'
              : TEXTOS_COMUNES.servidor,
          );
        },
      });
  }
}
