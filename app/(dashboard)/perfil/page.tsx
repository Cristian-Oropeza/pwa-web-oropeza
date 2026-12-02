import Link from "next/link";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActions from "@mui/material/CardActions";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import SecurityIcon from "@mui/icons-material/Security";
import PageHeader from "@/components/common/PageHeader";
import MisDatosForm from "@/components/perfil/MisDatosForm";

/**
 * Perfil del cliente: primero los datos personales editables (telefono y
 * seccion laboral), luego la administracion del 2FA. La idea es que el usuario
 * entre a actualizar su contacto rapido y solo si de verdad quiere, baje al
 * 2FA (que ya esta configurado para el momento en que llega aqui).
 */
export default function PerfilPage() {
  return (
    <Stack spacing={3}>
      <PageHeader
        title="Mi perfil"
        subtitle="Revisa y actualiza tu informacion"
        crumbs={[{ label: "Inicio", href: "/dashboard" }, { label: "Perfil" }]}
        backHref="/dashboard"
      />

      <MisDatosForm />

      <Card variant="outlined">
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            <SecurityIcon color="primary" fontSize="large" />
            <div>
              <Typography variant="h6" fontWeight={600}>
                Autenticacion en dos pasos (2FA)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Revisa el estado de tu segundo factor, consulta codigos de
                respaldo o re-escanea el QR si cambiaste de dispositivo.
              </Typography>
            </div>
          </Stack>
        </CardContent>
        <CardActions>
          <Button component={Link} href="/perfil/2fa">Abrir 2FA</Button>
        </CardActions>
      </Card>
    </Stack>
  );
}
