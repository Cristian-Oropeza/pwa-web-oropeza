"use client";

import { useRouter } from "next/navigation";
import NextLink from "next/link";
import Stack from "@mui/material/Stack";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

export interface Crumb {
  label: string;
  href?: string; // si se omite, el crumb es el actual (no clickable)
}

export interface PageHeaderProps {
  /** Titulo principal de la pantalla (va como h4). */
  title: string;
  /** Subtitulo opcional debajo del titulo. */
  subtitle?: string;
  /** Migas: la ultima entrada deberia no tener href. */
  crumbs?: Crumb[];
  /**
   * Si se da, muestra un boton "Volver" que lleva a esa ruta.
   * Si se omite, usa router.back() como fallback.
   */
  backHref?: string;
  /**
   * Oculta el boton "Volver" explicitamente (util cuando la pantalla es
   * una landing y no debe tener regreso).
   */
  hideBack?: boolean;
  /** Acciones opcionales a la derecha del titulo (ej. "Nuevo", "Exportar"). */
  actions?: React.ReactNode;
}

/**
 * Header unificado para pantallas protegidas. Da:
 *   - Boton "Volver" (a backHref o router.back) arriba.
 *   - Migas consistentes.
 *   - Titulo + subtitulo.
 *   - Zona opcional de acciones a la derecha.
 *
 * Centralizar esto evita pantallas huerfanas sin salida y mantiene estilo
 * parejo en todo el sistema.
 */
export default function PageHeader({
  title, subtitle, crumbs, backHref, hideBack, actions,
}: PageHeaderProps) {
  const router = useRouter();

  function handleBack() {
    if (backHref) router.push(backHref);
    else router.back();
  }

  return (
    <Stack spacing={1.5} sx={{ mb: 2 }}>
      {!hideBack && (
        <div>
          <Button startIcon={<ArrowBackIcon />} size="small" color="inherit"
            onClick={handleBack}>
            Volver
          </Button>
        </div>
      )}

      {crumbs && crumbs.length > 0 && (
        <Breadcrumbs>
          {crumbs.map((c, i) =>
            c.href ? (
              <Link key={i} component={NextLink} href={c.href} underline="hover">
                {c.label}
              </Link>
            ) : (
              <Typography key={i} color="text.primary">{c.label}</Typography>
            )
          )}
        </Breadcrumbs>
      )}

      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}
        justifyContent="space-between" alignItems={{ xs: "flex-start", sm: "center" }}>
        <div>
          <Typography variant="h4" component="h1" fontWeight={700}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">{subtitle}</Typography>
          )}
        </div>
        {actions && <div>{actions}</div>}
      </Stack>
    </Stack>
  );
}
