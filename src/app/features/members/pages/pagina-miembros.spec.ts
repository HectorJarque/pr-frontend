import { montar } from '../../../shared/testing/montar';
import { PaginaMiembros } from './pagina-miembros';

const URL_MIEMBROS = '/api/inventarios/inv-a/miembros';

async function crear() {
  const pantalla = await montar(PaginaMiembros, 'ADMIN');
  pantalla.http.expectOne(URL_MIEMBROS).flush([
    { usuarioId: 'u1', email: 'admin.test@example.com', rol: 'ADMIN' },
    { usuarioId: 'u2', email: 'test.user@example.com', rol: 'LECTOR' },
  ]);
  await pantalla.fixture.whenStable();
  return pantalla;
}

describe('PaginaMiembros', () => {
  it('RF-05 cambia el rol de un miembro', async () => {
    const { escribir, http } = await crear();
    await escribir('tbody select', 'EDITOR');
    const peticion = http.expectOne(`${URL_MIEMBROS}/u2`);
    expect(peticion.request.body).toEqual({ rol: 'EDITOR' });
  });

  it('RF-05 no deja retirar al admin', async () => {
    const { raiz } = await crear();
    expect(raiz.querySelectorAll('button.retirar').length).toBe(1);
  });

  it('RF-05 explica por que no se puede anadir', async () => {
    const { raiz, pulsar, escribir, http, fixture } = await crear();
    await pulsar('button.nuevo');
    await escribir('app-ventana input', 'test.new@example.com');
    await pulsar('button.anadir');
    http
      .expectOne(URL_MIEMBROS)
      .flush({ codigo: 'USUARIO_NO_ENCONTRADO' }, { status: 404, statusText: 'No' });
    await fixture.whenStable();
    expect(raiz.textContent).toContain('No hay ninguna cuenta con ese correo.');
  });
});
