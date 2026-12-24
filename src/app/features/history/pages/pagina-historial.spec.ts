import { montar } from '../../../shared/testing/montar';
import { PaginaHistorial } from './pagina-historial';

const URL_HISTORIAL = '/api/inventarios/inv-a/historial';

describe('PaginaHistorial', () => {
  it('RF-18 muestra los movimientos con signo y stock', async () => {
    const { raiz, http, fixture } = await montar(PaginaHistorial, 'LECTOR');
    http
      .expectOne((p) => p.url === URL_HISTORIAL)
      .flush({
        elementos: [
          {
            id: 'r1',
            tipo: 'SALIDA',
            objetoId: 'objeto-1',
            objetoNombre: 'Rodamiento 608',
            cantidad: 2,
            stockResultante: 38,
            motivo: null,
            usuarioEmail: 'test.user@example.com',
            fecha: '2026-12-22T10:00:00Z',
          },
        ],
        pagina: 1,
        tamano: 20,
        total: 1,
      });
    await fixture.whenStable();
    expect(raiz.querySelector('tbody')!.textContent).toContain('-2');
    expect(raiz.querySelector('tbody')!.textContent).toContain('38');
  });

  it('RF-18 si falla la carga lo dice', async () => {
    const { raiz, http, fixture } = await montar(PaginaHistorial, 'LECTOR');
    http
      .expectOne((p) => p.url === URL_HISTORIAL)
      .flush(null, { status: 500, statusText: 'Error' });
    await fixture.whenStable();
    expect(raiz.textContent).toContain('No se ha podido cargar el historial');
  });
});
