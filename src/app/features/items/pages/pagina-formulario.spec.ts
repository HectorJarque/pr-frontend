import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { montar, OBJETO } from '../../../shared/testing/montar';
import { PaginaFormulario } from './pagina-formulario';

const URL_LISTA = '/api/inventarios/inv-a/objetos';

async function crear(entradas: Record<string, unknown> = {}) {
  const pantalla = await montar(PaginaFormulario, 'EDITOR', entradas);
  const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  return { ...pantalla, navegar };
}

describe('PaginaFormulario', () => {
  it('RF-09 crea el objeto y va a su ficha', async () => {
    const { escribir, pulsar, http, navegar } = await crear();
    await escribir('.nombre input', 'Polea');
    await escribir('.precio input', '2,20');
    await pulsar('button.guardar');
    const peticion = http.expectOne(URL_LISTA);
    expect(peticion.request.body).toMatchObject({ nombre: 'Polea', precio: 2.2, cantidad: 0 });
    peticion.flush(OBJETO);
    expect(navegar).toHaveBeenCalledWith(['/inventarios', 'inv-a', 'objetos', 'objeto-1']);
  });

  it('RF-09 datos no validos se marcan y no se envian', async () => {
    const { raiz, escribir, pulsar, http } = await crear();
    await escribir('.iva input', '120');
    await pulsar('button.guardar');
    http.expectNone(URL_LISTA);
    expect(raiz.textContent).toContain('El nombre es obligatorio');
    expect(raiz.textContent).toContain('Entre 0 y 100.');
  });

  it('RF-10 editar manda los cambios sin la cantidad', async () => {
    const { pulsar, http, fixture } = await crear({ objetoId: 'objeto-1' });
    http.expectOne(`${URL_LISTA}/objeto-1`).flush(OBJETO);
    await fixture.whenStable();
    await pulsar('button.guardar');
    const peticion = http.expectOne(`${URL_LISTA}/objeto-1`);
    expect(peticion.request.method).toBe('PATCH');
    expect(peticion.request.body.cantidad).toBeUndefined();
  });

  it('RF-15 si la foto falla el objeto queda guardado', async () => {
    const { raiz, escribir, pulsar, http, fixture } = await crear();
    const foto = new File(['x'], 'foto.png', { type: 'image/png' });
    const selector = raiz.querySelector<HTMLInputElement>('input[type=file]')!;
    Object.defineProperty(selector, 'files', { value: [foto] });
    selector.dispatchEvent(new Event('change'));
    await escribir('.nombre input', 'Polea');
    await pulsar('button.guardar');
    http.expectOne(URL_LISTA).flush(OBJETO);
    http.expectOne(`${URL_LISTA}/objeto-1/foto`).flush(null, { status: 415, statusText: 'No' });
    await fixture.whenStable();
    expect(raiz.textContent).toContain('pero la foto no');
    expect(raiz.textContent).toContain('Formato no admitido');
  });

  it('RF-15 un PDF se rechaza antes de subirlo', async () => {
    const { raiz, fixture } = await crear();
    const selector = raiz.querySelector<HTMLInputElement>('input[type=file]')!;
    Object.defineProperty(selector, 'files', {
      value: [new File(['x'], 'a.pdf', { type: 'application/pdf' })],
    });
    selector.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(raiz.textContent).toContain('Formato no admitido');
  });
});
