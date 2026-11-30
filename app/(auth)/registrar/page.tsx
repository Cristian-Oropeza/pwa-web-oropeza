import RegistroForm from "@/components/registro/RegistroForm";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export const metadata = { title: "Crear cuenta | GestoPago" };

export default function RegistrarPage() {
  return (
    <Paper elevation={3} sx={{ p: { xs: 2, sm: 4 }, borderRadius: 3, maxWidth: 820, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h5" component="h1" fontWeight={700}>
          Crea tu cuenta
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Registrate para operar tus servicios de GestoPago. El codigo postal
          nos llena automaticamente estado, municipio y colonia.
        </Typography>
        <RegistroForm />
      </Stack>
    </Paper>
  );
}
