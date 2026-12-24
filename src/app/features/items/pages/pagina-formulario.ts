import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { estadoHttp } from '../../../core/http/estado-error';
import { leerErrorApi } from '../../../core/http/error-api';
import { DatosObjeto, Objeto } from '../../../core/model/modelos';
import { TEXTOS_COMUNES } from '../../../shared/data/textos-comunes.data';
import { Aviso, TipoAviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Campo } from '../../../shared/ui/campo';
import { EstadoPantalla } from '../../../shared/ui/estado-pantalla';
import { ERRORES_FOTO, SubidaFoto } from '../../../shared/ui/subida-foto';
import { ServicioInventarios } from '../../inventories/services/servicio-inventarios';
import { ServicioObjetos } from '../services/servicio-objetos';

const ERRORES_CAMPO: Record<string, string> = {
  nombre: 'El nombre es obligatorio (máximo 100 caracteres).',
  descripcion: 'La descripción admite como máximo 500 caracteres.',
  categoria: 'La categoría admite como máximo 100 caracteres.',
  cantidad: 'Debe ser un entero igual o mayor que 0.',
  precio: 'No puede ser negativo.',
  iva: 'Entre 0 y 100.',
};
const MAXIMO = 1_000_000_000;
const FOTO_FALLIDA = 'El objeto se ha guardado, pero la foto no. Puedes reintentar solo la foto.';

@Component({
  selector: 'app-pagina-formulario',
  imports: [Aviso, Boton, Campo, EstadoPantalla, SubidaFoto],
  templateUrl: './pagina-formulario.html',
  styleUrl: './pagina-formulario.css',
})
export class PaginaFormulario {
  readonly objetoId = input<string>();
  private readonly objetos = inject(ServicioObjetos);
  private readonly router = inject(Router);
  protected readonly inventarios = inject(ServicioInventarios);

  protected readonly nombre = signal('');
  protected readonly descripcion = signal('');
  protected readonly categoria = signal('');
  protected readonly cantidad = signal('0');
  protected readonly precio = signal('');
  protected readonly iva = signal('');
  protected readonly archivo = signal<File | null>(null);
  protected readonly errores = signal<Record<string, string>>({});
  protected readonly aviso = signal<{ tipo: TipoAviso; texto: string } | null>(null);
  protected readonly errorFoto = signal('');
  protected readonly guardando = signal(false);
  protected readonly cargando = signal(false);
  protected readonly fallo = signal<'no-encontrado' | 'error' | null>(null);
  private readonly original = signal<Objeto | null>(null);
  private readonly creado = signal<string | null>(null);

  protected readonly editando = computed(() => !!(this.objetoId() || this.creado()));
  protected readonly puedeEditar = computed(() => this.inventarios.activo()?.rol !== 'LECTOR');
  protected readonly fotoActual = computed(() => {
    const objeto = this.original();
    const inventario = this.inventarios.activo();
    return objeto?.tieneFoto && inventario
      ? this.objetos.rutaFoto(inventario.inventarioId, objeto.id)
      : null;
  });

  constructor() {
    effect(() => {
      this.objetoId();
      this.inventarios.activo()?.inventarioId;
      untracked(() => this.cargar());
    });
  }

  protected cargar(): void {
    const id = this.objetoId();
    const inventario = this.inventarios.activo();
    this.fallo.set(null);
    if (!id || !inventario) {
      return;
    }
    this.cargando.set(true);
    this.objetos.ficha(inventario.inventarioId, id).subscribe({
      next: (objeto) => {
        this.rellenar(objeto);
        this.cargando.set(false);
      },
      error: (respuesta) => {
        this.cargando.set(false);
        this.fallo.set([400, 404].includes(estadoHttp(respuesta)) ? 'no-encontrado' : 'error');
      },
    });
  }

  protected cancelar(): void {
    this.ir(this.objetoId() ?? this.creado() ?? undefined);
  }

  protected guardar(evento: Event): void {
    evento.preventDefault();
    const inventario = this.inventarios.activo()?.inventarioId;
    const datos = this.validar();
    this.aviso.set(null);
    this.errorFoto.set('');
    if (!inventario || !datos) {
      return;
    }
    this.guardando.set(true);
    const id = this.objetoId() ?? this.creado();
    const peticion = id
      ? this.objetos.editar(inventario, id, datos)
      : this.objetos.crear(inventario, datos);
    peticion.subscribe({
      next: (objeto) => this.guardado(inventario, objeto),
      error: (respuesta) => {
        this.guardando.set(false);
        const campos = leerErrorApi(respuesta)?.campos ?? [];
        if (campos.length) {
          this.errores.set(
            Object.fromEntries(campos.map((campo) => [campo, ERRORES_CAMPO[campo] ?? ''])),
          );
        } else {
          this.aviso.set({ tipo: 'error', texto: TEXTOS_COMUNES.servidor });
        }
      },
    });
  }

  private guardado(inventarioId: string, objeto: Objeto): void {
    const archivo = this.archivo();
    if (!archivo) {
      this.ir(objeto.id);
      return;
    }
    const nuevo = !this.objetoId();
    this.objetos.subirFoto(inventarioId, objeto.id, archivo).subscribe({
      next: () => this.ir(objeto.id),
      error: (respuesta) => {
        this.guardando.set(false);
        if (nuevo) {
          this.creado.set(objeto.id);
        }
        this.errorFoto.set(this.mensajeFoto(respuesta));
        this.aviso.set({ tipo: 'aviso', texto: FOTO_FALLIDA });
      },
    });
  }

  private mensajeFoto(respuesta: unknown): string {
    if (estadoHttp(respuesta) === 503) {
      return ERRORES_FOTO.ocupado;
    }
    if (estadoHttp(respuesta) === 413) {
      return ERRORES_FOTO.peso;
    }
    if (estadoHttp(respuesta) === 415) {
      return ERRORES_FOTO.formato;
    }
    return leerErrorApi(respuesta)?.codigo === 'NO_ES_UNA_IMAGEN'
      ? ERRORES_FOTO.imagen
      : ERRORES_FOTO.general;
  }

  private validar(): DatosObjeto | null {
    const nombre = this.nombre().trim();
    const descripcion = this.descripcion().trim();
    const categoria = this.categoria().trim();
    const decimal = (texto: string) =>
      texto.trim() === '' ? null : Number(texto.trim().replace(',', '.'));
    const precio = decimal(this.precio());
    const iva = decimal(this.iva());
    const cantidad = Number(this.cantidad().trim() || '0');
    const fuera = (valor: number | null, maximo: number) =>
      valor !== null && !(valor >= 0 && valor <= maximo);
    const mal: Record<string, boolean> = {
      nombre: !nombre || nombre.length > 100,
      descripcion: descripcion.length > 500,
      categoria: categoria.length > 100,
      cantidad:
        !this.editando() && !(Number.isInteger(cantidad) && cantidad >= 0 && cantidad <= MAXIMO),
      precio: fuera(precio, MAXIMO),
      iva: fuera(iva, 100),
    };
    const campos = Object.keys(mal).filter((campo) => mal[campo]);
    this.errores.set(Object.fromEntries(campos.map((campo) => [campo, ERRORES_CAMPO[campo]])));
    if (campos.length) {
      return null;
    }
    const datos: DatosObjeto = {
      nombre,
      descripcion,
      categoria: categoria || null,
      precio,
      iva,
    };
    return this.editando() ? datos : { ...datos, cantidad };
  }

  private rellenar(objeto: Objeto): void {
    this.original.set(objeto);
    this.nombre.set(objeto.nombre);
    this.descripcion.set(objeto.descripcion);
    this.categoria.set(objeto.categoria ?? '');
    this.precio.set(objeto.precio?.toString().replace('.', ',') ?? '');
    this.iva.set(objeto.iva?.toString().replace('.', ',') ?? '');
  }

  private ir(objetoId?: string): void {
    const base = ['/inventarios', this.inventarios.activo()?.inventarioId, 'objetos'];
    this.router.navigate(objetoId ? [...base, objetoId] : base);
  }
}
