import { Component, inject, signal } from '@angular/core';
import { ROLES_ASIGNABLES } from '../../../core/data/roles.data';
import { fecha } from '../../../core/format';
import { leerErrorApi } from '../../../core/http/error-api';
import { estadoHttp } from '../../../core/http/estado-error';
import { CuentaPendiente, Rol } from '../../../core/model/modelos';
import { TEXTOS_COMUNES } from '../../../shared/data/textos-comunes.data';
import { Aviso, TipoAviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Campo } from '../../../shared/ui/campo';
import { EstadoPantalla } from '../../../shared/ui/estado-pantalla';
import { ServicioInventarios } from '../../inventories/services/servicio-inventarios';
import { ServicioCuentasPendientes } from '../services/servicio-cuentas-pendientes';

@Component({
  selector: 'app-pagina-cuentas-pendientes',
  imports: [Aviso, Boton, Campo, EstadoPantalla],
  templateUrl: './pagina-cuentas-pendientes.html',
})
export class PaginaCuentasPendientes {
  private readonly cuentas = inject(ServicioCuentasPendientes);
  private readonly inventarios = inject(ServicioInventarios);

  protected readonly roles = ROLES_ASIGNABLES;
  protected readonly lista = signal<CuentaPendiente[] | null>(null);
  protected readonly fallo = signal<'permiso' | 'error' | null>(null);
  protected readonly aviso = signal<{ tipo: TipoAviso; texto: string } | null>(null);
  protected readonly aprobando = signal('');
  private readonly elegidos: Record<string, Rol> = {};
  protected readonly fecha = fecha;

  constructor() {
    this.cargar();
  }

  protected cargar(): void {
    this.fallo.set(null);
    this.cuentas.listar().subscribe({
      next: (lista) => this.lista.set(lista),
      error: (respuesta) => this.fallo.set(estadoHttp(respuesta) === 403 ? 'permiso' : 'error'),
    });
  }

  protected elegirRol(cuenta: CuentaPendiente, rol: string): void {
    this.elegidos[cuenta.id] = rol as Rol;
  }

  protected aprobar(cuenta: CuentaPendiente): void {
    const inventario = this.inventarios.activo();
    if (!inventario) {
      return;
    }
    this.aviso.set(null);
    this.aprobando.set(cuenta.id);
    this.cuentas
      .aprobar(cuenta.id, inventario.inventarioId, this.elegidos[cuenta.id] ?? 'LECTOR')
      .subscribe({
        next: () => {
          this.aprobando.set('');
          this.aviso.set({ tipo: 'exito', texto: 'Cuenta aprobada. Ya aparece en Miembros.' });
          this.cargar();
        },
        error: (respuesta) => {
          this.aprobando.set('');
          this.aviso.set({
            tipo: 'error',
            texto:
              leerErrorApi(respuesta)?.codigo === 'CORREO_NO_AUTORIZADO'
                ? 'Ese correo no está en la lista autorizada. La cuenta sigue pendiente.'
                : TEXTOS_COMUNES.servidor,
          });
        },
      });
  }
}
