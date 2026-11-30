/**
 * Cliente de la API publica de Postali (https://postali.app/api/v1). Sin auth,
 * sin API key. CORS abierto, llamamos directo desde el browser.
 *
 * Endpoints soportados aqui:
 *  - GET /{pais}/cp/{cp}       -> estado + municipio + colonias
 *  - GET /{pais}/validate/{cp} -> boolean de existencia
 *
 * Rate limit solo aplica a /search y /bulk (no usamos esos).
 */

import { PaisDomicilio, PAIS_POSTALI_CODE } from "./catalogos";

const BASE = "https://postali.app/api/v1";

export interface Asentamiento {
  nombre: string;
  tipo: string;
  ciudad: string | null;
  zona: string | null;
  asenta_slug: string;
}

export interface CpResponse {
  cp: string;
  estado: string;
  estado_slug: string;
  municipio: string;
  municipio_slug: string;
  asentamientos: Asentamiento[];
}

export interface PostaliError {
  status: number;
  mensaje: string;
}

/**
 * Consulta un CP contra Postali. Resuelve con el payload o rechaza con
 * un {status, mensaje} usable por la UI.
 */
export async function consultarCP(
  pais: PaisDomicilio,
  cp: string
): Promise<CpResponse> {
  const code = PAIS_POSTALI_CODE[pais];
  const url = `${BASE}/${code}/cp/${encodeURIComponent(cp)}`;
  let res: Response;
  try {
    res = await fetch(url, { headers: { Accept: "application/json" } });
  } catch (e) {
    throw { status: 0, mensaje: "No pudimos conectar con el servicio de codigos postales" } as PostaliError;
  }
  if (res.status === 404) {
    throw { status: 404, mensaje: "No encontramos ese codigo postal" } as PostaliError;
  }
  if (!res.ok) {
    throw { status: res.status, mensaje: `Error al consultar el codigo postal (${res.status})` } as PostaliError;
  }
  return (await res.json()) as CpResponse;
}
