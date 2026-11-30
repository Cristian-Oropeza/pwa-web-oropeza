"use client";

import { createTheme } from "@mui/material/styles";

/**
 * Paleta "energica actual": teal + coral.
 *
 * - primary (teal 600): color de marca. Transmite confianza con energia,
 *   distinto del azul bancario tradicional.
 * - secondary (coral 500): acento calido para CTAs secundarios y chips.
 * - error/success/warning: tonos estandar MUI para accesibilidad.
 *
 * Los colores viven solo aqui; cualquier componente los toma de palette.*.main
 * y cambia al editar este archivo.
 */
const theme = createTheme({
  cssVariables: true,
  colorSchemes: { light: true, dark: true },
  palette: {
    primary:   { main: "#0D9488", light: "#14B8A6", dark: "#0F766E", contrastText: "#FFFFFF" },
    secondary: { main: "#F97316", light: "#FB923C", dark: "#C2410C", contrastText: "#FFFFFF" },
    error:     { main: "#DC2626" },
    success:   { main: "#16A34A" },
    warning:   { main: "#CA8A04" },
    info:      { main: "#0891B2" },
    background: { default: "#F8FAFC", paper: "#FFFFFF" },
    text: { primary: "#0F172A", secondary: "#475569" },
  },
  shape: { borderRadius: 10 },
  typography: {
    fontFamily: `"Inter", "Roboto", "Segoe UI", system-ui, -apple-system, sans-serif`,
    h1: { fontWeight: 700 },
    h2: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiTextField: { defaultProps: { fullWidth: true, variant: "outlined", size: "medium" } },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: "#0D9488",
          color: "#FFFFFF",
        },
      },
    },
  },
});

export default theme;
