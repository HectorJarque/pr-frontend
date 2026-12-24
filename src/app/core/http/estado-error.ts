import { HttpErrorResponse } from '@angular/common/http';

export function estadoHttp(respuesta: unknown): number {
  return respuesta instanceof HttpErrorResponse ? respuesta.status : 0;
}
