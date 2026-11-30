"use client";

import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import TextField from "@mui/material/TextField";
import { useFormContext } from "react-hook-form";
import type { RegistroFormValues } from "@/lib/auth/registro-schemas";

export default function Paso2Contacto() {
  const { register, formState: { errors } } = useFormContext<RegistroFormValues>();
  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth type="email" label="Correo *" {...register("correo")}
            error={!!errors.correo} helperText={errors.correo?.message ?? "Solo cuentas @gmail.com"} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Telefono movil *" inputProps={{ maxLength: 10, inputMode: "numeric" }}
            {...register("telefonoMovil")}
            error={!!errors.telefonoMovil} helperText={errors.telefonoMovil?.message ?? "Solo numeros, exactamente 10 digitos"} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Telefono alterno" inputProps={{ maxLength: 10, inputMode: "numeric" }}
            {...register("telefonoAlterno")}
            error={!!errors.telefonoAlterno} helperText={errors.telefonoAlterno?.message ?? "Opcional. Solo numeros, 10 digitos"} />
        </Grid>
      </Grid>
    </Stack>
  );
}
