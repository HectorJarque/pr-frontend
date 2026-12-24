import { HttpErrorResponse } from '@angular/common/http';
import { ErrorApi } from '../model/modelos';

export function leerErrorApi(respuesta: unknown): ErrorApi | null {
  if (
    !(respuesta instanceof HttpErrorResponse) ||
    respuesta.status === 0 ||
    respuesta.status >= 500
  ) {
    return null;
  }
  const cuerpo = respuesta.error as Partial<ErrorApi> | null;
  return cuerpo?.codigo
    ? { codigo: cuerpo.codigo, mensaje: cuerpo.mensaje ?? '', campos: cuerpo.campos ?? [] }
    : null;
}
