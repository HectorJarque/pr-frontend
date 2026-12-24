import { Component, computed, DestroyRef, effect, inject, signal, untracked } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Objeto, Pagina } from '../../../core/model/modelos';
import { Aviso, TipoAviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Campo } from '../../../shared/ui/campo';
import { EstadoPantalla } from '../../../shared/ui/estado-pantalla';
import { FotoObjeto } from '../../../shared/ui/foto-objeto';
import { Paginacion } from '../../../shared/ui/paginacion';
import { Ventana } from '../../../shared/ui/ventana';
import { ServicioInventarios } from '../../inventories/services/servicio-inventarios';
import { ServicioObjetos } from '../services/servicio-objetos';

const BUSQUEDA_MAXIMA = 100;
export const ESPERA_BUSQUEDA_MS = 300;

interface Exportacion {
  tipo: TipoAviso;
  texto: string;
}

@Component({
  selector: 'app-pagina-listado',
  imports: [Aviso, Boton, Campo, EstadoPantalla, FotoObjeto, Paginacion, RouterLink, Ventana],
  templateUrl: './pagina-listado.html',
  styleUrl: './pagina-listado.css',
})
export class PaginaListado {
  private readonly objetos = inject(ServicioObjetos);
  private readonly router = inject(Router);
  protected readonly inventarios = inject(ServicioInventarios);

  protected readonly texto = signal('');
  protected readonly categoria = signal('');
  protected readonly categorias = signal<string[]>([]);
  protected readonly pagina = signal(1);
  protected readonly tamano = signal(20);
  protected readonly datos = signal<Pagina<Objeto> | null>(null);
  protected readonly fallo = signal(false);
  protected readonly exportacion = signal<Exportacion | null>(null);
  protected readonly exportando = signal(false);

  protected readonly puedeEditar = computed(() => this.inventarios.activo()?.rol !== 'LECTOR');
  protected readonly esAdmin = computed(() => this.inventarios.activo()?.rol === 'ADMIN');
  protected readonly filtrando = computed(() => !!(this.texto() || this.categoria()));
  protected readonly errorTexto = computed(() =>
    this.texto().length > BUSQUEDA_MAXIMA ? 'La búsqueda admite como máximo 100 caracteres.' : '',
  );

  private peticion?: Subscription;
  private peticionCategorias?: Subscription;
  private espera?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      this.inventarios.activo()?.inventarioId;
      untracked(() => {
        this.cargarCategorias();
        this.limpiar();
      });
    });
    inject(DestroyRef).onDestroy(() => {
      this.peticion?.unsubscribe();
      this.peticionCategorias?.unsubscribe();
      clearTimeout(this.espera);
    });
  }

  protected filtrarCategoria(valor: string): void {
    clearTimeout(this.espera);
    this.categoria.set(valor);
    this.irAPagina(1);
  }

  protected buscar(valor: string): void {
    this.texto.set(valor);
    this.pagina.set(1);
    clearTimeout(this.espera);
    this.espera = setTimeout(() => this.cargar(), ESPERA_BUSQUEDA_MS);
  }

  protected limpiar(): void {
    clearTimeout(this.espera);
    this.texto.set('');
    this.categoria.set('');
    this.pagina.set(1);
    this.cargar();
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
    if (!inventario || this.errorTexto()) {
      return;
    }
    this.datos.set(null);
    this.fallo.set(false);
    this.peticion = this.objetos
      .listar(inventario.inventarioId, {
        texto: this.texto().trim(),
        categoria: this.categoria().trim(),
        pagina: this.pagina(),
        tamano: this.tamano(),
      })
      .subscribe({
        next: (datos) => this.datos.set(datos),
        error: () => this.fallo.set(true),
      });
  }

  private cargarCategorias(): void {
    const inventario = this.inventarios.activo();
    this.peticionCategorias?.unsubscribe();
    this.categorias.set([]);
    if (!inventario) {
      return;
    }
    this.peticionCategorias = this.objetos.categorias(inventario.inventarioId).subscribe({
      next: (categorias) => this.categorias.set(categorias),
      error: () => this.categorias.set([]),
    });
  }

  protected abrir(objeto: Objeto, evento: Event): void {
    if (!(evento.target as HTMLElement).closest('a')) {
      this.router.navigate([
        '/inventarios',
        this.inventarios.activo()?.inventarioId,
        'objetos',
        objeto.id,
      ]);
    }
  }

  protected nuevo(): void {
    this.router.navigate([
      '/inventarios',
      this.inventarios.activo()?.inventarioId,
      'objetos',
      'nuevo',
    ]);
  }

  protected exportar(): void {
    this.exportando.set(true);
    this.exportacion.set({ tipo: 'aviso', texto: 'Preparando la descarga.' });
    this.objetos.exportar(this.inventarios.activo()!.inventarioId).subscribe({
      next: (archivo) => {
        const enlace = document.createElement('a');
        enlace.href = URL.createObjectURL(archivo);
        enlace.download = 'inventario.csv';
        enlace.click();
        URL.revokeObjectURL(enlace.href);
        this.exportando.set(false);
        this.exportacion.set({ tipo: 'exito', texto: 'Archivo descargado.' });
      },
      error: () => {
        this.exportando.set(false);
        this.exportacion.set({
          tipo: 'error',
          texto: 'No se ha podido exportar. Inténtalo de nuevo.',
        });
      },
    });
  }

  protected ruta(objeto: Objeto): string | null {
    const inventario = this.inventarios.activo();
    return inventario && objeto.tieneFoto
      ? this.objetos.rutaFoto(inventario.inventarioId, objeto.id)
      : null;
  }

  protected precio(valor: number | null): string {
    return valor === null
      ? '—'
      : new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(valor);
  }
}
