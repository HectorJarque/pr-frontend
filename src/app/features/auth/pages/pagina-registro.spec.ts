import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PaginaRegistro } from './pagina-registro';

async function crear(correo: string, contrasena: string) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const fixture = TestBed.createComponent(PaginaRegistro);
  await fixture.whenStable();
  const raiz: HTMLElement = fixture.nativeElement;
  const entradas = raiz.querySelectorAll('input');
  [correo, contrasena].forEach((valor, i) => {
    entradas[i].value = valor;
    entradas[i].dispatchEvent(new Event('input'));
  });
  raiz.querySelector('form')!.dispatchEvent(new Event('submit'));
  await fixture.whenStable();
  return { fixture, raiz, http: TestBed.inject(HttpTestingController) };
}

describe('PaginaRegistro', () => {
  it('RF-01 con datos validos crea la cuenta y avisa de que queda pendiente', async () => {
    const { fixture, raiz, http } = await crear('test.user@example.com', 'clave-de-prueba');
    http
      .expectOne('/api/auth/registro')
      .flush({ id: '1', email: 'test.user@example.com', estado: 'PENDIENTE' });
    await fixture.whenStable();
    expect(raiz.textContent).toContain('Queda pendiente de que la apruebe un administrador.');
  });

  it('RF-01 con correo no valido y contrasena corta no llama al servidor', async () => {
    const { raiz, http } = await crear('test.user@', 'corta');
    http.expectNone('/api/auth/registro');
    expect(raiz.textContent).toContain('Escribe un correo válido.');
    expect(raiz.textContent).toContain('La contraseña necesita al menos 8 caracteres.');
  });

  it('RF-01 con un correo ya registrado lo marca en su campo', async () => {
    const { fixture, raiz, http } = await crear('test.user@example.com', 'clave-de-prueba');
    http
      .expectOne('/api/auth/registro')
      .flush({ codigo: 'CORREO_YA_REGISTRADO' }, { status: 409, statusText: 'Conflict' });
    await fixture.whenStable();
    expect(raiz.querySelector('.ayuda.error')!.textContent).toContain(
      'Ese correo ya está registrado.',
    );
  });
});
