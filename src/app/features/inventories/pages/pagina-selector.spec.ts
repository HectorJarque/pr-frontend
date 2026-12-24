import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Inventario } from '../../../core/model/modelos';
import { PaginaSelector } from './pagina-selector';

async function crear(inventarios: Inventario[]) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const fixture = TestBed.createComponent(PaginaSelector);
  TestBed.inject(HttpTestingController).expectOne('/api/mis-inventarios').flush(inventarios);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('PaginaSelector', () => {
  it('RF-27 lista cada inventario con su rol y su enlace', async () => {
    const raiz = await crear([{ inventarioId: 'inv-a', nombre: 'Inventario A', rol: 'EDITOR' }]);
    const enlace = raiz.querySelector('li a')!;
    expect(enlace.textContent).toContain('Inventario A');
    expect(enlace.textContent).toContain('Editor');
    expect(enlace.getAttribute('href')).toBe('/inventarios/inv-a/objetos');
  });

  it('RF-27 sin inventarios lo explica', async () => {
    const raiz = await crear([]);
    expect(raiz.querySelector('li')).toBeNull();
    expect(raiz.textContent).toContain('Todavía no tienes acceso a ningún inventario');
  });
});
