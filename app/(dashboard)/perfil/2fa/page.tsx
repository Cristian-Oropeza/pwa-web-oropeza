import TotpSetupFlow from "@/components/perfil/TotpSetupFlow";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import NextLink from "next/link";

interface PageProps {
  searchParams: Promise<{ forzado?: string }>;
}

/**
 * Pantalla de administracion de 2FA. Si llega con ?forzado=1 oculta los
 * breadcrumbs y muestra un banner pidiendo activarlo para continuar, porque
 * el dashboard lo bloquea mientras el usuario no tenga 2FA.
 */
export default async function TotpAdminPage({ searchParams }: PageProps) {
  const sp = await searchParams;
  const forzado = sp.forzado === "1";

  return (
    <Stack spacing={3}>
      {!forzado && (
        <Breadcrumbs>
          <Link component={NextLink} href="/dashboard" underline="hover">
            Dashboard
          </Link>
          <Link component={NextLink} href="/perfil" underline="hover">
            Perfil
          </Link>
          <Typography color="text.primary">2FA</Typography>
        </Breadcrumbs>
      )}

      {forzado && (
        <Alert severity="warning">
          <AlertTitle>Activa tu segundo factor para continuar</AlertTitle>
          Por seguridad, tu cuenta debe tener 2FA configurado antes de entrar al
          panel. Escanea el QR con una app autenticadora y captura el codigo que
          genera. Si prefieres salir ahora, cierra sesion desde el menu.
        </Alert>
      )}

      <Typography variant="h4" component="h1" fontWeight={700}>
        Autenticacion en dos pasos
      </Typography>

      <TotpSetupFlow />
    </Stack>
  );
}
