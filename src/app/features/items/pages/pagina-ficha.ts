import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { precio } from '../../../core/format';
import { estadoHttp } from '../../../core/http/estado-error';
import { Objeto } from '../../../core/model/modelos';
import { Aviso } from '../../../shared/ui/aviso';
import { BloqueQr } from '../../../shared/ui/bloque-qr';
import { Boton } from '../../../shared/ui/boton';
import { EstadoPantalla } from '../../../shared/ui/estado-pantalla';
import { FotoObjeto } from '../../../shared/ui/foto-objeto';
import { ServicioSolicitudes } from '../../deletion-requests/services/servicio-solicitudes';
import { ServicioInventarios } from '../../inventories/services/servicio-inventarios';
import { VentanaMovimiento } from '../dialogs/ventana-movimiento';
import { VentanaSolicitarEliminacion } from '../dialogs/ventana-solicitar-eliminacion';
import { ServicioObjetos } from '../services/servicio-objetos';

@Component({
  selector: 'app-pagina-ficha',
  imports: [
    Aviso,
    BloqueQr,
    Boton,
    EstadoPantalla,
    FotoObjeto,
    RouterLink,
    VentanaMovimiento,
    VentanaSolicitarEliminacion,
  ],
  templateUrl: './pagina-ficha.html',
  styleUrl: './pagina-ficha.css',
})
export class PaginaFicha {
  readonly objetoId = input.required<string>();
  protected readonly objetos = inject(ServicioObjetos);
  private readonly solicitudes = inject(ServicioSolicitudes);
  private readonly router = inject(Router);
  protected readonly inventarios = inject(ServicioInventarios);

  protected readonly objeto = signal<Objeto | null>(null);
  protected readonly fallo = signal<'no-encontrado' | 'error' | null>(null);
  protected readonly pendiente = signal(false);
  protected readonly ventana = signal<'movimiento' | 'eliminacion' | null>(null);
  protected readonly puedeEditar = computed(() => this.inventarios.activo()?.rol !== 'LECTOR');
  protected readonly precio = precio;
  private peticion?: Subscription;

  constructor() {
    effect((alLimpiar) => {
      this.inventarios.activo()?.inventarioId;
      this.objetoId();
      untracked(() => this.cargar());
      alLimpiar(() => this.peticion?.unsubscribe());
    });
  }

  protected cargar(): void {
    const inventario = this.inventarios.activo();
    if (!inventario) {
      return;
    }
    this.objeto.set(null);
    this.fallo.set(null);
    this.pendiente.set(false);
    this.peticion = this.objetos.ficha(inventario.inventarioId, this.objetoId()).subscribe({
      next: (objeto) => {
        this.objeto.set(objeto);
        this.comprobarPendiente(inventario.inventarioId);
      },
      error: (respuesta) =>
        this.fallo.set([400, 404].includes(estadoHttp(respuesta)) ? 'no-encontrado' : 'error'),
    });
  }

  protected volver(): void {
    this.router.navigate(['/inventarios', this.inventarios.activo()?.inventarioId, 'objetos']);
  }

  protected editar(): void {
    this.router.navigate([
      '/inventarios',
      this.inventarios.activo()?.inventarioId,
      'objetos',
      this.objetoId(),
      'editar',
    ]);
  }

  protected movido(objeto: Objeto): void {
    this.objeto.set(objeto);
    this.ventana.set(null);
  }

  protected solicitada(): void {
    this.pendiente.set(true);
    this.ventana.set(null);
  }

  private comprobarPendiente(inventarioId: string): void {
    if (!this.puedeEditar()) {
      return;
    }
    this.solicitudes.listar(inventarioId, 'PENDIENTE').subscribe({
      next: (lista) =>
        this.pendiente.set(lista.some((solicitud) => solicitud.objetoId === this.objetoId())),
      error: () => this.pendiente.set(false),
    });
  }
}
