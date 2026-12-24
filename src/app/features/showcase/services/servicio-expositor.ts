import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Objeto, Pagina } from '../../../core/model/modelos';

@Injectable({ providedIn: 'root' })
export class ServicioExpositor {
  private readonly http = inject(HttpClient);

  ver(inventarioId: string, pagina: number, tamano: number): Observable<Pagina<Objeto>> {
    return this.http.get<Pagina<Objeto>>(`/api/inventarios/${inventarioId}/expositor`, {
      params: new HttpParams().set('pagina', pagina).set('tamano', tamano),
    });
  }
}
