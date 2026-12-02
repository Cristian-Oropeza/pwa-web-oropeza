"use client";

import { useEffect, useState } from "react";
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
import { apiPost } from "@/lib/api-client";
import { readUserInfoCookie } from "@/lib/cookies-client";
import {
  OCUPACION_OPCIONES, RANGO_INGRESO_OPCIONES,
  type Ocupacion, type RangoIngreso,
} from "@/lib/catalogos";
import type { ClienteFullResponse } from "@/lib/types";

/**
 * Perfil del cliente: muestra TODOS los datos (nombre, CURP, domicilio, etc)
 * como readonly para consulta, y solo son editables el telefono y la seccion
 * laboral. El backend aplica la misma whitelist, asi que aunque el UI mostrara
 * mas inputs no se pueden cambiar.
 */
export default function MisDatosForm() {
  const [cliente, setCliente] = useState<ClienteFullResponse | null>(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  // Editables
  const [telefonoMovil, setTelefonoMovil] = useState("");
  const [telefonoAlterno, setTelefonoAlterno] = useState("");
  const [ocupacion, setOcupacion] = useState<Ocupacion | "">("");
  const [empresa, setEmpresa] = useState("");
  const [rangoIngreso, setRangoIngreso] = useState<RangoIngreso | "">("");

  async function cargar() {
    setCargando(true); setError(null);
    const info = readUserInfoCookie();
    if (!info) {
      setError("No pudimos identificar tu sesion. Vuelve a iniciar sesion.");
      setCargando(false);
      return;
    }
    const res = await apiPost<ClienteFullResponse>(
      "/api/v1/clientes/detalle", { id: info.clienteId }
    );
    if (!res.ok || !res.data) {
      setError(res.error?.mensaje ?? "No pudimos cargar tus datos");
      setCargando(false);
      return;
    }
    const d = res.data;
    setCliente(d);
    setTelefonoMovil(d.telefonoMovil ?? "");
    setTelefonoAlterno(d.telefonoAlterno ?? "");
    setOcupacion((d.ocupacion ?? "") as Ocupacion | "");
    setEmpresa(d.empresa ?? "");
    setRangoIngreso((d.rangoIngreso ?? "") as RangoIngreso | "");
    setCargando(false);
  }

  useEffect(() => { cargar(); }, []);

  async function guardar() {
    if (!cliente) return;
    if (!/^\d{10}$/.test(telefonoMovil.trim())) {
      setError("El telefono movil debe tener exactamente 10 digitos");
      return;
    }
    if (telefonoAlterno.trim() && !/^\d{10}$/.test(telefonoAlterno.trim())) {
      setError("El telefono alterno debe tener 10 digitos o quedar vacio");
      return;
    }
    setGuardando(true); setError(null); setExito(null);
    const res = await apiPost("/api/v1/clientes/actualizar", {
      id: cliente.id,
      telefonoMovil: telefonoMovil.trim(),
      telefonoAlterno: telefonoAlterno.trim() || null,
      ocupacion: ocupacion || undefined,
      empresa: empresa.trim() || null,
      rangoIngreso: rangoIngreso || undefined,
    });
    setGuardando(false);
    if (!res.ok) {
      setError(res.error?.mensaje ?? "No pudimos guardar los cambios");
      return;
    }
    setExito("Cambios guardados");
    await cargar();
  }

  if (cargando) {
    return (
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Stack alignItems="center"><CircularProgress size={28} /></Stack>
      </Paper>
    );
  }
  if (!cliente) {
    return <Alert severity="error">{error ?? "No encontrado"}</Alert>;
  }

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {exito && <Alert severity="success" sx={{ mb: 2 }}>{exito}</Alert>}

      <Typography variant="h6" fontWeight={700} gutterBottom>Datos personales</Typography>
      <Typography variant="caption" color="text.secondary">
        Solo visibles. Si necesitas cambiar alguno, contacta a soporte.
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
          <TextField fullWidth label="CURP" value={cliente.curp ?? ""} InputProps={{ readOnly: true }} />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <TextField fullWidth label="RFC" value={cliente.rfc ?? ""} InputProps={{ readOnly: true }} />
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
            helperText="Opcional" />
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
      {cliente.domicilio ? (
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
      ) : (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Sin domicilio registrado.
        </Typography>
      )}

      <Stack direction="row" spacing={1} justifyContent="flex-end" sx={{ mt: 3 }}>
        <Button variant="contained" onClick={guardar} disabled={guardando}>
          {guardando ? "Guardando..." : "Guardar cambios"}
        </Button>
      </Stack>
    </Paper>
  );
}
