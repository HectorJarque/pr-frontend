import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Objeto, Rol } from '../../core/model/modelos';
import { ServicioInventarios } from '../../features/inventories/services/servicio-inventarios';

export const OBJETO: Objeto = {
  id: 'objeto-1',
  nombre: 'Rodamiento 608',
  descripcion: 'Rodamiento de bolas',
  categoria: 'Rodamientos',
  cantidad: 40,
  precio: 0.9,
  iva: 21,
  tieneFoto: false,
};

export async function montar<T>(pagina: Type<T>, rol: Rol, entradas: Record<string, unknown> = {}) {
  URL.createObjectURL ??= () => 'blob:prueba';
  URL.revokeObjectURL ??= () => undefined;
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  TestBed.inject(ServicioInventarios).activo.set({
    inventarioId: 'inv-a',
    nombre: 'Inventario A',
    rol,
  });
  const fixture = TestBed.createComponent(pagina);
  for (const [nombre, valor] of Object.entries(entradas)) {
    fixture.componentRef.setInput(nombre, valor);
  }
  await fixture.whenStable();
  const raiz = fixture.nativeElement as HTMLElement;
  const http = TestBed.inject(HttpTestingController);
  const pulsar = async (selector: string) => {
    raiz.querySelector<HTMLButtonElement>(selector)!.click();
    await fixture.whenStable();
  };
  const escribir = async (selector: string, valor: string) => {
    const campo = raiz.querySelector<HTMLInputElement>(selector)!;
    campo.value = valor;
    campo.dispatchEvent(new Event(campo.tagName === 'SELECT' ? 'change' : 'input'));
    await fixture.whenStable();
  };
  return { fixture, raiz, http, pulsar, escribir };
}
