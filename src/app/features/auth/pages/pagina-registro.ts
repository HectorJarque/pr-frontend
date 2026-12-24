import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { leerErrorApi } from '../../../core/http/error-api';
import { TEXTOS_COMUNES } from '../../../shared/data/textos-comunes.data';
import { Aviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Campo } from '../../../shared/ui/campo';
import { TEXTOS_REGISTRO } from '../data/textos-autenticacion.data';
import { ServicioAutenticacion } from '../services/servicio-autenticacion';

const FORMATO_CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const CONTRASENA_MINIMA = 8;

@Component({
  selector: 'app-pagina-registro',
  imports: [Aviso, Boton, Campo, RouterLink],
  templateUrl: './pagina-registro.html',
  styleUrl: './pagina-autenticacion.css',
})
export class PaginaRegistro {
  private readonly autenticacion = inject(ServicioAutenticacion);
  private readonly destruccion = inject(DestroyRef);
  protected readonly router = inject(Router);

  protected readonly textos = TEXTOS_REGISTRO;
  protected readonly correo = signal('');
  protected readonly contrasena = signal('');
  protected readonly errorCorreo = signal('');
  protected readonly errorContrasena = signal('');
  protected readonly errorGeneral = signal('');
  protected readonly enviando = signal(false);
  protected readonly creada = signal(false);

  protected crear(evento: Event): void {
    evento.preventDefault();
    if (this.enviando() || !this.validar()) {
      return;
    }
    this.enviando.set(true);
    this.autenticacion
      .registrar(this.correo().trim(), this.contrasena())
      .pipe(takeUntilDestroyed(this.destruccion))
      .subscribe({
        next: () => this.creada.set(true),
        error: (error: unknown) => this.mostrar(error),
      });
  }

  private validar(): boolean {
    this.errorGeneral.set('');
    this.errorCorreo.set(
      FORMATO_CORREO.test(this.correo().trim()) ? '' : TEXTOS_REGISTRO.correoNoValido,
    );
    this.errorContrasena.set(
      this.contrasena().length >= CONTRASENA_MINIMA ? '' : TEXTOS_REGISTRO.contrasenaCorta,
    );
    return !this.errorCorreo() && !this.errorContrasena();
  }

  private mostrar(error: unknown): void {
    this.enviando.set(false);
    const api = leerErrorApi(error);
    if (api?.codigo === 'CORREO_YA_REGISTRADO') {
      this.errorCorreo.set(TEXTOS_REGISTRO.correoRegistrado);
    } else {
      this.errorGeneral.set(api?.mensaje || TEXTOS_COMUNES.servidor);
    }
  }
}
