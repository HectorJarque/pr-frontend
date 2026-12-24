import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { Sesion } from '../../../core/auth/sesion';
import { RespuestaSesion, UsuarioRegistrado } from '../../../core/model/modelos';

@Injectable({ providedIn: 'root' })
export class ServicioAutenticacion {
  private readonly http = inject(HttpClient);
  private readonly sesion = inject(Sesion);

  entrar(email: string, contrasena: string): Observable<void> {
    return this.http
      .post<RespuestaSesion>('/api/auth/login', { email, contrasena })
      .pipe(map((respuesta) => this.sesion.abrir({ ...respuesta, correo: email.trim() })));
  }

  registrar(email: string, contrasena: string): Observable<UsuarioRegistrado> {
    return this.http.post<UsuarioRegistrado>('/api/auth/registro', { email, contrasena });
  }
}
