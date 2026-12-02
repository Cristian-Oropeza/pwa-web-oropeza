"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import HistoryIcon from "@mui/icons-material/History";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import PageHeader from "@/components/common/PageHeader";
import { apiPost } from "@/lib/api-client";
import { formatMoney } from "@/lib/format";
import type { CuentaResponse, PageResponse } from "@/lib/types";

/**
 * Pantalla de solo lectura con las cuentas del cliente autenticado. El backend
 * fuerza el filtro al propio clienteId cuando el rol es CLIENTE, asi que aqui
 * no mandamos clienteId: consultamos "mis cuentas" y listo.
 */
export default function MisCuentasLista() {
  const router = useRouter();
  const [cuentas, setCuentas] = useState<CuentaResponse[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function cargar() {
    setCargando(true); setError(null);
    const res = await apiPost<PageResponse<CuentaResponse>>("/api/v1/cuentas/consultar", {
      paginacion: { page: 0, size: 50, sort: "fechaApertura,desc" },
    });
    if (!res.ok || !res.data) {
      setError(res.error?.mensaje ?? "No pudimos cargar tus cuentas");
      setCuentas([]);
    } else {
      setCuentas(res.data.content);
    }
    setCargando(false);
  }

  useEffect(() => { cargar(); }, []);

  function saldoNum(c: CuentaResponse): number {
    return typeof c.saldo === "number" ? c.saldo : Number(c.saldo ?? 0);
  }

  function colorEstatus(e: string): "success" | "default" | "warning" | "error" {
    if (e === "ACTIVA") return "success";
    if (e === "BLOQUEADA") return "warning";
    if (e === "CANCELADA") return "error";
    return "default";
  }

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Mis cuentas"
        subtitle="Consulta los saldos y el estatus de cada una de tus cuentas."
        crumbs={[
          { label: "Inicio", href: "/dashboard" },
          { label: "Cuentas" },
        ]}
        backHref="/dashboard"
      />

      {error && <Alert severity="error">{error}</Alert>}

      {cargando ? (
        <Stack alignItems="center" sx={{ py: 6 }}><CircularProgress /></Stack>
      ) : cuentas.length === 0 ? (
        <Alert severity="info">
          Aun no tienes cuentas registradas. Si acabas de registrarte, contacta a
          soporte si no aparece tu cuenta automaticamente.
        </Alert>
      ) : (
        <Grid container spacing={2}>
          {cuentas.map((c) => {
            const saldo = saldoNum(c);
            const activa = c.estatus === "ACTIVA";
            return (
              <Grid key={c.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                <Paper variant="outlined" sx={{ p: 2.5, height: "100%",
                  display: "flex", flexDirection: "column", gap: 2 }}>
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <AccountBalanceIcon color="primary" sx={{ fontSize: 36 }} />
                    <Stack sx={{ flexGrow: 1 }}>
                      <Typography variant="overline" color="text.secondary">
                        Cuenta
                      </Typography>
                      <Typography variant="body2" sx={{ fontFamily: "monospace", wordBreak: "break-all" }}>
                        {c.numeroCuenta}
                      </Typography>
                    </Stack>
                    <Chip size="small" label={c.estatus} color={colorEstatus(c.estatus)} />
                  </Stack>

                  <Stack sx={{ flexGrow: 1 }}>
                    <Typography variant="overline" color="text.secondary">Saldo disponible</Typography>
                    <Typography variant="h4" fontWeight={700} color="primary.main">
                      {formatMoney(saldo, "MXN")}
                    </Typography>
                    {c.fechaApertura && (
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                        Abierta: {new Date(c.fechaApertura).toLocaleDateString("es-MX",
                          { year: "numeric", month: "short", day: "2-digit" })}
                      </Typography>
                    )}
                  </Stack>

                  <Stack direction="row" spacing={1}>
                    <Button size="small" startIcon={<ShoppingCartIcon />}
                      onClick={() => router.push("/dashboard/catalogo")} disabled={!activa}>
                      Comprar
                    </Button>
                    <Button size="small" startIcon={<HistoryIcon />}
                      onClick={() => router.push("/dashboard/historial")}>
                      Historial
                    </Button>
                  </Stack>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Stack>
  );
}
