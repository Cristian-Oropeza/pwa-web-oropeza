"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import { apiPost } from "@/lib/api-client";
import { Totp2FASetupResponse, Totp2FAStatusResponse } from "@/lib/types";
import ScratchCodesPanel from "./ScratchCodesPanel";
import TotpActivateForm from "./TotpActivateForm";

/**
 * Orquesta los estados posibles del 2FA:
 *  - CHECKING: consultando /auth/2fa/status al montar
 *  - IDLE:     no esta activo (muestra "Configurar 2FA")
 *  - SETUP:    setup iniciado (QR + scratch + input de codigo)
 *  - ACTIVO:   ya esta activado (sin boton de desactivar: politica nueva)
 *
 * Si la URL trae ?forzado=1, al activar el 2FA redirige automatico al
 * dashboard porque el usuario venia del flujo post-login obligatorio.
 */
type State =
  | { kind: "checking" }
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "setup"; data: Totp2FASetupResponse }
  | { kind: "activo"; mensaje?: string }
  | { kind: "error"; mensaje: string };

export default function TotpSetupFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const forzado = searchParams.get("forzado") === "1";
  const [state, setState] = useState<State>({ kind: "checking" });

  useEffect(() => {
    let cancelado = false;
    (async () => {
      const res = await apiPost<Totp2FAStatusResponse>("/api/v1/auth/2fa/status");
      if (cancelado) return;
      if (!res.ok) {
        setState({ kind: "idle" });
        return;
      }
      setState(res.data?.activo ? { kind: "activo" } : { kind: "idle" });
    })();
    return () => { cancelado = true; };
  }, []);

  async function handleStartSetup() {
    setState({ kind: "loading" });
    const res = await apiPost<Totp2FASetupResponse>("/api/v1/auth/2fa/setup");
    if (!res.ok) {
      if (res.status === 409) {
        setState({ kind: "activo", mensaje: "El 2FA ya estaba activado en tu cuenta." });
        return;
      }
      setState({ kind: "error", mensaje: res.error?.mensaje ?? "No se pudo iniciar el setup de 2FA" });
      return;
    }
    setState({ kind: "setup", data: res.data! });
  }

  function handleActivated() {
    setState({
      kind: "activo",
      mensaje: "2FA activado correctamente. La proxima vez que inicies sesion te pedira el codigo.",
    });
    // Si venia del flujo forzado, saca al usuario del limbo y mandalo al dashboard.
    if (forzado) {
      router.replace("/dashboard");
      router.refresh();
    }
  }

  if (state.kind === "checking" || state.kind === "loading") {
    return (
      <Card>
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            <CircularProgress size={24} />
            <Typography>
              {state.kind === "checking"
                ? "Consultando estado del 2FA..."
                : "Generando QR y codigos de respaldo..."}
            </Typography>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  if (state.kind === "idle" || state.kind === "error") {
    return (
      <Card>
        <CardContent>
          <Stack spacing={3}>
            {state.kind === "error" && <Alert severity="error">{state.mensaje}</Alert>}
            <Stack direction="row" spacing={2} alignItems="center">
              <LockOpenIcon color="warning" />
              <Typography variant="h6">2FA desactivado</Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary">
              Activa el 2FA para que al iniciar sesion ademas de tu contrasenia
              se te pida un codigo de 6 digitos. Necesitaras una app autenticadora
              como Google Authenticator, Microsoft Authenticator o Authy.
            </Typography>
            <div>
              <Button variant="contained" size="large" onClick={handleStartSetup}>
                Configurar 2FA
              </Button>
            </div>
          </Stack>
        </CardContent>
      </Card>
    );
  }

  if (state.kind === "setup") {
    return (
      <Stack spacing={3}>
        <Card>
          <CardContent>
            <Stack spacing={3}>
              <Typography variant="h6" fontWeight={600}>
                Paso 1 - Escanea este codigo QR
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Abre tu app autenticadora y escanea el codigo. Se agregara una
                entrada con el nombre <b>{state.data.issuer}</b>.
              </Typography>
              <div style={{ textAlign: "center" }}>
                <img
                  src={state.data.qrImageDataUri}
                  alt="QR de configuracion 2FA"
                  style={{
                    width: 280, height: 280,
                    border: "1px solid #e0e0e0", borderRadius: 8,
                    padding: 12, background: "#fff",
                  }}
                />
              </div>
            </Stack>
          </CardContent>
        </Card>

        <ScratchCodesPanel codes={state.data.scratchCodes} correo={state.data.label} />

        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={600}>
                Paso 2 - Confirma con un codigo
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ingresa el codigo de 6 digitos que te muestra la app para
                terminar la activacion.
              </Typography>
              <TotpActivateForm onActivated={handleActivated} />
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    );
  }

  // state.kind === "activo"
  // Sin boton de desactivar: politica nueva (2FA obligatorio).
  return (
    <Card>
      <CardContent>
        <Stack spacing={3}>
          {state.mensaje && <Alert severity="success">{state.mensaje}</Alert>}
          <Stack direction="row" spacing={2} alignItems="center">
            <LockIcon color="success" />
            <Typography variant="h6">2FA activado</Typography>
          </Stack>
          <Typography variant="body2" color="text.secondary">
            Tu cuenta esta protegida. En cada login tendras que ingresar el
            codigo de 6 digitos que genera tu app autenticadora. La desactivacion
            no esta disponible mientras la politica de seguridad la exija.
          </Typography>
          <div>
            <Button variant="contained" onClick={() => router.push("/dashboard")}>
              Ir al panel
            </Button>
          </div>
        </Stack>
      </CardContent>
    </Card>
  );
}
