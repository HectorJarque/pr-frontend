import { TestBed } from '@angular/core/testing';
import { Campo } from './campo';

async function crear(entradas: Record<string, unknown>) {
  const fixture = TestBed.createComponent(Campo);
  for (const [nombre, valor] of Object.entries(entradas)) {
    fixture.componentRef.setInput(nombre, valor);
  }
  await fixture.whenStable();
  const raiz: HTMLElement = fixture.nativeElement;
  return { fixture, raiz, input: raiz.querySelector('input')! };
}

describe('Campo', () => {
  it('RNF-08 une la etiqueta con su entrada y guarda lo escrito', async () => {
    const { fixture, raiz, input } = await crear({ etiqueta: 'Correo' });
    input.value = 'test.user@example.com';
    input.dispatchEvent(new Event('input'));
    expect(raiz.querySelector('label')!.htmlFor).toBe(input.id);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(fixture.componentInstance.valor()).toBe('test.user@example.com');
  });

  it('RNF-08 con error lo explica en texto y lo asocia a la entrada', async () => {
    const { raiz, input } = await crear({ etiqueta: 'Correo', error: 'Correo no valido' });
    const ayuda = raiz.querySelector('.ayuda')!;
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(ayuda.id);
    expect(ayuda.textContent?.trim()).toBe('Correo no valido');
  });

  it('RNF-08 la contrasena esta oculta hasta que se pide verla', async () => {
    const { fixture, raiz, input } = await crear({ etiqueta: 'Contraseña', tipo: 'password' });
    expect(input.type).toBe('password');
    raiz.querySelector('button')!.click();
    await fixture.whenStable();
    expect(input.type).toBe('text');
  });
});
