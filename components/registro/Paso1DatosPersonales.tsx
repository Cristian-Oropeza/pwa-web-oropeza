"use client";

import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import { useFormContext } from "react-hook-form";
import type { RegistroFormValues } from "@/lib/auth/registro-schemas";
import {
  SEXO_OPCIONES, ESTADO_CIVIL_OPCIONES, NACIONALIDAD_OPCIONES
} from "@/lib/catalogos";
import { ESTADOS_MX } from "@/lib/estados-mx";
import { generarCurp, generarRfc, recalcularCurpVerificador } from "@/lib/curp-rfc";

/**
 * Paso 1: datos personales. Incluye dropdown de estado de nacimiento (solo
 * frontend, para generar la CURP) y dos botones "Generar" que calculan
 * CURP y RFC a partir de los datos ya capturados. El usuario puede editar
 * el resultado a mano; si edita el char 17 de la CURP, el blur recalcula
 * el digito verificador (char 18).
 */
export default function Paso1DatosPersonales() {
  // Maximo = hoy - 18 anios. El input date no deja escoger una fecha posterior.
  const hoy = new Date();
  const maxFechaNac = new Date(hoy.getFullYear() - 18, hoy.getMonth(), hoy.getDate())
    .toISOString().slice(0, 10);

  const { register, watch, setValue, trigger, formState: { errors } } = useFormContext<RegistroFormValues>();

  const nombre = watch("nombre") ?? "";
  const segundoNombre = watch("segundoNombre") ?? "";
  const apellidoPaterno = watch("apellidoPaterno") ?? "";
  const apellidoMaterno = watch("apellidoMaterno") ?? "";
  const fechaNacimiento = watch("fechaNacimiento") ?? "";
  const sexo = watch("sexo");
  const estadoNac = watch("estadoNacimiento") ?? "";

  const datosBaseListos = Boolean(
    nombre.trim() && apellidoPaterno.trim() && apellidoMaterno.trim() && fechaNacimiento && sexo
  );
  const puedeGenerarCurp = datosBaseListos && Boolean(estadoNac);
  const puedeGenerarRfc = datosBaseListos;

  const nombresCompletos = segundoNombre.trim()
    ? `${nombre.trim()} ${segundoNombre.trim()}`
    : nombre.trim();

  function handleGenerarCurp() {
    if (!puedeGenerarCurp) return;
    const curp = generarCurp({
      nombres: nombresCompletos,
      apellidoPaterno,
      apellidoMaterno,
      fechaNacimientoISO: fechaNacimiento,
      sexo: sexo as "MASCULINO" | "FEMENINO" | "OTRO",
      estadoClave: estadoNac,
    });
    setValue("curp", curp, { shouldValidate: true });
    trigger("curp");
  }

  function handleGenerarRfc() {
    if (!puedeGenerarRfc) return;
    const rfc = generarRfc({
      nombres: nombresCompletos,
      apellidoPaterno,
      apellidoMaterno,
      fechaNacimientoISO: fechaNacimiento,
      sexo: sexo as "MASCULINO" | "FEMENINO" | "OTRO",
    });
    setValue("rfc", rfc, { shouldValidate: true });
    trigger("rfc");
  }

  /** Al perder foco del CURP, si tiene 18 chars recalcula el verificador por si editaron el 17. */
  function handleCurpBlur() {
    const actual = (watch("curp") ?? "").toUpperCase().trim();
    if (actual.length === 18) {
      const corregida = recalcularCurpVerificador(actual);
      if (corregida !== actual) {
        setValue("curp", corregida, { shouldValidate: true });
      }
    }
  }

  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Nombre(s) *" {...register("nombre")}
            error={!!errors.nombre} helperText={errors.nombre?.message} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Segundo nombre" {...register("segundoNombre")}
            error={!!errors.segundoNombre} helperText={errors.segundoNombre?.message} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Apellido paterno *" {...register("apellidoPaterno")}
            error={!!errors.apellidoPaterno} helperText={errors.apellidoPaterno?.message} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Apellido materno *" {...register("apellidoMaterno")}
            error={!!errors.apellidoMaterno} helperText={errors.apellidoMaterno?.message} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth type="date" label="Fecha de nacimiento *"
            InputLabelProps={{ shrink: true }}
            inputProps={{ max: maxFechaNac }}
            {...register("fechaNacimiento")}
            error={!!errors.fechaNacimiento}
            helperText={errors.fechaNacimiento?.message ?? "Debes ser mayor de edad"} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth select label="Sexo *" value={watch("sexo") ?? ""}
            onChange={(e) => setValue("sexo", e.target.value as RegistroFormValues["sexo"], { shouldValidate: true })}
            error={!!errors.sexo} helperText={errors.sexo?.message}>
            {SEXO_OPCIONES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
          </TextField>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth select label="Estado de nacimiento"
            value={estadoNac}
            onChange={(e) => setValue("estadoNacimiento", e.target.value, { shouldValidate: true })}
            error={!!errors.estadoNacimiento}
            helperText={errors.estadoNacimiento?.message ?? "Solo necesario si quieres que generemos tu CURP"}>
            <MenuItem value="">(No especificar)</MenuItem>
            {ESTADOS_MX.map((e) => (
              <MenuItem key={e.clave} value={e.clave}>{e.clave} - {e.nombre}</MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          {/* columna reservada para alinear con el dropdown de estado */}
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="CURP *"
            InputLabelProps={{ shrink: true }}
            placeholder="AAAA000000HAAAAA00"
            inputProps={{ style: { textTransform: "uppercase" }, maxLength: 18 }}
            {...register("curp", { onBlur: handleCurpBlur })}
            error={!!errors.curp}
            helperText={errors.curp?.message ?? "18 caracteres. Si no la sabes usa Generar."} />
          <Tooltip title={puedeGenerarCurp
            ? "Calcular CURP a partir de tus datos"
            : "Llena nombre, apellidos, fecha, sexo y estado de nacimiento"}>
            <span>
              <Button size="small" startIcon={<AutoFixHighIcon />} disabled={!puedeGenerarCurp}
                onClick={handleGenerarCurp} sx={{ mt: 0.5 }}>
                Generar CURP
              </Button>
            </span>
          </Tooltip>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="RFC *"
            InputLabelProps={{ shrink: true }}
            placeholder="AAAA000000AA0"
            inputProps={{ style: { textTransform: "uppercase" }, maxLength: 13 }}
            {...register("rfc")}
            error={!!errors.rfc}
            helperText={errors.rfc?.message ?? "12 o 13 caracteres. Si no lo sabes usa Generar."} />
          <Tooltip title={puedeGenerarRfc
            ? "Calcular RFC a partir de tus datos"
            : "Llena nombre, apellidos, fecha y sexo"}>
            <span>
              <Button size="small" startIcon={<AutoFixHighIcon />} disabled={!puedeGenerarRfc}
                onClick={handleGenerarRfc} sx={{ mt: 0.5 }}>
                Generar RFC
              </Button>
            </span>
          </Tooltip>
        </Grid>

        <Grid size={{ xs: 12 }}>
          <Typography variant="caption" color="text.secondary">
            Los valores generados son una propuesta: si tu CURP o RFC oficial
            difieren (homonimia o homoclave especial del SAT), editalos a mano.
          </Typography>
        </Grid>

        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth select label="Nacionalidad *" value={watch("nacionalidad") ?? ""}
            onChange={(e) => setValue("nacionalidad", e.target.value as RegistroFormValues["nacionalidad"], { shouldValidate: true })}
            error={!!errors.nacionalidad} helperText={errors.nacionalidad?.message}>
            {NACIONALIDAD_OPCIONES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth select label="Estado civil *" value={watch("estadoCivil") ?? ""}
            onChange={(e) => setValue("estadoCivil", e.target.value as RegistroFormValues["estadoCivil"], { shouldValidate: true })}
            error={!!errors.estadoCivil} helperText={errors.estadoCivil?.message}>
            {ESTADO_CIVIL_OPCIONES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
          </TextField>
        </Grid>
      </Grid>
    </Stack>
  );
}
