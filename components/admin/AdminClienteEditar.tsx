"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import PageHeader from "@/components/common/PageHeader";
import { apiPost } from "@/lib/api-client";
import type {
  ClienteFullResponse, ClienteUpdateRequest, PageResponse, ClienteConsultaRequest,
} from "@/lib/types";
import {
  OCUPACION_OPCIONES, RANGO_INGRESO_OPCIONES,
  type Ocupacion, type RangoIngreso,
} from "@/lib/catalogos";

/**
 * Edicion administrativa del cliente. Por politica solo son editables:
 *   - Telefono movil y alterno
 *   - Toda la seccion laboral (ocupacion, empresa, rango de ingreso)
 * El resto (nombre, apellidos, CURP, RFC, correo, domicilio) va como readonly:
 *   el admin los puede consultar pero no modificar.
 * Las cuentas se abonan desde /admin/cuentas/<numero>.
 */
export default function AdminClienteEditar({ id }: { id: number }) {
  const router = useRouter();
  const [cliente, setCliente] = useState<ClienteFullResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  // Solo guardamos state para los campos editables.
  const [telefonoMovil, setTelefonoMovil] = useState("");
  const [telefonoAlterno, setTelefonoAlterno] = useState("");
  const [ocupacion, setOcupacion] = useState<Ocupacion | "">("");
  const [empresa, setEmpresa] = useState("");
  const [rangoIngreso, setRangoIngreso] = useState<RangoIngreso | "">("");

  async function cargar() {
    setCargando(true); setError(null);
    // /clientes/detalle devuelve el cliente completo con domicilio y cuentas.
    const res = await apiPost<ClienteFullResponse>("/api/v1/clientes/detalle", { id });
    if (!res.ok || !res.data) {
      setError(res.error?.mensaje ?? "Cliente no encontrado");
      setCargando(false);
      return;
    }
    const full = res.data;
    setCliente(full);
    setTelefonoMovil(full.telefonoMovil ?? "");
    setTelefonoAlterno(full.telefonoAlterno ?? "");
    setOcupacion((full.ocupacion ?? "") as Ocupacion | "");
    setEmpresa(full.empresa ?? "");
    setRangoIngreso((full.rangoIngreso ?? "") as RangoIngreso | "");
    setCargando(false);
  }

  useEffect(() => { cargar(); }, [id]);

  async function guardar() {
    if (!cliente) return;
    // Validaciones de UI (defensa en profundidad; el backend tambien valida).
    if (!/^\d{10}$/.test(telefonoMovil.trim())) {
      setError("El telefono movil debe tener exactamente 10 digitos");
      return;
    }
    if (telefonoAlterno.trim() && !/^\d{10}$/.test(telefonoAlterno.trim())) {
      setError("El telefono alterno debe tener 10 digitos o quedar vacio");
      return;
    }
    setGuardando(true); setError(null); setExito(null);
    const req: ClienteUpdateRequest = {
      id: cliente.id,
      telefonoMovil: telefonoMovil.trim(),
      telefonoAlterno: telefonoAlterno.trim() || null,
      ocupacion: ocupacion || undefined,
      empresa: empresa.trim() || null,
      rangoIngreso: rangoIngreso || undefined,
    };
    const res = await apiPost("/api/v1/clientes/actualizar", req);
    setGuardando(false);
    if (!res.ok) {
      setError(res.error?.mensaje ?? "No pudimos guardar los cambios");
      return;
    }
    setExito("Cambios guardados correctamente");
    await cargar();
  }

  if (cargando) {
    return (
      <Stack alignItems="center" sx={{ py: 6 }}>
        <CircularProgress />
      </Stack>
    );
  }
  if (!cliente) {
    return (
      <Stack spacing={2}>
        <PageHeader title="Cliente" backHref="/admin/clientes" />
        <Alert severity="error">{error ?? "No encontrado"}</Alert>
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <PageHeader
        title={cliente.nombreCompleto}
        subtitle={`CURP ${cliente.curp} - RFC ${cliente.rfc}`}
        crumbs={[
          { label: "Inicio", href: "/dashboard" },
          { label: "Admin", href: "/admin/clientes" },
          { label: "Clientes", href: "/admin/clientes" },
          { label: `#${cliente.id}` },
        ]}
        backHref="/admin/clientes"
      />

      {error && <Alert severity="error">{error}</Alert>}
      {exito && <Alert severity="success">{exito}</Alert>}

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>Datos personales</Typography>
        <Typography variant="caption" color="text.secondary">
          Solo visibles. No editables desde el panel administrativo.
        </Typography>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Nombre(s)" value={cliente.nombre ?? ""} InputProps={{ readOnly: true }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Segundo nombre" value={cliente.segundoNombre ?? ""} InputProps={{ readOnly: true }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Apellido paterno" value={cliente.apellidoPaterno ?? ""} InputProps={{ readOnly: true }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Apellido materno" value={cliente.apellidoMaterno ?? ""} InputProps={{ readOnly: true }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField fullWidth label="CURP" value={cliente.curp} InputProps={{ readOnly: true }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField fullWidth label="RFC" value={cliente.rfc} InputProps={{ readOnly: true }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField fullWidth label="Fecha de nacimiento" value={cliente.fechaNacimiento ?? ""} InputProps={{ readOnly: true }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField fullWidth label="Sexo" value={cliente.sexo ?? ""} InputProps={{ readOnly: true }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField fullWidth label="Nacionalidad" value={cliente.nacionalidad ?? ""} InputProps={{ readOnly: true }} />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField fullWidth label="Estado civil" value={cliente.estadoCivil ?? ""} InputProps={{ readOnly: true }} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth label="Correo" value={cliente.correo ?? ""} InputProps={{ readOnly: true }} />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />
        <Typography variant="h6" fontWeight={700} gutterBottom>Contacto (editable)</Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Telefono movil *" value={telefonoMovil}
              onChange={(e) => setTelefonoMovil(e.target.value)}
              inputProps={{ maxLength: 10, inputMode: "numeric" }}
              helperText="10 digitos numericos" />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField fullWidth label="Telefono alterno" value={telefonoAlterno}
              onChange={(e) => setTelefonoAlterno(e.target.value)}
              inputProps={{ maxLength: 10, inputMode: "numeric" }}
              helperText="Opcional, 10 digitos" />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />
        <Typography variant="h6" fontWeight={700} gutterBottom>Laboral (editable)</Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField fullWidth select label="Ocupacion *" value={ocupacion}
              onChange={(e) => setOcupacion(e.target.value as Ocupacion)}>
              {OCUPACION_OPCIONES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField fullWidth label="Empresa o institucion" value={empresa}
              onChange={(e) => setEmpresa(e.target.value)}
              helperText="Opcional" />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField fullWidth select label="Rango de ingreso *" value={rangoIngreso}
              onChange={(e) => setRangoIngreso(e.target.value as RangoIngreso)}>
              {RANGO_INGRESO_OPCIONES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />
        <Typography variant="h6" fontWeight={700} gutterBottom>Domicilio</Typography>
        <Typography variant="caption" color="text.secondary">Solo visible.</Typography>
        {cliente.domicilio && (
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 8 }}>
              <TextField fullWidth label="Calle y numero"
                value={`${cliente.domicilio.calle} ${cliente.domicilio.numeroExterior}${cliente.domicilio.numeroInterior ? ` Int. ${cliente.domicilio.numeroInterior}` : ""}`}
                InputProps={{ readOnly: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth label="CP" value={cliente.domicilio.codigoPostal} InputProps={{ readOnly: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth label="Colonia" value={cliente.domicilio.colonia} InputProps={{ readOnly: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth label="Municipio" value={cliente.domicilio.municipio} InputProps={{ readOnly: true }} />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <TextField fullWidth label="Estado" value={cliente.domicilio.estado} InputProps={{ readOnly: true }} />
            </Grid>
          </Grid>
        )}

        <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 3 }}>
          <Button variant="text" onClick={() => router.push("/admin/clientes")}>Cancelar</Button>
          <Button variant="contained" onClick={guardar} disabled={guardando}>
            {guardando ? "Guardando..." : "Guardar cambios"}
          </Button>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>Cuentas del cliente</Typography>
        <Typography variant="caption" color="text.secondary">
          Como admin solo puedes <strong>abonar</strong> saldo. Las operaciones de
          debito ocurren solo por transacciones reales.
        </Typography>
        {cliente.cuentas.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Este cliente no tiene cuentas.
          </Typography>
        ) : (
          <Stack spacing={1} sx={{ mt: 1 }}>
            {cliente.cuentas.map((c) => (
              <Paper key={c.id} variant="outlined" sx={{ p: 1.5 }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <div style={{ flexGrow: 1 }}>
                    <Typography variant="body2" sx={{ fontFamily: "monospace" }}>
                      {c.numeroCuenta}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Saldo: ${typeof c.saldo === "number" ? c.saldo.toFixed(2) : c.saldo}
                    </Typography>
                  </div>
                  <Chip size="small" label={c.estatus}
                    color={c.estatus === "ACTIVA" ? "success" : "default"} />
                  <Button size="small" variant="contained" color="secondary"
                    startIcon={<AttachMoneyIcon />}
                    onClick={() => router.push(`/admin/cuentas/${c.numeroCuenta}`)}>
                    Abonar
                  </Button>
                </Stack>
              </Paper>
            ))}
          </Stack>
        )}
      </Paper>
    </Stack>
  );
}
