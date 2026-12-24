import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, effect, inject, input, signal } from '@angular/core';
import { AvisoBreve } from './aviso-breve';
import { Boton } from './boton';
import { Icono } from './icono';

@Component({
  selector: 'app-bloque-qr',
  imports: [AvisoBreve, Boton, Icono],
  template: `
    <div class="codigo">
      @if (imagen(); as url) {
        <img [src]="url" alt="Código QR del objeto" />
      } @else if (fallo()) {
        <span class="texto-ayuda">No se ha podido cargar el QR</span>
      }
    </div>
    <div class="uuid texto-dato">
      <span [title]="uuid()">{{ uuid().slice(0, 13) }}…</span>
      <button type="button" aria-label="Copiar UUID" (click)="copiar()">
        <app-icono nombre="copiar" />
      </button>
    </div>
    <button
      app-boton
      tipo="secundario"
      type="button"
      [pequeno]="true"
      [deshabilitado]="!imagen()"
      (click)="descargar()"
    >
      Descargar PNG
    </button>
    @if (copiado()) {
      <app-aviso-breve texto="Copiado" />
    }
  `,
  styles: `
    :host {
      display: flex;
      flex: none;
      flex-direction: column;
      align-items: center;
      align-self: flex-start;
      gap: var(--esp-8);
      width: 224px;
      padding: var(--esp-16);
      border: 1px dashed var(--color-borde-control);
      border-radius: var(--radius-control);
      background: var(--color-superficie);
    }
    .codigo {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 192px;
      height: 192px;
      text-align: center;
    }
    img {
      width: 100%;
      height: 100%;
    }
    .uuid {
      display: flex;
      align-items: center;
      gap: var(--esp-4);
    }
    .uuid button {
      display: inline-flex;
      cursor: pointer;
    }
  `,
})
export class BloqueQr {
  readonly ruta = input.required<string>();
  readonly uuid = input.required<string>();
  protected readonly imagen = signal<string | null>(null);
  protected readonly fallo = signal(false);
  protected readonly copiado = signal(false);
  private espera?: ReturnType<typeof setTimeout>;

  constructor() {
    const http = inject(HttpClient);
    effect((alLimpiar) => {
      let url = '';
      this.fallo.set(false);
      const peticion = http.get(this.ruta(), { responseType: 'blob' }).subscribe({
        next: (archivo) => {
          url = URL.createObjectURL(archivo);
          this.imagen.set(url);
        },
        error: () => this.fallo.set(true),
      });
      alLimpiar(() => {
        peticion.unsubscribe();
        this.imagen.set(null);
        if (url) {
          URL.revokeObjectURL(url);
        }
      });
    });
    inject(DestroyRef).onDestroy(() => clearTimeout(this.espera));
  }

  protected async copiar(): Promise<void> {
    await navigator.clipboard.writeText(this.uuid());
    this.copiado.set(true);
    this.espera = setTimeout(() => this.copiado.set(false), 2000);
  }

  protected descargar(): void {
    const enlace = document.createElement('a');
    enlace.href = this.imagen()!;
    enlace.download = `qr-${this.uuid()}.png`;
    enlace.click();
  }
}
