/**
 * Lector de cookies no-httpOnly del lado del cliente. Usado para pwa_user_info
 * (correo + clienteId + rol), que el proxy setea al login sin httpOnly a
 * proposito para que el UI pueda leer el rol y decidir si mostrar el menu Admin.
 *
 * El access token SI es httpOnly y nunca es accesible desde JS.
 */
"use client";

const COOKIE_USER_INFO = "pwa_user_info";

export type RolCliente = "CLIENTE" | "ADMIN";

export interface UserInfoCookie {
  correo: string;
  clienteId: number;
  rol?: RolCliente;
}

export function readUserInfoCookie(): UserInfoCookie | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_USER_INFO}=`));
  if (!raw) return null;
  const value = raw.substring(COOKIE_USER_INFO.length + 1);
  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as Partial<UserInfoCookie>;
    if (
      typeof parsed.correo === "string" &&
      typeof parsed.clienteId === "number" &&
      Number.isInteger(parsed.clienteId)
    ) {
      const rol: RolCliente | undefined =
        parsed.rol === "ADMIN" || parsed.rol === "CLIENTE" ? parsed.rol : undefined;
      return { correo: parsed.correo, clienteId: parsed.clienteId, rol };
    }
    return null;
  } catch {
    return null;
  }
}
