import { montar, OBJETO } from '../../../shared/testing/montar';
import { PaginaExpositor } from './pagina-expositor';

const URL_EXPOSITOR = '/api/inventarios/inv-a/expositor';

async function crear(elementos: object[]) {
  const pantalla = await montar(PaginaExpositor, 'LECTOR');
  pantalla.http
    .expectOne((p) => p.url === URL_EXPOSITOR)
    .flush({ elementos, pagina: 1, tamano: 20, total: elementos.length });
  await pantalla.fixture.whenStable();
  return pantalla;
}

describe('PaginaExpositor', () => {
  it('RF-23 muestra descripcion, precio y stock sin botones de edicion', async () => {
    const { raiz } = await crear([OBJETO]);
    expect(raiz.textContent).toContain('Rodamiento de bolas');
    expect(raiz.textContent).toContain('Stock: 40');
    expect(raiz.textContent).not.toContain('Editar');
  });

  it('RF-23 un inventario vacio lo dice', async () => {
    const { raiz } = await crear([]);
    expect(raiz.textContent).toContain('No hay objetos que mostrar');
  });
});
