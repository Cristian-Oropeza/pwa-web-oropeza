"use client";

import { useState } from "react";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import Typography from "@mui/material/Typography";
import { useFormContext } from "react-hook-form";
import type { RegistroFormValues } from "@/lib/auth/registro-schemas";

export default function Paso5Credenciales() {
  const { register, formState: { errors } } = useFormContext<RegistroFormValues>();
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <Stack spacing={2}>
      <Typography variant="body2" color="text.secondary">
        La contrasenia debe tener minimo 8 caracteres, incluyendo mayuscula,
        minuscula, numero y un simbolo.
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Contrasenia *" type={showPwd ? "text" : "password"}
            {...register("password")}
            error={!!errors.password} helperText={errors.password?.message}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPwd((v) => !v)} edge="end" size="small" tabIndex={-1}>
                    {showPwd ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth label="Confirmar contrasenia *" type={showConfirm ? "text" : "password"}
            {...register("passwordConfirmar")}
            error={!!errors.passwordConfirmar} helperText={errors.passwordConfirmar?.message}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowConfirm((v) => !v)} edge="end" size="small" tabIndex={-1}>
                    {showConfirm ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }} />
        </Grid>
      </Grid>
    </Stack>
  );
}
