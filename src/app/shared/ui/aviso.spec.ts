import { TestBed } from '@angular/core/testing';
import { Aviso } from './aviso';

async function crear(tipo: string) {
  const fixture = TestBed.createComponent(Aviso);
  fixture.componentRef.setInput('tipo', tipo);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Aviso', () => {
  it('RNF-08 un error se anuncia como alerta y lleva icono', async () => {
    const aviso = await crear('error');
    expect(aviso.getAttribute('role')).toBe('alert');
    expect(aviso.querySelector('svg')).not.toBeNull();
  });

  it('RNF-08 un aviso de exito no interrumpe como alerta', async () => {
    const aviso = await crear('exito');
    expect(aviso.getAttribute('role')).toBe('status');
    expect(aviso.classList).toContain('exito');
  });
});
