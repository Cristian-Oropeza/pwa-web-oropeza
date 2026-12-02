"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import PageHeader from "@/components/common/PageHeader";
import { apiPost } from "@/lib/api-client";
import type { CuentaResponse, PageResponse } from "@/lib/types";

/**
 * Abono administrativo a una cuenta. Por politica el admin NO puede editar
 * estatus ni fijar el saldo directamente; solo puede sumar un monto, y debe
 * confirmar con su codigo TOTP personal. El backend valida el TOTP y aplica
 * saldo = saldo + monto en una transaccion.
 */
export default function AdminCuentaEditar({ numeroCuenta }: { numeroCuenta: string }) {
  const router = useRouter();
  const [cuenta, setCuenta] = useState<CuentaResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [aplicando, setAplicando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const [monto, setMonto] = useState<string>("");
  const [codigo, setCodigo] = useState<string>("");

  async function cargar() {
    setCargando(true); setError(null);
    const res = await apiPost<PageResponse<CuentaResponse>>("/api/v1/cuentas/consultar", {
      numeroCuenta, paginacion: { page: 0, size: 1, sort: "fechaApertura,desc" },
    });
    if (!res.ok || !res.data || res.data.content.length === 0) {
      setError(res.error?.mensaje ?? "Cuenta no encontrada");
      setCargando(false);
      return;
    }
    setCuenta(res.data.content[0]!);
    setCargando(false);
  }

  useEffect(() => { cargar(); }, [numeroCuenta]);

  async function abonar() {
    if (!cuenta) return;
    const montoNum = Number(monto);
    if (Number.isNaN(montoNum) || montoNum <= 0) {
      setError("El monto a abonar debe ser mayor a cero");
      return;
    }
    if (!/^([0-9]{6}|[A-Z2-9]{10})$/.test(codigo.trim())) {
      setError("Ingresa tu codigo 2FA de 6 digitos (o uno de respaldo)");
      return;
    }
    setAplicando(true); setError(null); setExito(null);
    const res = await apiPost<CuentaResponse>("/api/v1/cuentas/abonar", {
      numeroCuenta: cuenta.numeroCuenta,
      monto: montoNum,
      codigoTotp: codigo.trim(),
    });
    setAplicando(false);
    if (!res.ok) {
      setError(res.error?.mensaje ?? "No pudimos aplicar el abono");
      return;
    }
    setExito(`Abono aplicado. Nuevo saldo: $${
      typeof res.data?.saldo === "number" ? res.data.saldo.toFixed(2) : res.data?.saldo
    }`);
    setMonto("");
    setCodigo("");
    await cargar();
  }

  if (cargando) {
    return <Stack alignItems="center" sx={{ py: 6 }}><CircularProgress /></Stack>;
  }
  if (!cuenta) {
    return (
      <Stack spacing={2}>
        <PageHeader title="Cuenta" backHref="/admin/clientes" />
        <Alert severity="error">{error ?? "No encontrada"}</Alert>
      </Stack>
    );
  }

  const saldoNum = typeof cuenta.saldo === "number" ? cuenta.saldo : Number(cuenta.saldo ?? 0);

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Abonar a cuenta"
        subtitle={cuenta.numeroCuenta}
        crumbs={[
          { label: "Inicio", href: "/dashboard" },
          { label: "Admin", href: "/admin/clientes" },
          { label: "Clientes", href: "/admin/clientes" },
          { label: `Cliente #${cuenta.clienteId}`, href: `/admin/clientes/${cuenta.clienteId}` },
          { label: "Abonar" },
        ]}
        backHref={`/admin/clientes/${cuenta.clienteId}`}
      />

      {error && <Alert severity="error">{error}</Alert>}
      {exito && <Alert severity="success">{exito}</Alert>}

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
          <Chip label={cuenta.estatus} color={cuenta.estatus === "ACTIVA" ? "success" : "default"} />
          <Typography variant="body2" color="text.secondary">
            Cliente #{cuenta.clienteId}
          </Typography>
        </Stack>

        <Typography variant="overline" color="text.secondary">Saldo actual</Typography>
        <Typography variant="h3" fontWeight={700} color="primary.main" gutterBottom>
          ${saldoNum.toFixed(2)}
        </Typography>

        <Grid container spacing={2} sx={{ mt: 2 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Monto a abonar (MXN) *"
              type="number" value={monto}
              onChange={(e) => setMonto(e.target.value)}
              inputProps={{ min: 0.01, step: "0.01" }}
              helperText="Debe ser mayor a cero. Solo suma al saldo actual." />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Codigo 2FA del admin *"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value.toUpperCase())}
              inputProps={{ maxLength: 10, style: { fontFamily: "monospace", letterSpacing: 2 } }}
              helperText="6 digitos de tu app autenticadora (o scratch code)" />
          </Grid>
        </Grid>

        <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 3 }}>
          <Button variant="text" onClick={() => router.push(`/admin/clientes/${cuenta.clienteId}`)}
            disabled={aplicando}>
            Cancelar
          </Button>
          <Button variant="contained" color="secondary" startIcon={<AttachMoneyIcon />}
            onClick={abonar} disabled={aplicando || cuenta.estatus !== "ACTIVA"}>
            {aplicando ? "Aplicando..." : "Aplicar abono"}
          </Button>
        </Stack>

        {cuenta.estatus !== "ACTIVA" && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            No se puede abonar: la cuenta esta {cuenta.estatus}.
          </Alert>
        )}
      </Paper>
    </Stack>
  );
}
