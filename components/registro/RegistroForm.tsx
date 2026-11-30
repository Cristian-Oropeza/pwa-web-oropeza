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
 * Orquestador del registro publico. Usa un unico react-hook-form con
 * validacion progresiva por paso. En el ultimo paso envia el request al
 * backend via /api/proxy/api/v1/clientes/registrar.
 */
export default function RegistroForm() {
  const router = useRouter();
  const [paso, setPaso] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [cuentaCreada, setCuentaCreada] = useState<ClienteAltaResponse | null>(null);

  const methods = useForm<RegistroFormValues>({
    resolver: zodResolver(registroSchema),
    mode: "onChange",
    defaultValues: {
      segundoNombre: "",
      telefonoAlterno: "",
      numeroInterior: "",
      pais: "MEXICO",
      nacionalidad: "MEXICANA",
      estadoNacimiento: "",
    } as Partial<RegistroFormValues> as RegistroFormValues,
  });

  async function siguiente() {
    setServerError(null);
    const campos = CAMPOS_POR_PASO[paso];
    const ok = await methods.trigger(campos as any, { shouldFocus: true });
    if (ok) setPaso((p) => p + 1);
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
      empresa: values.empresa.trim(),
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
    // Redirect a login con correo pre-llenado despues de 2s
    setTimeout(() => {
      router.push(`/login?correo=${encodeURIComponent(body.correo)}`);
    }, 2000);
  }

  if (cuentaCreada) {
    return (
      <Alert severity="success" sx={{ fontSize: "1rem" }}>
        <strong>Tu cuenta #{cuentaCreada.cuenta.numeroCuenta}</strong> fue
        creada. Te mandaremos al inicio de sesion...
      </Alert>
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

        <Stack direction="row" spacing={2} justifyContent="space-between">
          <Button variant="text" onClick={atras} disabled={paso === 0 || methods.formState.isSubmitting}>
            Atras
          </Button>
          {!esUltimo && (
            <Button variant="contained" onClick={siguiente}>Siguiente</Button>
          )}
          {esUltimo && (
            <Button variant="contained" type="submit" disabled={methods.formState.isSubmitting}>
              {methods.formState.isSubmitting ? "Registrando..." : "Crear mi cuenta"}
            </Button>
          )}
        </Stack>
      </Stack>
    </FormProvider>
  );
}
