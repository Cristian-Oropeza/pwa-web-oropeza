"use client";

import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import Grid from "@mui/material/Grid2";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import ProductoLogo from "@/components/catalogo/ProductoLogo";
import { formatMoney } from "@/lib/format";
import type { TransaccionResponse, MiCompraResponse } from "@/lib/types";

/**
 * Vista unificada del ticket de una transaccion. Acepta tanto el
 * TransaccionResponse (post-compra inmediato, con todos los campos) como el
 * MiCompraResponse (historial, con subset). Internamente normaliza para
 * renderizar lo mismo.
 *
 * Diseñado para ser visualmente autosuficiente: lo mostramos en el flujo de
 * compra, al abrir una fila del historial en Dialog, y el template HTML del
 * email que manda Resend puede usar la misma estructura.
 */
export interface TicketCompraProps {
  tx: TransaccionResponse | MiCompraResponse;
  /** Descripcion humana del producto (de catalogo). Opcional pero recomendado. */
  descripcionProducto?: string;
  /** Mensaje opcional al final (ej. "Enviamos una copia a tu correo"). */
  pieDePagina?: string;
  /** Leyenda informativa del producto (viene del catalogo GestoPago). Opcional. */
  leyendaProducto?: string | null;
}

/** Discrimina si viene con los campos extendidos de TransaccionResponse. */
function esTransaccionFull(tx: TicketCompraProps["tx"]): tx is TransaccionResponse {
  return "estado" in tx;
}

function formatearFecha(iso?: string | null): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleString("es-MX", {
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit",
    });
  } catch { return iso; }
}

export default function TicketCompra({ tx, descripcionProducto, pieDePagina, leyendaProducto }: TicketCompraProps) {
  const esFull = esTransaccionFull(tx);
  const rechazada = esFull && tx.estado === "RECHAZADA";
  const aplicada  = esFull ? tx.estado === "APLICADA" : (tx.numAutorizacion ?? 0) > 0;

  // Campos comunes normalizados
  const referencia = tx.referenciaOperacion;
  const monto = typeof tx.monto === "number" ? tx.monto : Number(tx.monto ?? 0);
  const moneda = tx.moneda || "MXN";
  const idServicio = tx.idServicio;
  const idProducto = tx.idProducto;
  const numAut = tx.numAutorizacion ?? null;
  const upc = esFull ? (tx.upc ?? null) : null;
  const motivoRechazo = esFull ? (tx.textoProveedor ?? null) : null;
  const fecha = esFull
    ? (tx.fechaConfirmacion ?? tx.fechaCreacion ?? null)
    : tx.fechaConfirmacion;

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, maxWidth: 560, mx: "auto" }}>
      {/* Encabezado */}
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <ProductoLogo idServicio={idServicio} size={56} radius={10} />
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="overline" color="text.secondary">
            Comprobante de operacion
          </Typography>
          <Typography variant="h6" component="h2" fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {descripcionProducto ?? idProducto}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {idServicio} / {idProducto}
          </Typography>
        </Box>
      </Stack>

      {/* Banner estatus */}
      {aplicada && (
        <Alert icon={<CheckCircleIcon />} severity="success" sx={{ mb: 2 }}>
          Operacion <strong>exitosa</strong>. Tu transaccion fue aplicada.
        </Alert>
      )}
      {rechazada && (
        <Alert icon={<CancelIcon />} severity="error" sx={{ mb: 2 }}>
          Operacion <strong>rechazada</strong>{motivoRechazo ? `: ${motivoRechazo}` : ""}. Tu saldo fue devuelto.
        </Alert>
      )}

      {/* Monto grande */}
      <Stack alignItems="center" sx={{ my: 3 }}>
        <Typography variant="overline" color="text.secondary">
          Monto {aplicada ? "cargado" : "de la operacion"}
        </Typography>
        <Typography variant="h3" fontWeight={700} color={aplicada ? "primary.main" : "text.primary"}>
          {formatMoney(monto, moneda)}
        </Typography>
      </Stack>

      <Divider sx={{ my: 2 }} />

      {/* Datos tabulares */}
      <Grid container spacing={1.5} rowSpacing={2}>
        {numAut !== null && numAut > 0 && (
          <>
            <Grid size={6}><Typography variant="body2" color="text.secondary">Autorizacion</Typography></Grid>
            <Grid size={6}><Typography variant="body2" fontFamily="monospace">{numAut}</Typography></Grid>
          </>
        )}
        {upc && (
          <>
            <Grid size={6}><Typography variant="body2" color="text.secondary">UPC</Typography></Grid>
            <Grid size={6}><Typography variant="body2" fontFamily="monospace" sx={{ wordBreak: "break-all" }}>{upc}</Typography></Grid>
          </>
        )}
        <Grid size={6}><Typography variant="body2" color="text.secondary">Referencia de operacion</Typography></Grid>
        <Grid size={6}><Typography variant="body2" fontFamily="monospace" sx={{ wordBreak: "break-all" }}>{referencia}</Typography></Grid>
        <Grid size={6}><Typography variant="body2" color="text.secondary">Fecha</Typography></Grid>
        <Grid size={6}><Typography variant="body2">{formatearFecha(fecha)}</Typography></Grid>
        {esFull && (
          <>
            <Grid size={6}><Typography variant="body2" color="text.secondary">Estado</Typography></Grid>
            <Grid size={6}>
              <Chip size="small" label={tx.estado}
                color={aplicada ? "success" : rechazada ? "error" : "default"} />
            </Grid>
          </>
        )}
      </Grid>

      <Divider sx={{ my: 2 }} />

      {/* Las 3 leyendas descritas en la guia de comprobantes */}
      {leyendaProducto && (
        <Box sx={{
          mt: 1.5, p: 1.25, borderLeft: 3, borderColor: "primary.main",
          bgcolor: "action.hover", borderRadius: "0 6px 6px 0",
        }}>
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
            {leyendaProducto}
          </Typography>
        </Box>
      )}
      <Box sx={{
        mt: 1.5, p: 1.25, borderLeft: 3, borderColor: "primary.main",
        bgcolor: "action.hover", borderRadius: "0 6px 6px 0",
      }}>
        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
          <strong>Atencion a clientes:</strong> para dudas sobre el producto
          adquirido, comunicate con el proveedor del servicio.
        </Typography>
      </Box>
      <Box sx={{
        mt: 1.5, p: 1.25, borderLeft: 3, borderColor: "primary.main",
        bgcolor: "action.hover", borderRadius: "0 6px 6px 0",
      }}>
        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
          <strong>Soporte GestoPago:</strong> conserva tu numero de referencia
          y este comprobante para cualquier aclaracion.
        </Typography>
      </Box>

      {pieDePagina && (
        <Typography variant="caption" color="text.secondary" display="block" align="center" sx={{ mt: 2 }}>
          {pieDePagina}
        </Typography>
      )}
    </Paper>
  );
}
