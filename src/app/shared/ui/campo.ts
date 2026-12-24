import { Component, computed, input, model, signal } from '@angular/core';
import { Icono, NombreIcono } from './icono';

export interface Opcion {
  valor: string;
  texto: string;
}

let siguienteId = 0;

@Component({
  selector: 'app-campo',
  imports: [Icono],
  templateUrl: './campo.html',
  styleUrl: './campo.css',
  host: { '[class.sin-etiqueta]': 'etiquetaOculta()' },
})
export class Campo {
  readonly etiqueta = input.required<string>();
  readonly etiquetaOculta = input(false);
  readonly tipo = input<'text' | 'email' | 'password'>('text');
  readonly teclado = input<'text' | 'numeric' | 'decimal' | null>(null);
  readonly lineas = input(1);
  readonly autocompletar = input('off');
  readonly ayuda = input('');
  readonly marcador = input('');
  readonly opciones = input<(string | Opcion)[] | null>(null);
  readonly icono = input<NombreIcono | null>(null);
  readonly error = input('');
  readonly deshabilitado = input(false);
  readonly soloLectura = input(false);
  readonly valor = model('');

  protected readonly id = `campo-${siguienteId++}`;
  protected readonly visible = signal(false);
  protected readonly tipoReal = computed(() =>
    this.tipo() === 'password' && this.visible() ? 'text' : this.tipo(),
  );
  protected readonly lista = computed<Opcion[] | null>(
    () =>
      this.opciones()?.map((opcion) =>
        typeof opcion === 'string' ? { valor: opcion, texto: opcion } : opcion,
      ) ?? null,
  );
}
