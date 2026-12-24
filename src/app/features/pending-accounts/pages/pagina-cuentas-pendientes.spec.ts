import { montar } from '../../../shared/testing/montar';
import { PaginaCuentasPendientes } from './pagina-cuentas-pendientes';

const URL_PENDIENTES = '/api/usuarios/pendientes';

async function crear() {
  const pantalla = await montar(PaginaCuentasPendientes, 'ADMIN');
  pantalla.http
    .expectOne(URL_PENDIENTES)
    .flush([{ id: 'u3', email: 'test.new@example.com', creadoEn: '2026-12-22T10:00:00Z' }]);
  await pantalla.fixture.whenStable();
  return pantalla;
}

describe('PaginaCuentasPendientes', () => {
  it('RF-03 aprueba con el rol elegido en el inventario activo', async () => {
    const { escribir, pulsar, http } = await crear();
    await escribir('tbody select', 'EDITOR');
    await pulsar('button.aprobar');
    const peticion = http.expectOne(`${URL_PENDIENTES}/u3/aprobacion`);
    expect(peticion.request.body).toEqual({ inventarioId: 'inv-a', rol: 'EDITOR' });
  });

  it('RF-07 un correo no autorizado sigue pendiente', async () => {
    const { raiz, pulsar, http, fixture } = await crear();
    await pulsar('button.aprobar');
    http
      .expectOne(`${URL_PENDIENTES}/u3/aprobacion`)
      .flush({ codigo: 'CORREO_NO_AUTORIZADO' }, { status: 409, statusText: 'No' });
    await fixture.whenStable();
    expect(raiz.textContent).toContain('no está en la lista autorizada');
  });
});
