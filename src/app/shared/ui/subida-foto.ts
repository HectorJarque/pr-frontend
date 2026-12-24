import { Component, DestroyRef, inject, input, model, signal } from '@angular/core';
import { Boton } from './boton';
import { FotoObjeto } from './foto-objeto';
import { Icono } from './icono';

export const PESO_MAXIMO_FOTO = 10 * 1024 * 1024;
const TIPOS = ['image/jpeg', 'image/png', 'image/webp'];

export const ERRORES_FOTO = {
  formato: 'Formato no admitido. Usa JPG, PNG o WEBP.',
  peso: 'La foto pesa más de 10 MB.',
  imagen: 'El archivo no es una imagen.',
  ocupado: 'El servidor está ocupado procesando fotos. Vuelve a intentarlo en unos segundos.',
  general: 'No se ha podido subir la foto',
};

@Component({
  selector: 'app-subida-foto',
  imports: [Boton, FotoObjeto, Icono],
  template: `
    <span class="texto-etiqueta">Foto</span>
    <input
      #selector
      type="file"
      accept="image/jpeg,image/png,image/webp"
      hidden
      (change)="elegir(selector)"
    />
    <div class="marco" [class.con-error]="error() || rechazo()">
      @if (subiendo()) {
        <progress></progress>
        <span class="texto-ayuda">Subiendo foto</span>
      } @else if (vista(); as url) {
        <img [src]="url" alt="Vista previa de la foto" />
      } @else if (actual() && !error()) {
        <app-foto-objeto [ruta]="actual()" nombre="Foto actual" />
      } @else {
        <app-icono [nombre]="error() || rechazo() ? 'alerta' : 'camara'" [tamano]="32" />
        <button
          app-boton
          tipo="secundario"
          type="button"
          [pequeno]="true"
          (click)="selector.click()"
        >
          {{ error() ? 'Reintentar' : 'Elegir' }}
        </button>
        <span class="texto-ayuda">JPG, PNG o WEBP. Máximo 10 MB</span>
      }
    </div>
    @if (rechazo() || error(); as mensaje) {
      <p class="fallo texto-ayuda" role="alert">{{ mensaje }}</p>
    }
    @if (!subiendo() && (vista() || (actual() && !error()))) {
      <div class="botones">
        <button
          app-boton
          tipo="secundario"
          type="button"
          [pequeno]="true"
          (click)="selector.click()"
        >
          Cambiar
        </button>
        @if (archivo()) {
          <button app-boton tipo="secundario" type="button" [pequeno]="true" (click)="quitar()">
            Quitar
          </button>
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: var(--esp-12);
      width: min(320px, 100%);
    }
    .marco {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--esp-12);
      height: 240px;
      padding: 0 var(--esp-16);
      border: 1px dashed var(--color-borde-control);
      border-radius: var(--radius-control);
      background: var(--color-superficie);
      color: var(--color-texto-suave);
      text-align: center;
    }
    .marco.con-error {
      border: 2px solid var(--color-error);
      color: var(--color-error);
    }
    img,
    app-foto-objeto {
      width: 100%;
      height: 100%;
      border: 0;
      object-fit: contain;
    }
    progress {
      width: 100%;
      height: 4px;
      accent-color: var(--color-acento);
    }
    .fallo {
      color: var(--color-error);
    }
    .botones {
      display: flex;
      gap: var(--esp-8);
    }
  `,
})
export class SubidaFoto {
  readonly actual = input<string | null>(null);
  readonly subiendo = input(false);
  readonly error = input('');
  readonly archivo = model<File | null>(null);
  protected readonly vista = signal<string | null>(null);
  protected readonly rechazo = signal('');

  constructor() {
    inject(DestroyRef).onDestroy(() => this.soltar());
  }

  protected elegir(selector: HTMLInputElement): void {
    const archivo = selector.files?.[0];
    selector.value = '';
    if (archivo) {
      this.aceptar(archivo);
    }
  }

  aceptar(archivo: File): void {
    const rechazo = !TIPOS.includes(archivo.type)
      ? ERRORES_FOTO.formato
      : archivo.size > PESO_MAXIMO_FOTO
        ? ERRORES_FOTO.peso
        : '';
    this.rechazo.set(rechazo);
    if (rechazo) {
      return;
    }
    this.soltar();
    this.vista.set(URL.createObjectURL(archivo));
    this.archivo.set(archivo);
  }

  protected quitar(): void {
    this.soltar();
    this.archivo.set(null);
  }

  private soltar(): void {
    const url = this.vista();
    if (url) {
      URL.revokeObjectURL(url);
      this.vista.set(null);
    }
  }
}
