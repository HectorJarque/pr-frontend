import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CuentaPendiente, Rol } from '../../../core/model/modelos';

@Injectable({ providedIn: 'root' })
export class ServicioCuentasPendientes {
  private readonly http = inject(HttpClient);

  listar(): Observable<CuentaPendiente[]> {
    return this.http.get<CuentaPendiente[]>('/api/usuarios/pendientes');
  }

  aprobar(usuarioId: string, inventarioId: string, rol: Rol): Observable<unknown> {
    return this.http.post(`/api/usuarios/pendientes/${usuarioId}/aprobacion`, {
      inventarioId,
      rol,
    });
  }
}
