import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Sesion } from '../../../core/auth/sesion';
import { EstadoPantalla } from '../../../shared/ui/estado-pantalla';
import { Icono } from '../../../shared/ui/icono';
import { IndicadorRol } from '../../../shared/ui/indicador-rol';
import { ServicioInventarios } from '../services/servicio-inventarios';

@Component({
  selector: 'app-pagina-selector',
  imports: [EstadoPantalla, Icono, IndicadorRol, RouterLink],
  templateUrl: './pagina-selector.html',
  styleUrl: './pagina-selector.css',
})
export class PaginaSelector {
  protected readonly inventarios = inject(ServicioInventarios);
  private readonly sesion = inject(Sesion);
  private readonly router = inject(Router);
  private readonly destruccion = inject(DestroyRef);

  protected readonly estado = signal<'cargando' | 'listo' | 'error'>('cargando');

  constructor() {
    this.cargar();
  }

  protected cargar(): void {
    this.estado.set('cargando');
    this.inventarios
      .cargar()
      .pipe(takeUntilDestroyed(this.destruccion))
      .subscribe({
        next: () => this.estado.set('listo'),
        error: () => this.estado.set('error'),
      });
  }

  protected salir(): void {
    this.sesion.cerrar();
    this.router.navigate(['/login']);
  }
}
