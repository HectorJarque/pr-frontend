import { Component, effect, inject, signal, untracked } from '@angular/core';
import { ROLES_ASIGNABLES } from '../../../core/data/roles.data';
import { Sesion } from '../../../core/auth/sesion';
import { estadoHttp } from '../../../core/http/estado-error';
import { Miembro, Rol } from '../../../core/model/modelos';
import { TEXTOS_COMUNES } from '../../../shared/data/textos-comunes.data';
import { Aviso, TipoAviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Campo } from '../../../shared/ui/campo';
import { EstadoPantalla } from '../../../shared/ui/estado-pantalla';
import { IndicadorRol } from '../../../shared/ui/indicador-rol';
import { ServicioInventarios } from '../../inventories/services/servicio-inventarios';
import { VentanaAnadirMiembro } from '../dialogs/ventana-anadir-miembro';
import { VentanaRetirarMiembro } from '../dialogs/ventana-retirar-miembro';
import { ServicioMiembros } from '../services/servicio-miembros';

@Component({
  selector: 'app-pagina-miembros',
  imports: [
    Aviso,
    Boton,
    Campo,
    EstadoPantalla,
    IndicadorRol,
    VentanaAnadirMiembro,
    VentanaRetirarMiembro,
  ],
  templateUrl: './pagina-miembros.html',
})
export class PaginaMiembros {
  private readonly miembros = inject(ServicioMiembros);
  protected readonly sesion = inject(Sesion);
  protected readonly inventarios = inject(ServicioInventarios);

  protected readonly roles = ROLES_ASIGNABLES;
  protected readonly lista = signal<Miembro[] | null>(null);
  protected readonly fallo = signal<'permiso' | 'error' | null>(null);
  protected readonly aviso = signal<{ tipo: TipoAviso; texto: string } | null>(null);
  protected readonly anadiendo = signal(false);
  protected readonly retirando = signal<Miembro | null>(null);
  protected readonly mensaje = signal('');
  protected readonly enviando = signal(false);

  constructor() {
    effect(() => {
      this.inventarios.activo()?.inventarioId;
      untracked(() => {
        this.aviso.set(null);
        this.cargar();
      });
    });
  }

  protected cargar(): void {
    const inventario = this.inventarios.activo();
    if (!inventario) {
      return;
    }
    this.lista.set(null);
    this.fallo.set(null);
    this.miembros.listar(inventario.inventarioId).subscribe({
      next: (lista) => this.lista.set(lista),
      error: (respuesta) => this.fallo.set(estadoHttp(respuesta) === 403 ? 'permiso' : 'error'),
    });
  }

  protected cambiarRol(miembro: Miembro, rol: string): void {
    this.aviso.set(null);
    this.miembros
      .cambiarRol(this.inventarios.activo()!.inventarioId, miembro.usuarioId, rol as Rol)
      .subscribe({
        next: () => {
          this.aviso.set({ tipo: 'exito', texto: 'Rol actualizado.' });
          this.cargar();
        },
        error: () => {
          this.aviso.set({ tipo: 'error', texto: TEXTOS_COMUNES.servidor });
          this.cargar();
        },
      });
  }

  protected anadido(): void {
    this.anadiendo.set(false);
    this.aviso.set({ tipo: 'exito', texto: 'Miembro añadido.' });
    this.cargar();
  }

  protected pedirRetirada(miembro: Miembro): void {
    this.mensaje.set('');
    this.enviando.set(false);
    this.retirando.set(miembro);
  }

  protected retirar(): void {
    this.enviando.set(true);
    this.miembros
      .retirar(this.inventarios.activo()!.inventarioId, this.retirando()!.usuarioId)
      .subscribe({
        next: () => {
          this.retirando.set(null);
          this.aviso.set(null);
          this.cargar();
        },
        error: () => {
          this.enviando.set(false);
          this.mensaje.set(TEXTOS_COMUNES.servidor);
        },
      });
  }
}
