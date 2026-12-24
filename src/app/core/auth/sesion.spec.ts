import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
} from '@angular/router';
import { interceptorErrores } from '../http/interceptor-errores';
import { guardaAutenticado } from './guarda-autenticado';
import { interceptorToken } from './interceptor-token';
import { Sesion } from './sesion';

function preparar(expiraEn?: string) {
  sessionStorage.clear();
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(withInterceptors([interceptorToken, interceptorErrores])),
      provideHttpClientTesting(),
    ],
  });
  const sesion = TestBed.inject(Sesion);
  if (expiraEn) {
    sesion.abrir({ token: 'token-de-prueba', expiraEn, correo: 'test.user@example.com' });
  }
  const guarda = () =>
    TestBed.runInInjectionContext(() =>
      guardaAutenticado({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  return {
    sesion,
    guarda,
    cliente: TestBed.inject(HttpClient),
    http: TestBed.inject(HttpTestingController),
  };
}

const FUTURO = '2999-01-01T00:00:00Z';

describe('Sesion', () => {
  it('RNF-04 con sesion vigente deja pasar', () => {
    const { guarda } = preparar(FUTURO);
    expect(guarda()).toBe(true);
  });

  it('RNF-04 con sesion caducada envia al login y la borra', () => {
    const { guarda, sesion } = preparar('2000-01-01T00:00:00Z');
    expect(String(guarda())).toBe('/login?motivo=caducada');
    expect(sesion.correo()).toBe('');
  });

  it('RF-06 sin sesion no deja pasar', () => {
    const { guarda } = preparar();
    expect(String(guarda())).toBe('/login');
  });

  it('RF-04 el token se envia a la API pero no al login', () => {
    const { cliente, http } = preparar(FUTURO);
    cliente.get('/api/mis-inventarios').subscribe();
    cliente.post('/api/auth/login', {}).subscribe();
    expect(http.expectOne('/api/mis-inventarios').request.headers.get('Authorization')).toBe(
      'Bearer token-de-prueba',
    );
    expect(http.expectOne('/api/auth/login').request.headers.has('Authorization')).toBe(false);
  });

  it('RNF-04 si la API responde 401 cierra la sesion', () => {
    const { cliente, http, sesion } = preparar(FUTURO);
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    cliente.get('/api/mis-inventarios').subscribe({ error: () => undefined });
    http.expectOne('/api/mis-inventarios').flush(null, { status: 401, statusText: 'No' });
    expect(sesion.activa()).toBe(false);
    expect(navegar).toHaveBeenCalledWith(['/login'], { queryParams: { motivo: 'caducada' } });
  });
});
