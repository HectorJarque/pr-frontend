import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Pagina, Registro } from '../../../core/model/modelos';

@Injectable({ providedIn: 'root' })
export class ServicioHistorial {
  private readonly http = inject(HttpClient);

  listar(
    inventarioId: string,
    objetoId: string,
    pagina: number,
    tamano: number,
  ): Observable<Pagina<Registro>> {
    let params = new HttpParams().set('pagina', pagina).set('tamano', tamano);
    if (objetoId) {
      params = params.set('objetoId', objetoId);
    }
    return this.http.get<Pagina<Registro>>(`/api/inventarios/${inventarioId}/historial`, {
      params,
    });
  }
}
