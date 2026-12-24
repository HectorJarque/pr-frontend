import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { leerErrorApi } from '../../../core/http/error-api';
import { TEXTOS_COMUNES } from '../../../shared/data/textos-comunes.data';
import { Aviso, TipoAviso } from '../../../shared/ui/aviso';
import { Boton } from '../../../shared/ui/boton';
import { Campo } from '../../../shared/ui/campo';
import { TEXTOS_LOGIN } from '../data/textos-autenticacion.data';
import { ServicioAutenticacion } from '../services/servicio-autenticacion';

const ESPERA_BLOQUEO_MS = 60_000;

interface Mensaje {
  tipo: TipoAviso;
  texto: string;
}

@Component({
  selector: 'app-pagina-login',
  imports: [Aviso, Boton, Campo, RouterLink],
  templateUrl: './pagina-login.html',
  styleUrl: './pagina-autenticacion.css',
})
export class PaginaLogin {
  private readonly autenticacion = inject(ServicioAutenticacion);
  private readonly router = inject(Router);
  private readonly destruccion = inject(DestroyRef);

  readonly motivo = input<string>();

  protected readonly textos = TEXTOS_LOGIN;
  protected readonly correo = signal('');
  protected readonly contrasena = signal('');
  protected readonly enviando = signal(false);
  protected readonly bloqueado = signal(false);
  private readonly respuesta = signal<Mensaje | null>(null);
  protected readonly mensaje = computed<Mensaje | null>(
    () =>
      this.respuesta() ??
      (this.motivo() === 'caducada' ? { tipo: 'aviso', texto: TEXTOS_LOGIN.caducada } : null),
  );

  protected entrar(evento: Event): void {
    evento.preventDefault();
    if (this.enviando() || this.bloqueado()) {
      return;
    }
    this.enviando.set(true);
    this.autenticacion
      .entrar(this.correo(), this.contrasena())
      .pipe(takeUntilDestroyed(this.destruccion))
      .subscribe({
        next: () => this.router.navigate(['/inventarios']),
        error: (error: unknown) => this.mostrar(error),
      });
  }

  private mostrar(error: unknown): void {
    this.enviando.set(false);
    const api = leerErrorApi(error);
    switch (api?.codigo) {
      case 'CUENTA_PENDIENTE':
        this.respuesta.set({ tipo: 'aviso', texto: TEXTOS_LOGIN.pendiente });
        break;
      case 'DEMASIADOS_INTENTOS':
        this.respuesta.set({ tipo: 'error', texto: TEXTOS_LOGIN.intentos });
        this.bloquear();
        break;
      case 'CREDENCIALES_INCORRECTAS':
        this.respuesta.set({ tipo: 'error', texto: TEXTOS_LOGIN.credenciales });
        break;
      default:
        this.respuesta.set({ tipo: 'error', texto: api?.mensaje || TEXTOS_COMUNES.servidor });
    }
  }

  private bloquear(): void {
    this.bloqueado.set(true);
    const espera = setTimeout(() => this.bloqueado.set(false), ESPERA_BLOQUEO_MS);
    this.destruccion.onDestroy(() => clearTimeout(espera));
  }
}
