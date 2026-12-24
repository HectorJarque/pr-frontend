import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Objeto, Rol } from '../../../core/model/modelos';
import { ServicioInventarios } from '../../inventories/services/servicio-inventarios';
import { ESPERA_BUSQUEDA_MS, PaginaListado } from './pagina-listado';

const URL_LISTA = '/api/inventarios/inv-a/objetos';

const OBJETO: Objeto = {
  id: 'objeto-1',
  nombre: 'Rodamiento 608',
  descripcion: '',
  categoria: 'Rodamientos',
  cantidad: 40,
  precio: 0.9,
  iva: null,
  tieneFoto: false,
};

async function crear(rol: Rol = 'EDITOR') {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  TestBed.inject(ServicioInventarios).activo.set({
    inventarioId: 'inv-a',
    nombre: 'Inventario A',
    rol,
  });
  const fixture = TestBed.createComponent(PaginaListado);
  await fixture.whenStable();
  const raiz: HTMLElement = fixture.nativeElement;
  const http = TestBed.inject(HttpTestingController);
  const pedida = () => http.expectOne((peticion) => peticion.url === URL_LISTA);
  const responder = async (elementos: Objeto[], total = elementos.length) => {
    pedida().flush({ elementos, pagina: 1, tamano: 20, total });
    await fixture.whenStable();
  };
  const elegir = async (valor: string) => {
    const lista = raiz.querySelector<HTMLSelectElement>('app-campo select')!;
    lista.value = valor;
    lista.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };
  const escribir = async (valor: string) => {
    const entrada = raiz.querySelector('input')!;
    entrada.value = valor;
    entrada.dispatchEvent(new Event('input'));
    await new Promise((listo) => setTimeout(listo, ESPERA_BUSQUEDA_MS + 50));
    await fixture.whenStable();
  };
  return { fixture, raiz, http, pedida, responder, escribir, elegir };
}

describe('PaginaListado', () => {
  it('RF-11 muestra los objetos con su cantidad y precio', async () => {
    const { raiz, responder } = await crear();
    await responder([OBJETO]);
    const fila = raiz.querySelector('tbody tr')!.textContent;
    expect(fila).toContain('Rodamiento 608');
    expect(fila).toContain('40');
    expect(fila).toContain('0,90');
  });

  it('RF-22 pide la pagina siguiente', async () => {
    const { raiz, responder, pedida } = await crear();
    await responder([OBJETO], 45);
    raiz.querySelector<HTMLButtonElement>('button.siguiente')!.click();
    expect(pedida().request.params.get('pagina')).toBe('2');
  });

  it('RF-21 busca por el texto escrito y avisa si no hay resultados', async () => {
    const { raiz, responder, escribir, pedida, fixture } = await crear();
    await responder([OBJETO]);
    await escribir('junta');
    const peticion = pedida();
    peticion.flush({ elementos: [], pagina: 1, tamano: 20, total: 0 });
    await fixture.whenStable();
    expect(peticion.request.params.get('q')).toBe('junta');
    expect(raiz.textContent).toContain('Sin resultados');
  });

  it('RF-21 el desplegable ofrece las categorias y filtra por la elegida', async () => {
    const { responder, elegir, pedida, http, fixture } = await crear();
    http.expectOne('/api/inventarios/inv-a/categorias').flush(['Rodamientos']);
    await responder([OBJETO]);
    await fixture.whenStable();
    await elegir('Rodamientos');
    expect(pedida().request.params.get('categoria')).toBe('Rodamientos');
  });

  it('RF-21 si fallan las categorias el listado sigue', async () => {
    const { raiz, responder, http } = await crear();
    http
      .expectOne('/api/inventarios/inv-a/categorias')
      .flush(null, { status: 500, statusText: 'Error' });
    await responder([OBJETO]);
    expect(raiz.textContent).toContain('Rodamiento 608');
    expect(raiz.querySelectorAll('app-campo select option').length).toBe(1);
  });

  it('RF-21 con mas de 100 caracteres no llama al servidor', async () => {
    const { raiz, responder, escribir, http } = await crear();
    await responder([OBJETO]);
    await escribir('a'.repeat(101));
    http.expectNone((peticion) => peticion.url === URL_LISTA);
    expect(raiz.textContent).toContain('como máximo 100 caracteres');
  });

  it('RF-06 un lector no ve las acciones de crear ni exportar', async () => {
    const { raiz, responder } = await crear('LECTOR');
    await responder([]);
    expect(raiz.querySelector('button.nuevo')).toBeNull();
    expect(raiz.querySelector('button.exportar')).toBeNull();
    expect(raiz.textContent).toContain('Este inventario no tiene objetos');
  });

  it('RF-28 un admin puede exportar y se le avisa si falla', async () => {
    const { raiz, responder, http, fixture } = await crear('ADMIN');
    await responder([OBJETO]);
    raiz.querySelector<HTMLButtonElement>('button.exportar')!.click();
    http
      .expectOne('/api/inventarios/inv-a/exportacion')
      .flush(new Blob(), { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    expect(raiz.textContent).toContain('No se ha podido exportar');
  });

  it('RF-11 si falla la carga deja reintentar', async () => {
    const { raiz, pedida, fixture } = await crear();
    pedida().flush(null, { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    expect(raiz.textContent).toContain('No se han podido cargar los objetos');
    raiz.querySelector<HTMLButtonElement>('app-estado-pantalla button')!.click();
    pedida();
  });
});
