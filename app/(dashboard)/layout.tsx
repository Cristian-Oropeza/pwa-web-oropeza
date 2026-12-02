"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";
import Stack from "@mui/material/Stack";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import MenuIcon from "@mui/icons-material/Menu";
import HomeIcon from "@mui/icons-material/Home";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import HistoryIcon from "@mui/icons-material/History";
import DevicesIcon from "@mui/icons-material/Devices";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import LogoutIcon from "@mui/icons-material/Logout";
import { apiPost } from "@/lib/api-client";
import { useAuthStore } from "@/lib/store/auth-store";
import { readUserInfoCookie } from "@/lib/cookies-client";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";

const DRAWER_WIDTH = 240;

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Inicio", href: "/dashboard", icon: <HomeIcon /> },
  { label: "Catalogo", href: "/dashboard/catalogo", icon: <ShoppingCartIcon /> },
  { label: "Cuentas", href: "/dashboard/cuentas", icon: <AccountBalanceIcon /> },
  { label: "Historial", href: "/dashboard/historial", icon: <HistoryIcon /> },
  { label: "Sesiones", href: "/dashboard/sesiones", icon: <DevicesIcon /> },
  { label: "Mi perfil", href: "/perfil", icon: <AccountCircleIcon /> },
];

/**
 * Layout con sidebar permanente (desktop) / drawer (mobile). Protege el
 * acceso al area privada verificando que el usuario tenga 2FA activo antes
 * de renderizar cualquier hijo; mientras verifica muestra un loader que
 * bloquea la UI, eliminando el flash que hacia que el dashboard se viera
 * por 200-500ms antes del redirect.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const clear = useAuthStore((s) => s.clear);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [checandoTotp, setChecandoTotp] = useState(true);
  const [esAdmin, setEsAdmin] = useState(false);

  const enSetup2FA = useMemo(() => pathname.startsWith("/perfil/2fa"), [pathname]);

  // Leer rol del cliente al montar para decidir si mostramos el menu Admin.
  useEffect(() => {
    const info = readUserInfoCookie();
    setEsAdmin(info?.rol === "ADMIN");
  }, [pathname]);

  // Guard 2FA: bloquea el render hasta confirmar status.
  useEffect(() => {
    let cancelado = false;
    setChecandoTotp(true);
    (async () => {
      try {
        const res = await apiPost<{ activo: boolean }>("/api/v1/auth/2fa/status", {});
        if (cancelado) return;
        const activo = Boolean(res.ok && res.data?.activo);
        if (!activo && !enSetup2FA) {
          router.replace("/perfil/2fa?forzado=1");
          return;
        }
      } catch {
        // Si no pudimos verificar, el backend sigue protegiendo los endpoints.
      } finally {
        if (!cancelado) setChecandoTotp(false);
      }
    })();
    return () => { cancelado = true; };
  }, [pathname, enSetup2FA, router]);

  async function handleLogout() {
    await apiPost("/api/v1/auth/logout");
    clear();
    router.push("/login");
    router.refresh();
  }

  function esActivo(href: string): boolean {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  }

  const drawerContent = (
    <Box sx={{ width: DRAWER_WIDTH, height: "100%", display: "flex", flexDirection: "column" }}>
      <Toolbar>
        <Link href="/dashboard" style={{ textDecoration: "none", color: "inherit" }}
          onClick={() => setDrawerOpen(false)}>
          <Typography variant="h6" fontWeight={700}>
            GestoPago
          </Typography>
        </Link>
      </Toolbar>
      <Divider />
      <List sx={{ flexGrow: 1 }}>
        {[
          ...NAV_ITEMS,
          ...(esAdmin ? [{ label: "Admin", href: "/admin", icon: <AdminPanelSettingsIcon /> }] : [])
        ].map((item) => (
          <ListItem key={item.href} disablePadding>
            <ListItemButton
              component={Link}
              href={item.href}
              selected={esActivo(item.href)}
              onClick={() => setDrawerOpen(false)}>
              <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />
      <List>
        <ListItem disablePadding>
          <ListItemButton onClick={handleLogout}>
            <ListItemIcon sx={{ minWidth: 40 }}><LogoutIcon /></ListItemIcon>
            <ListItemText primary="Cerrar sesion" />
          </ListItemButton>
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Sidebar: permanente en desktop, drawer en mobile */}
      {isMobile ? (
        <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box" },
          }}>
          {drawerContent}
        </Drawer>
      )}

      {/* Area principal */}
      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
        <AppBar position="sticky" elevation={0}
          sx={{ borderBottom: "1px solid", borderColor: "divider" }}>
          <Toolbar>
            {isMobile && (
              <IconButton color="inherit" edge="start" onClick={() => setDrawerOpen(true)}
                sx={{ mr: 1 }}>
                <MenuIcon />
              </IconButton>
            )}
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              Panel
            </Typography>
          </Toolbar>
        </AppBar>

        <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, mx: "auto", width: "100%" }}>
          {checandoTotp ? (
            <Stack alignItems="center" justifyContent="center" sx={{ minHeight: 320 }} spacing={2}>
              <CircularProgress />
              <Typography color="text.secondary">Preparando tu sesion...</Typography>
            </Stack>
          ) : (
            children
          )}
        </Box>
      </Box>
    </Box>
  );
}
