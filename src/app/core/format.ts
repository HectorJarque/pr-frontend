const EUROS = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const FECHA_HORA = new Intl.DateTimeFormat('es-ES', { dateStyle: 'short', timeStyle: 'short' });
const FECHA = new Intl.DateTimeFormat('es-ES', { dateStyle: 'short' });

export function precio(valor: number | null): string {
  return valor === null ? '—' : EUROS.format(valor);
}

export function fechaHora(valor: string): string {
  return FECHA_HORA.format(new Date(valor));
}

export function fecha(valor: string): string {
  return FECHA.format(new Date(valor));
}
