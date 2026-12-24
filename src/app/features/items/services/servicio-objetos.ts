import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DatosObjeto, Objeto, Pagina, TipoMovimiento } from '../../../core/model/modelos';

export interface Filtro {
  texto: string;
  categoria: string;
  pagina: number;
  tamano: number;
}

@Injectable({ providedIn: 'root' })
export class ServicioObjetos {
  private readonly http = inject(HttpClient);

  listar(inventarioId: string, filtro: Filtro): Observable<Pagina<Objeto>> {
    let params = new HttpParams().set('pagina', filtro.pagina).set('tamano', filtro.tamano);
    if (filtro.texto) {
      params = params.set('q', filtro.texto);
    }
    if (filtro.categoria) {
      params = params.set('categoria', filtro.categoria);
    }
    return this.http.get<Pagina<Objeto>>(this.base(inventarioId), { params });
  }

  categorias(inventarioId: string): Observable<string[]> {
    return this.http.get<string[]>(`/api/inventarios/${inventarioId}/categorias`);
  }

  ficha(inventarioId: string, objetoId: string): Observable<Objeto> {
    return this.http.get<Objeto>(`${this.base(inventarioId)}/${objetoId}`);
  }

  crear(inventarioId: string, datos: DatosObjeto): Observable<Objeto> {
    return this.http.post<Objeto>(this.base(inventarioId), datos);
  }

  editar(inventarioId: string, objetoId: string, datos: DatosObjeto): Observable<Objeto> {
    return this.http.patch<Objeto>(`${this.base(inventarioId)}/${objetoId}`, datos);
  }

  subirFoto(inventarioId: string, objetoId: string, archivo: File): Observable<Objeto> {
    const cuerpo = new FormData();
    cuerpo.set('foto', archivo);
    return this.http.put<Objeto>(this.rutaFoto(inventarioId, objetoId), cuerpo);
  }

  mover(
    inventarioId: string,
    objetoId: string,
    tipo: TipoMovimiento,
    cantidad: number,
  ): Observable<Objeto> {
    return this.http.post<Objeto>(`${this.base(inventarioId)}/${objetoId}/movimientos`, {
      tipo,
      cantidad,
    });
  }

  exportar(inventarioId: string): Observable<Blob> {
    return this.http.get(`/api/inventarios/${inventarioId}/exportacion`, { responseType: 'blob' });
  }

  rutaFoto(inventarioId: string, objetoId: string): string {
    return `${this.base(inventarioId)}/${objetoId}/foto`;
  }

  rutaQr(inventarioId: string, objetoId: string): string {
    return `${this.base(inventarioId)}/${objetoId}/qr`;
  }

  private base(inventarioId: string): string {
    return `/api/inventarios/${inventarioId}/objetos`;
  }
}
