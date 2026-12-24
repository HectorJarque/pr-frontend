import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MarcoPrincipal } from './marco-principal';

async function crear(inventarioId: string) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const fixture = TestBed.createComponent(MarcoPrincipal);
  fixture.componentRef.setInput('inventarioId', inventarioId);
  TestBed.tick();
  TestBed.inject(HttpTestingController)
    .expectOne('/api/mis-inventarios')
    .flush([{ inventarioId: 'inv-a', nombre: 'Inventario A', rol: 'LECTOR' }]);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('MarcoPrincipal', () => {
  it('RF-06 un lector solo ve las secciones de lectura', async () => {
    const raiz = await crear('inv-a');
    const pestanas = [...raiz.querySelectorAll('nav a')].map((a) => a.textContent?.trim());
    expect(pestanas).toEqual(['Objetos', 'Expositor', 'Historial']);
  });

  it('RF-14 un inventario ajeno no se muestra', async () => {
    const raiz = await crear('inv-z');
    expect(raiz.querySelector('header')).toBeNull();
    expect(raiz.textContent).toContain('No encontrado');
  });
});
