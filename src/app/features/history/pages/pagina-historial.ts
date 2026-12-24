import {
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { fechaHora } from '../../../core/format';
import { Pagina, Registro, TipoRegistro } from '../../../core/model/modelos';
import { Campo, Opcion } from '../../../shared/ui/campo';
import { EstadoPantalla } from '../../../shared/ui/estado-pantalla';
import { Paginacion } from '../../../shared/ui/paginacion';
import { ServicioInventarios } from '../../inventories/services/servicio-inventarios';
import { ServicioObjetos } from '../../items/services/servicio-objetos';
import { ServicioHistorial } from '../services/servicio-historial';

const TIPOS: Record<TipoRegistro, string> = {
  ENTRADA: 'Entrada',
  SALIDA: 'Salida',
  SOLICITUD_ELIMINACION: 'Solicitud de eliminación',
  ELIMINACION: 'Eliminación',
  RECHAZO_ELIMINACION: 'Rechazo',
};

@Component({
  selector: 'app-pagina-historial',
  imports: [Campo, EstadoPantalla, Paginacion, RouterLink],
  templateUrl: './pagina-historial.html',
})
export class PaginaHistorial {
  readonly objetoId = input<string>();
  private readonly historial = inject(ServicioHistorial);
  private readonly objetos = inject(ServicioObjetos);
  protected readonly inventarios = inject(ServicioInventarios);

  protected readonly filtro = linkedSignal(() => this.objetoId() ?? '');
  protected readonly pagina = signal(1);
  protected readonly tamano = signal(20);
  protected readonly datos = signal<Pagina<Registro> | null>(null);
  protected readonly fallo = signal(false);
  private readonly nombres = signal<Opcion[]>([]);
  protected readonly tipos = TIPOS;
  protected readonly fecha = fechaHora;
  private peticion?: Subscription;

  protected readonly opciones = computed(() => {
    const lista = this.nombres();
    const elegido = this.filtro();
    if (!elegido || lista.some((opcion) => opcion.valor === elegido)) {
      return lista;
    }
    const registro = this.datos()?.elementos.find((fila) => fila.objetoId === elegido);
    return [...lista, { valor: elegido, texto: registro?.objetoNombre ?? elegido }];
  });
  private readonly eliminados = computed(
    () =>
      new Set(
        this.datos()
          ?.elementos.filter((fila) => fila.tipo === 'ELIMINACION')
          .map((fila) => fila.objetoId),
      ),
  );

  constructor() {
    effect(() => {
      this.inventarios.activo()?.inventarioId;
      this.objetoId();
      untracked(() => {
        this.pagina.set(1);
        this.cargarObjetos();
        this.cargar();
      });
    });
  }

  protected filtrar(objetoId: string): void {
    this.filtro.set(objetoId);
    this.irAPagina(1);
  }

  protected irAPagina(pagina: number): void {
    this.pagina.set(pagina);
    this.cargar();
  }

  protected cambiarTamano(tamano: number): void {
    this.tamano.set(tamano);
    this.irAPagina(1);
  }

  protected cargar(): void {
    const inventario = this.inventarios.activo();
    this.peticion?.unsubscribe();
    if (!inventario) {
      return;
    }
    this.datos.set(null);
    this.fallo.set(false);
    this.peticion = this.historial
      .listar(inventario.inventarioId, this.filtro(), this.pagina(), this.tamano())
      .subscribe({
        next: (datos) => this.datos.set(datos),
        error: () => this.fallo.set(true),
      });
  }

  protected eliminado(registro: Registro): boolean {
    return this.eliminados().has(registro.objetoId);
  }

  protected cantidad(registro: Registro): string {
    if (registro.cantidad === null) {
      return '—';
    }
    return (registro.tipo === 'SALIDA' ? '-' : '+') + registro.cantidad;
  }

  private cargarObjetos(): void {
    const inventario = this.inventarios.activo();
    this.nombres.set([]);
    if (!inventario) {
      return;
    }
    this.objetos
      .listar(inventario.inventarioId, { texto: '', categoria: '', pagina: 1, tamano: 50 })
      .subscribe({
        next: (lista) =>
          this.nombres.set(
            lista.elementos.map((objeto) => ({ valor: objeto.id, texto: objeto.nombre })),
          ),
        error: () => this.nombres.set([]),
      });
  }
}
