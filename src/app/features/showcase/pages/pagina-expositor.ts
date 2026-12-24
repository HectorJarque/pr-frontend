import { Component, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { precio } from '../../../core/format';
import { Objeto, Pagina } from '../../../core/model/modelos';
import { EstadoPantalla } from '../../../shared/ui/estado-pantalla';
import { FotoObjeto } from '../../../shared/ui/foto-objeto';
import { Paginacion } from '../../../shared/ui/paginacion';
import { ServicioInventarios } from '../../inventories/services/servicio-inventarios';
import { ServicioObjetos } from '../../items/services/servicio-objetos';
import { ServicioExpositor } from '../services/servicio-expositor';

@Component({
  selector: 'app-pagina-expositor',
  imports: [EstadoPantalla, FotoObjeto, Paginacion, RouterLink],
  templateUrl: './pagina-expositor.html',
  styleUrl: './pagina-expositor.css',
})
export class PaginaExpositor {
  private readonly expositor = inject(ServicioExpositor);
  protected readonly objetos = inject(ServicioObjetos);
  protected readonly inventarios = inject(ServicioInventarios);

  protected readonly pagina = signal(1);
  protected readonly tamano = signal(20);
  protected readonly datos = signal<Pagina<Objeto> | null>(null);
  protected readonly fallo = signal(false);
  protected readonly precio = precio;
  private peticion?: Subscription;

  constructor() {
    effect(() => {
      this.inventarios.activo()?.inventarioId;
      untracked(() => this.irAPagina(1));
    });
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
    this.peticion = this.expositor
      .ver(inventario.inventarioId, this.pagina(), this.tamano())
      .subscribe({
        next: (datos) => this.datos.set(datos),
        error: () => this.fallo.set(true),
      });
  }
}
