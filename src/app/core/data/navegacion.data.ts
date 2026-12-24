import { Rol } from '../model/modelos';

export interface Pestana {
  ruta: string;
  texto: string;
  roles: Rol[];
}

const TODOS: Rol[] = ['ADMIN', 'EDITOR', 'LECTOR'];

export const PESTANAS: Pestana[] = [
  { ruta: 'objetos', texto: 'Objetos', roles: TODOS },
  { ruta: 'expositor', texto: 'Expositor', roles: TODOS },
  { ruta: 'historial', texto: 'Historial', roles: TODOS },
  { ruta: 'solicitudes', texto: 'Solicitudes', roles: ['ADMIN', 'EDITOR'] },
  { ruta: 'miembros', texto: 'Miembros', roles: ['ADMIN'] },
  { ruta: 'cuentas-pendientes', texto: 'Cuentas pendientes', roles: ['ADMIN'] },
];
