"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Stack from "@mui/material/Stack";
import Button from "@mui/material/Button";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import Typography from "@mui/material/Typography";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { apiPost } from "@/lib/api-client";
import type { ClienteAltaRequest, ClienteAltaResponse } from "@/lib/types";
import {
  registroSchema, CAMPOS_POR_PASO, type RegistroFormValues,
} from "@/lib/auth/registro-schemas";
import Paso1DatosPersonales from "./Paso1DatosPersonales";
import Paso2Contacto from "./Paso2Contacto";
import Paso3Domicilio from "./Paso3Domicilio";
import Paso4Laboral from "./Paso4Laboral";
import Paso5Credenciales from "./Paso5Credenciales";

const PASOS = [
  "Datos personales",
  "Contacto",
  "Domicilio",
  "Laboral",
  "Credenciales",
];

/**
 * Orquestador del registro publico. Un unico react-hook-form con validacion
 * en tiempo real (mode onChange). En el paso 2 valida contra el backend que
 * el correo no este ya tomado antes de avanzar. Al final muestra una pantalla
 * de exito que el usuario cierra manualmente.
 */
export default function RegistroForm() {
  const router = useRouter();
  const [paso, setPaso] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [verificandoCorreo, setVerificandoCorreo] = useState(false);
  const [cuentaCreada, setCuentaCreada] = useState<ClienteAltaResponse | null>(null);
  const [confirmarCancelar, setConfirmarCancelar] = useState(false);

  const methods = useForm<RegistroFormValues>({
    resolver: zodResolver(registroSchema),
    mode: "onChange", // validacion tiempo real en todos los campos
    defaultValues: {
      segundoNombre: "",
      telefonoAlterno: "",
      numeroInterior: "",
      empresa: "",
      pais: "MEXICO",
      nacionalidad: "MEXICANA",
      estadoNacimiento: "",
    } as Partial<RegistroFormValues> as RegistroFormValues,
  });

  /** Verifica contra el backend si el correo ya existe. */
  async function correoYaExiste(correo: string): Promise<boolean> {
    setVerificandoCorreo(true);
    try {
      const res = await apiPost<{ existe: boolean }>(
        "/api/v1/clientes/existe-correo", { correo }
      );
      return Boolean(res.ok && res.data?.existe);
    } finally {
      setVerificandoCorreo(false);
    }
  }

  async function siguiente() {
    setServerError(null);
    const campos = CAMPOS_POR_PASO[paso];
    const ok = await methods.trigger(campos as any, { shouldFocus: true });
    if (!ok) return;

    // En el paso de contacto (indice 1), validar unicidad del correo antes de avanzar.
    if (paso === 1) {
      const correo = (methods.getValues("correo") ?? "").toLowerCase().trim();
      const existe = await correoYaExiste(correo);
      if (existe) {
        methods.setError("correo", {
          type: "manual",
          message: "Este correo ya esta registrado. Usa otro o inicia sesion.",
        });
        return;
      }
    }

    setPaso((p) => p + 1);
  }

  function atras() {
    setServerError(null);
    setPaso((p) => Math.max(0, p - 1));
  }

  async function onSubmit(values: RegistroFormValues) {
    setServerError(null);
    const body: ClienteAltaRequest = {
      nombre: values.nombre.trim(),
      segundoNombre: values.segundoNombre?.trim() || null,
      apellidoPaterno: values.apellidoPaterno.trim(),
      apellidoMaterno: values.apellidoMaterno.trim(),
      fechaNacimiento: values.fechaNacimiento,
      curp: values.curp.toUpperCase().trim(),
      rfc: values.rfc.toUpperCase().trim(),
      sexo: values.sexo,
      nacionalidad: values.nacionalidad,
      estadoCivil: values.estadoCivil,
      correo: values.correo.toLowerCase().trim(),
      telefonoMovil: values.telefonoMovil,
      telefonoAlterno: values.telefonoAlterno?.trim() || null,
      ocupacion: values.ocupacion,
      empresa: values.empresa?.trim() || "",
      rangoIngreso: values.rangoIngreso,
      password: values.password,
      domicilio: {
        calle: values.calle.trim(),
        numeroExterior: values.numeroExterior.trim(),
        numeroInterior: values.numeroInterior?.trim() || null,
        colonia: values.colonia.trim(),
        municipio: values.municipio.trim(),
        estado: values.estado.trim(),
        codigoPostal: values.codigoPostal.trim(),
        pais: values.pais,
      },
    };
    const res = await apiPost<ClienteAltaResponse>("/api/v1/clientes/registrar", body);
    if (!res.ok || !res.data) {
      setServerError(res.error?.mensaje ?? "No pudimos completar el registro");
      return;
    }
    setCuentaCreada(res.data);
  }

  // ----- Pantalla de exito manual (usuario decide cuando ir al login) -----
  if (cuentaCreada) {
    const correoCreado = cuentaCreada.correo;
    return (
      <Stack spacing={3} alignItems="center" sx={{ textAlign: "center", py: 2 }}>
        <CheckCircleOutlineIcon color="success" sx={{ fontSize: 72 }} />
        <Typography variant="h5" fontWeight={700}>
          Tu cuenta esta lista
        </Typography>
        <Typography variant="body1">
          Numero de cuenta: <strong>{cuentaCreada.cuenta.numeroCuenta}</strong>
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Ya puedes iniciar sesion con <strong>{correoCreado}</strong>.
        </Typography>
        <Button variant="contained" size="large" onClick={() =>
          router.push(`/login?correo=${encodeURIComponent(correoCreado)}`)
        }>
          Ir a iniciar sesion
        </Button>
      </Stack>
    );
  }

  const esUltimo = paso === PASOS.length - 1;

  return (
    <FormProvider {...methods}>
      <Stack spacing={3} component="form" onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Stepper activeStep={paso} alternativeLabel>
          {PASOS.map((p) => (
            <Step key={p}><StepLabel>{p}</StepLabel></Step>
          ))}
        </Stepper>

        <Box sx={{ minHeight: 280 }}>
          {paso === 0 && <Paso1DatosPersonales />}
          {paso === 1 && <Paso2Contacto />}
          {paso === 2 && <Paso3Domicilio />}
          {paso === 3 && <Paso4Laboral />}
          {paso === 4 && <Paso5Credenciales />}
        </Box>

        {serverError && <Alert severity="error">{serverError}</Alert>}

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1} justifyContent="space-between">
          <Button color="inherit" onClick={() => setConfirmarCancelar(true)}
            disabled={methods.formState.isSubmitting}>
            Cancelar registro
          </Button>
          <Stack direction="row" spacing={1}>
            <Button variant="text" onClick={atras}
              disabled={paso === 0 || methods.formState.isSubmitting || verificandoCorreo}>
              Atras
            </Button>
            {!esUltimo && (
              <Button variant="contained" onClick={siguiente} disabled={verificandoCorreo}>
                {verificandoCorreo ? "Verificando..." : "Siguiente"}
              </Button>
            )}
            {esUltimo && (
              <Button variant="contained" type="submit" disabled={methods.formState.isSubmitting}>
                {methods.formState.isSubmitting ? "Registrando..." : "Crear mi cuenta"}
              </Button>
            )}
          </Stack>
        </Stack>

        {/* Dialogo de confirmacion al cancelar */}
        <Dialog open={confirmarCancelar} onClose={() => setConfirmarCancelar(false)}>
          <DialogTitle>Cancelar el registro?</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Si cancelas, perderas los datos que llevas capturados y regresaras
              a la pantalla de inicio de sesion.
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmarCancelar(false)}>Seguir llenando</Button>
            <Button color="error" variant="contained" onClick={() => router.push("/login")}>
              Si, cancelar
            </Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </FormProvider>
  );
}
