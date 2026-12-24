import { montar, OBJETO } from '../../../shared/testing/montar';
import { PaginaFicha } from './pagina-ficha';

const URL_OBJETO = '/api/inventarios/inv-a/objetos/objeto-1';
const URL_SOLICITUDES = '/api/inventarios/inv-a/solicitudes-eliminacion';

async function crear(rol: 'ADMIN' | 'EDITOR' | 'LECTOR' = 'EDITOR') {
  const pantalla = await montar(PaginaFicha, rol, { objetoId: 'objeto-1' });
  const responder = async () => {
    pantalla.http.expectOne(URL_OBJETO).flush(OBJETO);
    pantalla.http.match((p) => p.url === URL_SOLICITUDES).forEach((p) => p.flush([]));
    await pantalla.fixture.whenStable();
  };
  return { ...pantalla, responder };
}

describe('PaginaFicha', () => {
  it('RF-11 muestra los datos del objeto', async () => {
    const { raiz, responder } = await crear();
    await responder();
    expect(raiz.textContent).toContain('Rodamiento 608');
    expect(raiz.textContent).toContain('21 %');
  });

  it('RF-11 un objeto que no existe lo dice', async () => {
    const { raiz, http, fixture } = await crear();
    http.expectOne(URL_OBJETO).flush(null, { status: 404, statusText: 'No' });
    await fixture.whenStable();
    expect(raiz.textContent).toContain('Objeto no encontrado');
  });

  it('RF-06 un lector no ve acciones', async () => {
    const { raiz, responder } = await crear('LECTOR');
    await responder();
    expect(raiz.querySelector('button.editar, button.mover, button.eliminar')).toBeNull();
  });

  it('RF-17 registra un movimiento y actualiza el stock', async () => {
    const { raiz, responder, pulsar, escribir, http, fixture } = await crear();
    await responder();
    await pulsar('button.mover');
    await escribir('app-ventana input', '10');
    await pulsar('button.registrar');
    const peticion = http.expectOne(`${URL_OBJETO}/movimientos`);
    expect(peticion.request.body).toEqual({ tipo: 'ENTRADA', cantidad: 10 });
    peticion.flush({ ...OBJETO, cantidad: 50 });
    await fixture.whenStable();
    expect(raiz.querySelector('.cantidad')!.textContent).toContain('50');
  });

  it('RF-17 una cantidad no valida no llama al servidor', async () => {
    const { raiz, responder, pulsar, escribir, http } = await crear();
    await responder();
    await pulsar('button.mover');
    await escribir('app-ventana input', '0');
    await pulsar('button.registrar');
    http.expectNone(`${URL_OBJETO}/movimientos`);
    expect(raiz.textContent).toContain('entero mayor que 0');
  });

  it('RF-12 envia la solicitud y avisa de que queda pendiente', async () => {
    const { raiz, responder, pulsar, escribir, http, fixture } = await crear();
    await responder();
    await pulsar('button.eliminar');
    await escribir('app-ventana textarea', 'Duplicado');
    await pulsar('button.enviar');
    http.expectOne(`${URL_OBJETO}/solicitudes-eliminacion`).flush({});
    await fixture.whenStable();
    expect(raiz.textContent).toContain('solicitud de eliminación pendiente');
  });

  it('RF-12 sin motivo no se envia', async () => {
    const { raiz, responder, pulsar, http } = await crear();
    await responder();
    await pulsar('button.eliminar');
    await pulsar('button.enviar');
    http.expectNone(`${URL_OBJETO}/solicitudes-eliminacion`);
    expect(raiz.textContent).toContain('Escribe el motivo.');
  });
});
