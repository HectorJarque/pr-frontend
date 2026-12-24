import { Component, inject, input, output, signal } from '@angular/core';
import { ROLES_ASIGNABLES } from '../../../core/data/roles.data';
import { leerErrorApi } from '../../../core/http/error-api';
import { Rol } from '../../../core/model/modelos';
import { TEXTOS_COMUNES } from '../../../shared/data/textos-comunes.data';
import { Aviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Campo } from '../../../shared/ui/campo';
import { Ventana } from '../../../shared/ui/ventana';
import { ServicioMiembros } from '../services/servicio-miembros';

const ERRORES: Record<string, string> = {
  YA_ES_MIEMBRO: 'Esa cuenta ya es miembro.',
  CUENTA_PENDIENTE: 'La cuenta está pendiente. Primero hay que aprobarla.',
  USUARIO_NO_ENCONTRADO: 'No hay ninguna cuenta con ese correo.',
};

@Component({
  selector: 'app-ventana-anadir-miembro',
  imports: [Aviso, Boton, Campo, Ventana],
  template: `
    <app-ventana titulo="Añadir miembro" (cerrar)="cerrar.emit()">
      @if (mensaje()) {
        <app-aviso>{{ mensaje() }}</app-aviso>
      }
      <app-campo etiqueta="Correo" tipo="email" [error]="error()" [(valor)]="correo" />
      <app-campo etiqueta="Rol" [opciones]="roles" [(valor)]="rol" />
      <div class="acciones-ventana">
        <button app-boton tipo="secundario" type="button" (click)="cerrar.emit()">Cancelar</button>
        <button app-boton type="button" class="anadir" [cargando]="enviando()" (click)="anadir()">
          Añadir
        </button>
      </div>
    </app-ventana>
  `,
})
export class VentanaAnadirMiembro {
  readonly inventarioId = input.required<string>();
  readonly cerrar = output<void>();
  readonly anadido = output<void>();
  private readonly miembros = inject(ServicioMiembros);

  protected readonly roles = ROLES_ASIGNABLES;
  protected readonly correo = signal('');
  protected readonly rol = signal('LECTOR');
  protected readonly error = signal('');
  protected readonly mensaje = signal('');
  protected readonly enviando = signal(false);

  protected anadir(): void {
    const correo = this.correo().trim();
    this.mensaje.set('');
    this.error.set(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ? '' : 'Escribe un correo válido.');
    if (this.error()) {
      return;
    }
    this.enviando.set(true);
    this.miembros.anadir(this.inventarioId(), correo, this.rol() as Rol).subscribe({
      next: () => this.anadido.emit(),
      error: (respuesta) => {
        this.enviando.set(false);
        this.mensaje.set(ERRORES[leerErrorApi(respuesta)?.codigo ?? ''] ?? TEXTOS_COMUNES.servidor);
      },
    });
  }
}
