import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Sesion } from '../../../core/auth/sesion';
import { interceptorErrores } from '../../../core/http/interceptor-errores';
import { PaginaLogin } from './pagina-login';

async function crear() {
  sessionStorage.clear();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(withInterceptors([interceptorErrores])),
      provideHttpClientTesting(),
    ],
  });
  const fixture = TestBed.createComponent(PaginaLogin);
  await fixture.whenStable();
  const raiz: HTMLElement = fixture.nativeElement;
  const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  const enviar = async (correo: string, contrasena: string) => {
    const entradas = raiz.querySelectorAll('input');
    [correo, contrasena].forEach((valor, i) => {
      entradas[i].value = valor;
      entradas[i].dispatchEvent(new Event('input'));
    });
    raiz.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    return TestBed.inject(HttpTestingController).expectOne('/api/auth/login');
  };
  const rechazar = async (estado: number, codigo: string) => {
    const peticion = await enviar('test.user@example.com', 'clave-de-prueba');
    peticion.flush({ codigo, mensaje: '' }, { status: estado, statusText: 'Error' });
    await fixture.whenStable();
    return raiz.querySelector('app-aviso')?.textContent?.trim();
  };
  return { raiz, navegar, enviar, rechazar, fixture };
}

describe('PaginaLogin', () => {
  it('RF-04 con credenciales correctas abre sesion y pasa a los inventarios', async () => {
    const { navegar, enviar } = await crear();
    const peticion = await enviar('test.user@example.com', 'clave-de-prueba');
    peticion.flush({ token: 'token-de-prueba', expiraEn: '2999-01-01T00:00:00Z' });
    expect(peticion.request.body).toEqual({
      email: 'test.user@example.com',
      contrasena: 'clave-de-prueba',
    });
    expect(TestBed.inject(Sesion).token()).toBe('token-de-prueba');
    expect(navegar).toHaveBeenCalledWith(['/inventarios']);
  });

  it('RF-04 con credenciales incorrectas lo explica y no abre sesion', async () => {
    const { rechazar } = await crear();
    const aviso = await rechazar(401, 'CREDENCIALES_INCORRECTAS');
    expect(aviso).toBe('El correo o la contraseña no son correctos.');
    expect(TestBed.inject(Sesion).activa()).toBe(false);
  });

  it('RF-02 una cuenta pendiente no entra y se le dice por que', async () => {
    const { rechazar, navegar } = await crear();
    const aviso = await rechazar(403, 'CUENTA_PENDIENTE');
    expect(aviso).toBe('Tu cuenta está pendiente de aprobación.');
    expect(navegar).not.toHaveBeenCalled();
  });

  it('RNF-05 tras demasiados intentos bloquea el formulario', async () => {
    const { rechazar, raiz } = await crear();
    await rechazar(429, 'DEMASIADOS_INTENTOS');
    expect(raiz.querySelector('input')!.disabled).toBe(true);
    expect(raiz.querySelector<HTMLButtonElement>('form > button')!.disabled).toBe(true);
  });

  it('RF-04 si el servidor falla muestra que no responde', async () => {
    const { rechazar } = await crear();
    expect(await rechazar(500, '')).toBe('El servidor no responde. Inténtalo de nuevo.');
  });
});
