import { Component, computed, ElementRef, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Sesion } from '../core/auth/sesion';
import { PESTANAS } from '../core/data/navegacion.data';
import { ServicioInventarios } from '../features/inventories/services/servicio-inventarios';
import { Icono } from '../shared/ui/icono';
import { IndicadorRol } from '../shared/ui/indicador-rol';

@Component({
  selector: 'app-cabecera',
  imports: [Icono, IndicadorRol, RouterLink, RouterLinkActive],
  templateUrl: './cabecera.html',
  styleUrl: './cabecera.css',
  host: { '(document:click)': 'cerrarMenus($event)' },
})
export class Cabecera {
  protected readonly sesion = inject(Sesion);
  protected readonly inventarios = inject(ServicioInventarios);
  private readonly router = inject(Router);
  private readonly raiz = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly pestanas = computed(() => {
    const rol = this.inventarios.activo()?.rol;
    return rol ? PESTANAS.filter((pestana) => pestana.roles.includes(rol)) : [];
  });

  protected cerrarMenus(evento: Event): void {
    for (const menu of this.raiz.nativeElement.querySelectorAll('details')) {
      if (!menu.contains(evento.target as Node)) {
        menu.open = false;
      }
    }
  }

  protected salir(): void {
    this.sesion.cerrar();
    this.router.navigate(['/login']);
  }
}
