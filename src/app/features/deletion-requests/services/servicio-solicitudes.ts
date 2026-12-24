import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstadoSolicitud, Solicitud } from '../../../core/model/modelos';

export type Decision = 'APROBAR' | 'RECHAZAR';

@Injectable({ providedIn: 'root' })
export class ServicioSolicitudes {
  private readonly http = inject(HttpClient);

  listar(inventarioId: string, estado: EstadoSolicitud): Observable<Solicitud[]> {
    return this.http.get<Solicitud[]>(`/api/inventarios/${inventarioId}/solicitudes-eliminacion`, {
      params: new HttpParams().set('estado', estado),
    });
  }

  solicitar(inventarioId: string, objetoId: string, motivo: string): Observable<Solicitud> {
    return this.http.post<Solicitud>(
      `/api/inventarios/${inventarioId}/objetos/${objetoId}/solicitudes-eliminacion`,
      { motivo },
    );
  }

  resolver(
    inventarioId: string,
    solicitudId: string,
    decision: Decision,
    motivoResolucion?: string,
  ): Observable<Solicitud> {
    return this.http.post<Solicitud>(
      `/api/inventarios/${inventarioId}/solicitudes-eliminacion/${solicitudId}/resolucion`,
      { decision, motivoResolucion },
    );
  }
}
