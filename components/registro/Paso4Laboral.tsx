"use client";

import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import { useFormContext } from "react-hook-form";
import type { RegistroFormValues } from "@/lib/auth/registro-schemas";
import { OCUPACION_OPCIONES, RANGO_INGRESO_OPCIONES } from "@/lib/catalogos";

export default function Paso4Laboral() {
  const { register, watch, setValue, formState: { errors } } = useFormContext<RegistroFormValues>();
  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth select label="Ocupacion *" value={watch("ocupacion") ?? ""}
            onChange={(e) => setValue("ocupacion", e.target.value as RegistroFormValues["ocupacion"], { shouldValidate: true })}
            error={!!errors.ocupacion} helperText={errors.ocupacion?.message}>
            {OCUPACION_OPCIONES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Empresa o institucion *" {...register("empresa")}
            error={!!errors.empresa}
            helperText={errors.empresa?.message ?? "Nombre de tu empresa, escuela o 'Hogar' si aplica"} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth select label="Rango de ingreso mensual *" value={watch("rangoIngreso") ?? ""}
            onChange={(e) => setValue("rangoIngreso", e.target.value as RegistroFormValues["rangoIngreso"], { shouldValidate: true })}
            error={!!errors.rangoIngreso} helperText={errors.rangoIngreso?.message ?? "Tabulador por rangos; no necesitamos el monto exacto"}>
            {RANGO_INGRESO_OPCIONES.map((o) => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
          </TextField>
        </Grid>
      </Grid>
    </Stack>
  );
}
