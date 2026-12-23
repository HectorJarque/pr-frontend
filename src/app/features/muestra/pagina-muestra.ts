import { Component } from '@angular/core';
import { Aviso } from '../../shared/ui/aviso';
import { Boton } from '../../shared/ui/boton';
import { Campo } from '../../shared/ui/campo';

@Component({
  selector: 'app-pagina-muestra',
  imports: [Aviso, Boton, Campo],
  template: `
    <main class="mx-auto flex max-w-md flex-col gap-6 p-8">
      <h1 class="texto-titulo">Componentes</h1>
      <div class="flex flex-wrap gap-3">
        <button app-boton>Primario</button>
        <button app-boton tipo="secundario">Secundario</button>
        <button app-boton tipo="destructivo">Destructivo</button>
        <button app-boton [deshabilitado]="true">Deshabilitado</button>
        <button app-boton [cargando]="true">Cargando</button>
        <button app-boton [pequeno]="true">Pequeño</button>
      </div>
      <app-campo etiqueta="Correo" tipo="email" valor="test.user@example.com" />
      <app-campo etiqueta="Contraseña" tipo="password" ayuda="Mínimo 8 caracteres" />
      <app-campo etiqueta="Nombre" error="El nombre es obligatorio" />
      <app-aviso tipo="error">Correo o contraseña incorrectos</app-aviso>
      <app-aviso tipo="exito">Objeto guardado</app-aviso>
      <app-aviso tipo="aviso">Tu cuenta está pendiente de aprobación</app-aviso>
    </main>
  `,
})
export class PaginaMuestra {}
