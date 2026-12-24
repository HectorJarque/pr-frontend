import { montar } from '../../../shared/testing/montar';
import { PaginaSolicitudes } from './pagina-solicitudes';

const URL_SOLICITUDES = '/api/inventarios/inv-a/solicitudes-eliminacion';
const SOLICITUD = {
  id: 's1',
  objetoId: 'objeto-1',
  objetoNombre: 'Rodamiento 608',
  motivo: 'Duplicado',
  estado: 'PENDIENTE',
  solicitadaPorCorreo: 'test.user@example.com',
  solicitadaEn: '2026-12-22T10:00:00Z',
};

async function crear(rol: 'ADMIN' | 'EDITOR') {
  const pantalla = await montar(PaginaSolicitudes, rol);
  pantalla.http.expectOne((p) => p.url === URL_SOLICITUDES).flush([SOLICITUD]);
  await pantalla.fixture.whenStable();
  return pantalla;
}

describe('PaginaSolicitudes', () => {
  it('RF-13 el admin aprueba una solicitud', async () => {
    const { pulsar, http } = await crear('ADMIN');
    await pulsar('button.aprobar');
    await pulsar('button.confirmar');
    const peticion = http.expectOne(`${URL_SOLICITUDES}/s1/resolucion`);
    expect(peticion.request.body.decision).toBe('APROBAR');
  });

  it('RF-13 avisa si ya estaba resuelta', async () => {
    const { raiz, pulsar, http, fixture } = await crear('ADMIN');
    await pulsar('button.rechazar');
    await pulsar('button.confirmar');
    http
      .expectOne(`${URL_SOLICITUDES}/s1/resolucion`)
      .flush({ codigo: 'SOLICITUD_YA_RESUELTA' }, { status: 409, statusText: 'No' });
    await fixture.whenStable();
    expect(raiz.textContent).toContain('ya estaba resuelta');
  });

  it('RF-13 un editor no puede resolver', async () => {
    const { raiz } = await crear('EDITOR');
    expect(raiz.textContent).toContain('test.user@example.com');
    expect(raiz.querySelector('button.aprobar, button.rechazar')).toBeNull();
  });
});
