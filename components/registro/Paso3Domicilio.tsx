"use client";

import { useState, useEffect, useRef } from "react";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Alert from "@mui/material/Alert";
import InputAdornment from "@mui/material/InputAdornment";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { useFormContext } from "react-hook-form";
import type { RegistroFormValues } from "@/lib/auth/registro-schemas";
import { PAIS_CP_LARGO, type PaisDomicilio } from "@/lib/catalogos";
import { consultarCP, type Asentamiento, type PostaliError } from "@/lib/postali";

/**
 * Paso 3: domicilio con auto-fill via Postali.
 *
 * Flujo UX:
 *   1. El CP es lo PRIMERO que el usuario escribe.
 *   2. Al alcanzar los 5 digitos, consulta Postali y auto-rellena pais,
 *      estado, municipio y catalogo de colonias.
 *   3. El resto de campos (calle, no. exterior, no. interior) se llenan al final.
 *
 * El pais esta fijo en "MEXICO" porque el scope del proyecto es solo Mexico
 * (tanto CURP/RFC como Postali operan contra datos mexicanos). Si en el futuro
 * se expande a mas paises, se reactiva el dropdown de pais aqui.
 */
export default function Paso3Domicilio() {
  const { register, watch, setValue, formState: { errors } } = useFormContext<RegistroFormValues>();
  const pais: PaisDomicilio = "MEXICO";
  const cp = watch("codigoPostal") ?? "";
  const coloniaSeleccionada = watch("colonia") ?? "";

  const [cargando, setCargando] = useState(false);
  const [errorPostali, setErrorPostali] = useState<string | null>(null);
  const [colonias, setColonias] = useState<Asentamiento[]>([]);
  const ultimaBusqueda = useRef<string>("");

  // Asegurar que el valor de pais en el form sea siempre "MEXICO".
  useEffect(() => {
    setValue("pais", "MEXICO", { shouldValidate: false });
  }, [setValue]);

  // Cuando el CP alcanza el largo exacto, dispara Postali.
  useEffect(() => {
    const largo = PAIS_CP_LARGO[pais];
    const soloDigitos = /^\d+$/.test(cp);
    if (cp.length !== largo || !soloDigitos) {
      setErrorPostali(null);
      return;
    }
    const key = `${pais}:${cp}`;
    if (ultimaBusqueda.current === key) return;
    ultimaBusqueda.current = key;

    let cancelado = false;
    (async () => {
      setCargando(true);
      setErrorPostali(null);
      try {
        const data = await consultarCP(pais, cp);
        if (cancelado) return;
        setValue("estado", data.estado, { shouldValidate: true });
        setValue("municipio", data.municipio, { shouldValidate: true });
        setColonias(data.asentamientos ?? []);
        const primera = (data.asentamientos ?? [])[0];
        if ((data.asentamientos ?? []).length === 1 && primera) {
          setValue("colonia", primera.nombre, { shouldValidate: true });
        } else {
          setValue("colonia", "", { shouldValidate: false });
        }
      } catch (e) {
        if (cancelado) return;
        const err = e as PostaliError;
        setErrorPostali(err.mensaje || "No pudimos consultar el codigo postal. Verifica que sea valido.");
        setColonias([]);
        setValue("estado", "", { shouldValidate: false });
        setValue("municipio", "", { shouldValidate: false });
        setValue("colonia", "", { shouldValidate: false });
      } finally {
        if (!cancelado) setCargando(false);
      }
    })();
    return () => { cancelado = true; };
  }, [cp, pais, setValue]);

  const hayDatosPostali = Boolean(watch("estado"));

  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        Escribe tu codigo postal y completamos estado, municipio y colonia automaticamente.
      </Typography>

      <Grid container spacing={2}>
        {/* 1) Codigo postal primero y prominente */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth autoFocus
            label={`Codigo postal * (${PAIS_CP_LARGO[pais]} digitos)`}
            placeholder="06700"
            inputProps={{ maxLength: PAIS_CP_LARGO[pais], inputMode: "numeric" }}
            {...register("codigoPostal")}
            error={!!errors.codigoPostal}
            helperText={errors.codigoPostal?.message ?? "Al escribirlo completo, llenamos el resto"}
            InputLabelProps={{ shrink: true }}
            InputProps={{
              endAdornment: cargando ? (
                <InputAdornment position="end"><CircularProgress size={18} /></InputAdornment>
              ) : undefined,
            }} />
        </Grid>

        {/* 2) Pais fijo "Mexico" como read-only visible */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Pais" value="Mexico"
            InputProps={{ readOnly: true }}
            InputLabelProps={{ shrink: true }}
            helperText="Por ahora solo operamos en Mexico" />
        </Grid>

        {errorPostali && (
          <Grid size={{ xs: 12 }}>
            <Alert severity="warning">{errorPostali}</Alert>
          </Grid>
        )}

        {/* 3) Campos derivados de Postali (se llenan automaticos) */}
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Estado *" value={watch("estado") ?? ""}
            InputProps={{ readOnly: true }}
            InputLabelProps={{ shrink: true }}
            error={!!errors.estado}
            helperText={errors.estado?.message ?? (hayDatosPostali ? "" : "Se llena con el codigo postal")} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Municipio *" value={watch("municipio") ?? ""}
            InputProps={{ readOnly: true }}
            InputLabelProps={{ shrink: true }}
            error={!!errors.municipio}
            helperText={errors.municipio?.message ?? (hayDatosPostali ? "" : "Se llena con el codigo postal")} />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <TextField fullWidth select label="Colonia *" value={coloniaSeleccionada}
            onChange={(e) => setValue("colonia", e.target.value, { shouldValidate: true })}
            disabled={colonias.length === 0}
            InputLabelProps={{ shrink: true }}
            error={!!errors.colonia}
            helperText={errors.colonia?.message ?? (colonias.length === 0 ? "Se llena con el codigo postal" : "Elige tu colonia")}>
            {colonias.map((c) => (
              <MenuItem key={c.asenta_slug} value={c.nombre}>
                {c.nombre}{c.tipo ? ` (${c.tipo})` : ""}
              </MenuItem>
            ))}
          </TextField>
        </Grid>

        {/* 4) Resto del domicilio */}
        <Grid size={{ xs: 12, sm: 7 }}>
          <TextField fullWidth label="Calle *" {...register("calle")}
            error={!!errors.calle}
            helperText={errors.calle?.message ?? "Letras, numeros, espacios y . , # -"} />
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <TextField fullWidth label="No. exterior *" {...register("numeroExterior")}
            error={!!errors.numeroExterior}
            helperText={errors.numeroExterior?.message ?? "Solo numeros, opcional letra al final"} />
        </Grid>
        <Grid size={{ xs: 6, sm: 2 }}>
          <TextField fullWidth label="No. interior" {...register("numeroInterior")}
            error={!!errors.numeroInterior} helperText={errors.numeroInterior?.message} />
        </Grid>
      </Grid>
    </Stack>
  );
}
