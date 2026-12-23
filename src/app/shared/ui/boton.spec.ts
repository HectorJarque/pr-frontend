import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Boton } from './boton';

@Component({
  imports: [Boton],
  template: `<button app-boton [cargando]="cargando()" (click)="pulsaciones = pulsaciones + 1">
    Entrar
  </button>`,
})
class Anfitrion {
  readonly cargando = signal(false);
  pulsaciones = 0;
}

async function crear() {
  const fixture = TestBed.createComponent(Anfitrion);
  await fixture.whenStable();
  const boton: HTMLButtonElement = fixture.nativeElement.querySelector('button');
  return { fixture, boton };
}

describe('Boton', () => {
  it('RNF-08 es un boton nativo con su texto y responde al pulsarlo', async () => {
    const { fixture, boton } = await crear();
    boton.click();
    expect(boton.textContent?.trim()).toBe('Entrar');
    expect(boton.classList).toContain('primario');
    expect(fixture.componentInstance.pulsaciones).toBe(1);
  });

  it('RNF-08 mientras carga se anuncia como ocupado y no admite pulsaciones', async () => {
    const { fixture, boton } = await crear();
    fixture.componentInstance.cargando.set(true);
    await fixture.whenStable();
    boton.click();
    expect(boton.disabled).toBe(true);
    expect(boton.getAttribute('aria-busy')).toBe('true');
    expect(fixture.componentInstance.pulsaciones).toBe(0);
  });
});
