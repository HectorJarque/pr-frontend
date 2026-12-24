import { Component, DestroyRef, effect, inject, input, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterOutlet } from '@angular/router';
import { ServicioInventarios } from '../features/inventories/services/servicio-inventarios';
import { EstadoPantalla } from '../shared/ui/estado-pantalla';
import { Cabecera } from './cabecera';

@Component({
  selector: 'app-marco-principal',
  imports: [Cabecera, EstadoPantalla, RouterOutlet],
  templateUrl: './marco-principal.html',
})
export class MarcoPrincipal {
  private readonly inventarios = inject(ServicioInventarios);
  private readonly destruccion = inject(DestroyRef);
  protected readonly router = inject(Router);

  readonly inventarioId = input.required<string>();
  protected readonly estado = signal<'cargando' | 'listo' | 'error' | 'no-encontrado'>('cargando');

  constructor() {
    effect(() => {
      this.inventarioId();
      untracked(() => this.cargar());
    });
  }

  protected cargar(): void {
    this.inventarios
      .cargar()
      .pipe(takeUntilDestroyed(this.destruccion))
      .subscribe({
        next: (lista) => {
          const activo = lista.find((uno) => uno.inventarioId === this.inventarioId()) ?? null;
          this.inventarios.activo.set(activo);
          this.estado.set(activo ? 'listo' : 'no-encontrado');
        },
        error: () => this.estado.set('error'),
      });
  }
}
