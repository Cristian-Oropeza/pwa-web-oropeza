// Contratos TypeScript que espejan los DTOs del backend Spring Boot.
// Mantener sincronizado con los records de prueba/src/main/.../dto/.

export interface LoginRequest {
  correo: string;
  password: string;
}

/** Respuesta de /auth/login y /auth/2fa/verificar (campos null se omiten). */
export interface LoginResponse {
  /** Presente cuando el login es directo o cuando se completo 2FA. */
  token?: string;
  tipo?: "Bearer";
  expiraEn?: number;
  clienteId: number;
  correo: string;
  /** True cuando la respuesta de /auth/login indica que falta el codigo 2FA. */
  requiere2FA: boolean;
  /** JWT corto (5 min) para intercambiar por token real en /auth/2fa/verificar. */
  preAuthToken?: string;
}

export interface Totp2FAVerificarRequest {
  preAuthToken: string;
  codigo: string;
}

export interface SesionActivaDto {
  sesionId: number;
  dispositivo: string | null;
  ipAddress: string | null;
  fechaCreacion: string;
  ultimaActividad: string;
  esSesionActual: boolean;
}

/** Shape del 409 CONFLICT cuando hay sesion duplicada. */
export interface SesionDuplicadaBody {
  codigo: 409;
  mensaje: string;
  detalles: SesionActivaDto[];
}

/** Error generico de la API (otros codigos). */
export interface ApiError {
  codigo: number;
  mensaje: string;
  detalles?: string[];
}


// ====================== Setup/Administracion 2FA ======================

export interface Totp2FASetupResponse {
  issuer: string;
  label: string;
  otpauthUri: string;
  qrImageDataUri: string;
  scratchCodes: string[];
}

export interface Totp2FAActivarRequest {
  codigo: string;
}

export interface Totp2FADesactivarRequest {
  password: string;
}

export interface GenericResponse {
  codigo: number;
  mensaje: string;
  detalles?: string[];
}


export interface Totp2FAStatusResponse {
  activo: boolean;
}


// ====================== Paginacion generica ======================

/**
 * Paginacion estandar que acepta el backend (PaginacionRequest).
 * sort: "campo,direccion" ej "descripcion,asc".
 */
export interface PaginacionRequest {
  page?: number;
  size?: number;
  sort?: string;
}

/**
 * Subset del Page<T> que serializa Spring Data. Se omiten campos
 * internos (pageable, sort) que la UI no consume.
 */
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  /** Numero de pagina actual, indexado en cero. */
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
  numberOfElements: number;
}


// ====================== Catalogo ======================

export interface CatalogoConsultarRequest {
  idServicio?: string;
  descripcion?: string;
  incluirInactivos?: boolean;
  paginacion?: PaginacionRequest;
}

/**
 * Shape de un producto del catalogo (espeja CatalogoProductoResponse).
 * Los montos llegan como string (BigDecimal serializado) o number,
 * siempre los normalizamos a string en la UI para evitar perdida de
 * precision al formatear.
 */
export interface CatalogoProducto {
  id: number;
  idServicio: string;
  idProducto: string;
  descripcion: string;
  /** 1 = recarga a precio fijo, 2 = pago con referencia (monto abierto). */
  tipoFront: number;
  precio: string | number | null;
  montoMin: string | number | null;
  montoMax: string | number | null;
  moneda: string;
  activo: boolean;
  imagenUrl: string | null;
  legend?: string | null;
  /** ISO-8601, puede ser null si nunca sincronizo. */
  fechaSincronizacion: string | null;
}


// ====================== Cuentas ======================

export type EstatusCuenta = "ACTIVA" | "INACTIVA" | "BLOQUEADA" | "CANCELADA";

export interface CuentaResponse {
  id: number;
  numeroCuenta: string;
  clienteId: number;
  saldo: string | number | null;
  estatus: EstatusCuenta;
  fechaApertura: string | null;
}

export interface CuentaConsultaRequest {
  numeroCuenta?: string;
  clienteId?: number;
  estatus?: EstatusCuenta;
  paginacion?: PaginacionRequest;
}


// ====================== Transacciones ======================

export type EstadoTransaccion =
  | "PENDIENTE"
  | "EN_CONFIRMACION"
  | "APLICADA"
  | "RECHAZADA"
  | "NO_ENVIADA";

export interface TransaccionEjecutarRequest {
  clienteId: number;
  idempotencyKey: string;
  numeroCuenta: string;
  idServicio: string;
  idProducto: string;
  /** BigDecimal serializado: string o number. */
  monto: string | number;
  /** Solo para tipoFront=1 (recargas). 10 digitos o canjeable con #. */
  telefono?: string;
  /** Solo para tipoFront=2 (pagos). */
  referencia?: string;
}

export interface TransaccionResponse {
  id: number;
  referenciaOperacion: string;
  idempotencyKey?: string;
  clienteId: number;
  cuentaId: number;
  idServicio: string;
  idProducto: string;
  monto: string | number;
  moneda: string;
  estado: EstadoTransaccion;
  upc?: string | null;
  codigoProveedor?: string | null;
  textoProveedor?: string | null;
  idTxProveedor?: string | null;
  /** Positivo cuando APLICADA. */
  numAutorizacion?: number | null;
  fechaCreacion?: string | null;
  fechaEnvioProveedor?: string | null;
  fechaConfirmacion?: string | null;
}

export interface TransaccionConsultaRequest {
  referenciaOperacion: string;
}

export interface MisComprasRequest {
  desde?: string;
  hasta?: string;
  paginacion?: PaginacionRequest;
}

export interface MiCompraResponse {
  id: number;
  referenciaOperacion: string;
  idServicio: string;
  idProducto: string;
  telefono: string | null;
  monto: string | number;
  moneda: string;
  numAutorizacion: number | null;
  fechaConfirmacion: string | null;
}


// ====================== Registro publico de cliente ======================

import type {
  Sexo, EstadoCivil, Nacionalidad, Ocupacion, RangoIngreso, PaisDomicilio, RolCliente
} from "@/lib/catalogos";

export interface DomicilioDto {
  calle: string;
  numeroExterior: string;
  numeroInterior?: string | null;
  colonia: string;
  municipio: string;
  estado: string;
  codigoPostal: string;
  pais: PaisDomicilio;
}

export interface ClienteAltaRequest {
  nombre: string;
  segundoNombre?: string | null;
  apellidoPaterno: string;
  apellidoMaterno: string;
  fechaNacimiento: string; // ISO yyyy-MM-dd
  curp: string;
  rfc: string;
  sexo: Sexo;
  nacionalidad: Nacionalidad;
  estadoCivil: EstadoCivil;
  correo: string;
  telefonoMovil: string;
  telefonoAlterno?: string | null;
  ocupacion: Ocupacion;
  empresa: string;
  rangoIngreso: RangoIngreso;
  password: string;
  domicilio: DomicilioDto;
}

export interface ClienteAltaResponse {
  id: number;
  nombreCompleto: string;
  correo: string;
  activo: boolean;
  cuenta: CuentaResponse;
  creado: boolean;
  fechaCreacion: string;
}

/** Extiende la respuesta de login con el rol, ya expuesto por el backend. */
export interface LoginResponseConRol extends LoginResponse {
  rol?: RolCliente;
}


// ====================== Admin: Clientes ======================

import type {
  EstadoCivil as EstadoCivil2,
  Nacionalidad as Nacionalidad2,
  Ocupacion as Ocupacion2,
  RangoIngreso as RangoIngreso2,
  Sexo as Sexo2,
} from "@/lib/catalogos";

export interface ClienteResumenResponse {
  id: number;
  nombreCompleto: string;
  curp: string;
  rfc: string;
  correo: string;
  activo: boolean;
  fechaCreacion: string;
}

export interface ClienteConsultaRequest {
  id?: number;
  curp?: string;
  rfc?: string;
  correo?: string;
  numeroCuenta?: string;
  nombre?: string;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  activo?: boolean;
  fechaDesde?: string;
  fechaHasta?: string;
  paginacion?: PaginacionRequest;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface DomicilioResponse {
  id: number;
  calle: string;
  numeroExterior: string;
  numeroInterior: string | null;
  colonia: string;
  municipio: string;
  estado: string;
  codigoPostal: string;
  pais: "MEXICO" | "COLOMBIA" | "ESPANA";
}

export interface ClienteFullResponse {
  id: number;
  nombre: string;
  segundoNombre: string | null;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombreCompleto: string;
  fechaNacimiento: string;
  curp: string;
  rfc: string;
  sexo: Sexo2;
  nacionalidad: Nacionalidad2;
  estadoCivil: EstadoCivil2;
  correo: string;
  telefonoMovil: string;
  telefonoAlterno: string | null;
  ocupacion: Ocupacion2;
  empresa: string | null;
  rangoIngreso: RangoIngreso2;
  rol: "CLIENTE" | "ADMIN";
  activo: boolean;
  fechaCreacion: string;
  fechaActualizacion: string;
  domicilio: DomicilioResponse | null;
  cuentas: CuentaResponse[];
}

export interface ClienteUpdateRequest {
  id: number;
  nombre?: string;
  segundoNombre?: string | null;
  apellidoPaterno?: string;
  apellidoMaterno?: string;
  sexo?: Sexo2;
  nacionalidad?: Nacionalidad2;
  estadoCivil?: EstadoCivil2;
  correo?: string;
  telefonoMovil?: string;
  telefonoAlterno?: string | null;
  ocupacion?: Ocupacion2;
  empresa?: string | null;
  rangoIngreso?: RangoIngreso2;
  domicilio?: Partial<DomicilioDto>;
}

export interface CuentaUpdateRequest {
  numeroCuenta: string;
  estatus: "ACTIVA" | "INACTIVA" | "BLOQUEADA" | "CANCELADA";
  saldo?: number;
}
