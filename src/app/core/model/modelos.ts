export interface DatosSesion {
  token: string;
  expiraEn: string;
  correo: string;
}

export interface RespuestaSesion {
  token: string;
  expiraEn: string;
}

export interface UsuarioRegistrado {
  id: string;
  email: string;
  estado: 'PENDIENTE' | 'ACTIVA';
}

export interface ErrorApi {
  codigo: string;
  mensaje: string;
  campos: string[];
}

export type Rol = 'ADMIN' | 'EDITOR' | 'LECTOR';

export interface Inventario {
  inventarioId: string;
  nombre: string;
  rol: Rol;
}

export interface Objeto {
  id: string;
  nombre: string;
  descripcion: string;
  categoria: string | null;
  cantidad: number;
  precio: number | null;
  iva: number | null;
  tieneFoto: boolean;
}

export interface DatosObjeto {
  nombre: string;
  descripcion: string;
  categoria: string | null;
  cantidad?: number;
  precio: number | null;
  iva: number | null;
}

export interface Pagina<T> {
  elementos: T[];
  pagina: number;
  tamano: number;
  total: number;
}

export type TipoMovimiento = 'ENTRADA' | 'SALIDA';

export type TipoRegistro =
  TipoMovimiento | 'SOLICITUD_ELIMINACION' | 'ELIMINACION' | 'RECHAZO_ELIMINACION';

export interface Registro {
  id: string;
  tipo: TipoRegistro;
  objetoId: string;
  objetoNombre: string;
  cantidad: number | null;
  stockResultante: number | null;
  motivo: string | null;
  usuarioEmail: string;
  fecha: string;
}

export type EstadoSolicitud = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

export interface Solicitud {
  id: string;
  objetoId: string;
  objetoNombre: string;
  motivo: string;
  estado: EstadoSolicitud;
  solicitadaPorCorreo: string | null;
  solicitadaEn: string;
}

export interface Miembro {
  usuarioId: string;
  email: string;
  rol: Rol;
}

export interface CuentaPendiente {
  id: string;
  email: string;
  creadoEn: string;
}
