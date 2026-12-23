import { Component, computed, input, model, signal } from '@angular/core';
import { Icono } from './icono';

let siguienteId = 0;

@Component({
  selector: 'app-campo',
  imports: [Icono],
  templateUrl: './campo.html',
  styleUrl: './campo.css',
})
export class Campo {
  readonly etiqueta = input.required<string>();
  readonly tipo = input<'text' | 'email' | 'password' | 'number'>('text');
  readonly autocompletar = input('off');
  readonly ayuda = input('');
  readonly error = input('');
  readonly deshabilitado = input(false);
  readonly soloLectura = input(false);
  readonly valor = model('');

  protected readonly id = `campo-${siguienteId++}`;
  protected readonly visible = signal(false);
  protected readonly tipoReal = computed(() =>
    this.tipo() === 'password' && this.visible() ? 'text' : this.tipo(),
  );
}
