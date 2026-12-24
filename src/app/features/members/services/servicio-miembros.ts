import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Miembro, Rol } from '../../../core/model/modelos';

@Injectable({ providedIn: 'root' })
export class ServicioMiembros {
  private readonly http = inject(HttpClient);

  listar(inventarioId: string): Observable<Miembro[]> {
    return this.http.get<Miembro[]>(this.base(inventarioId));
  }

  anadir(inventarioId: string, email: string, rol: Rol): Observable<Miembro> {
    return this.http.post<Miembro>(this.base(inventarioId), { email, rol });
  }

  cambiarRol(inventarioId: string, usuarioId: string, rol: Rol): Observable<Miembro> {
    return this.http.patch<Miembro>(`${this.base(inventarioId)}/${usuarioId}`, { rol });
  }

  retirar(inventarioId: string, usuarioId: string): Observable<void> {
    return this.http.delete<void>(`${this.base(inventarioId)}/${usuarioId}`);
  }

  private base(inventarioId: string): string {
    return `/api/inventarios/${inventarioId}/miembros`;
  }
}
