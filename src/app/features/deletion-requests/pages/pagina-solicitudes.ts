import { Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { fecha } from '../../../core/format';
import { leerErrorApi } from '../../../core/http/error-api';
import { estadoHttp } from '../../../core/http/estado-error';
import { EstadoSolicitud, Solicitud } from '../../../core/model/modelos';
import { TEXTOS_COMUNES } from '../../../shared/data/textos-comunes.data';
import { Boton } from '../../../shared/ui/boton';
import { Campo, Opcion } from '../../../shared/ui/campo';
import { EstadoPantalla } from '../../../shared/ui/estado-pantalla';
import { IndicadorSolicitud } from '../../../shared/ui/indicador-solicitud';
import { ServicioInventarios } from '../../inventories/services/servicio-inventarios';
import { VentanaAprobar } from '../dialogs/ventana-aprobar';
import { VentanaRechazar } from '../dialogs/ventana-rechazar';
import { Decision, ServicioSolicitudes } from '../services/servicio-solicitudes';

@Component({
  selector: 'app-pagina-solicitudes',
  imports: [
    Boton,
    Campo,
    EstadoPantalla,
    IndicadorSolicitud,
    RouterLink,
    VentanaAprobar,
    VentanaRechazar,
  ],
  templateUrl: './pagina-solicitudes.html',
})
export class PaginaSolicitudes {
  private readonly solicitudes = inject(ServicioSolicitudes);
  protected readonly inventarios = inject(ServicioInventarios);

  protected readonly opciones: Opcion[] = [
    { valor: 'PENDIENTE', texto: 'Pendiente' },
    { valor: 'APROBADA', texto: 'Aprobada' },
    { valor: 'RECHAZADA', texto: 'Rechazada' },
  ];
  protected readonly estado = signal('PENDIENTE');
  protected readonly lista = signal<Solicitud[] | null>(null);
  protected readonly fallo = signal<'permiso' | 'error' | null>(null);
  protected readonly elegida = signal<{ solicitud: Solicitud; decision: Decision } | null>(null);
  protected readonly mensaje = signal('');
  protected readonly enviando = signal(false);
  protected readonly esAdmin = computed(() => this.inventarios.activo()?.rol === 'ADMIN');
  protected readonly fecha = fecha;
  private peticion?: Subscription;

  constructor() {
    effect(() => {
      this.inventarios.activo()?.inventarioId;
      untracked(() => this.cargar());
    });
  }

  protected filtrar(estado: string): void {
    this.estado.set(estado);
    this.cargar();
  }

  protected cargar(): void {
    const inventario = this.inventarios.activo();
    this.peticion?.unsubscribe();
    if (!inventario) {
      return;
    }
    this.lista.set(null);
    this.fallo.set(null);
    this.peticion = this.solicitudes
      .listar(inventario.inventarioId, this.estado() as EstadoSolicitud)
      .subscribe({
        next: (lista) => this.lista.set(lista),
        error: (respuesta) => this.fallo.set(estadoHttp(respuesta) === 403 ? 'permiso' : 'error'),
      });
  }

  protected abrir(solicitud: Solicitud, decision: Decision): void {
    this.mensaje.set('');
    this.enviando.set(false);
    this.elegida.set({ solicitud, decision });
  }

  protected cerrar(): void {
    this.elegida.set(null);
  }

  protected resolver(motivo?: string): void {
    const inventario = this.inventarios.activo();
    const actual = this.elegida();
    if (!inventario || !actual) {
      return;
    }
    this.enviando.set(true);
    this.solicitudes
      .resolver(inventario.inventarioId, actual.solicitud.id, actual.decision, motivo || undefined)
      .subscribe({
        next: () => {
          this.cerrar();
          this.cargar();
        },
        error: (respuesta) => {
          this.enviando.set(false);
          const resuelta = leerErrorApi(respuesta)?.codigo === 'SOLICITUD_YA_RESUELTA';
          this.mensaje.set(
            resuelta ? 'Esa solicitud ya estaba resuelta.' : TEXTOS_COMUNES.servidor,
          );
          if (resuelta) {
            this.cargar();
          }
        },
      });
  }
}
