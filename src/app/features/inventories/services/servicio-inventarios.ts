import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { Inventario } from '../../../core/model/modelos';

@Injectable({ providedIn: 'root' })
export class ServicioInventarios {
  private readonly http = inject(HttpClient);

  readonly lista = signal<Inventario[]>([]);
  readonly activo = signal<Inventario | null>(null);

  cargar(): Observable<Inventario[]> {
    return this.http
      .get<Inventario[]>('/api/mis-inventarios')
      .pipe(tap((inventarios) => this.lista.set(inventarios)));
  }
}
