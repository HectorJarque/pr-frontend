import { Opcion } from '../../shared/ui/campo';
import { Rol } from '../model/modelos';

export const NOMBRES_ROL: Record<Rol, string> = {
  ADMIN: 'Admin',
  EDITOR: 'Editor',
  LECTOR: 'Lector',
};

export const ROLES_ASIGNABLES: Opcion[] = [
  { valor: 'LECTOR', texto: NOMBRES_ROL.LECTOR },
  { valor: 'EDITOR', texto: NOMBRES_ROL.EDITOR },
];
