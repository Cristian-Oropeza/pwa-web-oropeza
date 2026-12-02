"use client";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

export interface ProductoLogoProps {
  /** Id numerico del producto. Hoy no se usa (GestoPago no publica PNGs por producto). */
  idProducto?: string | number;
  /** Id del servicio (TELCEL, CFE...). Se usa para generar el placeholder. */
  idServicio: string;
  /** Tamaño en px del lado del cuadrado. */
  size?: number;
  /** Alt text para accesibilidad. */
  alt?: string;
  /** Border-radius en px. Default: mitad del size (circular). */
  radius?: number;
}

/** Hash determinista a hue 0-360 para que cada servicio tenga su color propio. */
function hueDe(texto: string): number {
  let h = 0;
  for (let i = 0; i < texto.length; i++) h = (h * 31 + texto.charCodeAt(i)) | 0;
  return Math.abs(h) % 360;
}

/**
 * Placeholder visual del producto. En su dia probamos pedir el PNG real a
 * gestopago.portalventas.net, pero ese endpoint devuelve 404 para la mayoria
 * de los productos y ensuciaba la consola con rojos. Mientras no tengamos un
 * banco de logos propio, mostramos una "ficha" de marca neutral: circulo de
 * color determinista por servicio + inicial. Sin requests = consola limpia.
 */
export default function ProductoLogo({
  idServicio, size = 48, alt, radius,
}: ProductoLogoProps) {
  const borderRadius = radius ?? size / 2;
  const inicial = (idServicio?.charAt(0) ?? "?").toUpperCase();
  const hue = hueDe(idServicio ?? "X");

  return (
    <Box
      aria-label={alt ?? idServicio}
      sx={{
        width: size, height: size, borderRadius: `${borderRadius}px`,
        display: "flex", alignItems: "center", justifyContent: "center",
        flexShrink: 0,
        bgcolor: `hsl(${hue}, 50%, 92%)`,
        color: `hsl(${hue}, 45%, 30%)`,
        fontWeight: 700,
        border: "1px solid",
        borderColor: `hsl(${hue}, 40%, 70%)`,
      }}>
      <Typography component="span" sx={{ fontSize: size * 0.4, fontWeight: 700 }}>
        {inicial}
      </Typography>
    </Box>
  );
}
