"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Stack from "@mui/material/Stack";
import Grid from "@mui/material/Grid2";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import Paper from "@mui/material/Paper";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import PageHeader from "@/components/common/PageHeader";
import { apiPost } from "@/lib/api-client";
import type {
  ClienteResumenResponse, ClienteConsultaRequest, PageResponse,
} from "@/lib/types";

/**
 * Lista administrativa de clientes con filtros por correo, CURP, nombre y
 * estatus. Reutiliza el endpoint /clientes/consultar que el backend ya tenia
 * (ahora accesible sin filtro propio cuando el llamador es ADMIN).
 */
export default function AdminClientesLista() {
  const router = useRouter();
  const [rows, setRows] = useState<ClienteResumenResponse[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filtros
  const [correo, setCorreo] = useState("");
  const [curp, setCurp] = useState("");
  const [nombre, setNombre] = useState("");
  const [activo, setActivo] = useState<"ALL" | "SI" | "NO">("ALL");

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    const req: ClienteConsultaRequest = {
      paginacion: { page: page, size: size, sort: "fechaCreacion,desc" },
    };
    if (correo.trim()) req.correo = correo.trim();
    if (curp.trim()) req.curp = curp.trim().toUpperCase();
    if (nombre.trim()) req.nombre = nombre.trim();
    if (activo !== "ALL") req.activo = activo === "SI";

    const res = await apiPost<PageResponse<ClienteResumenResponse>>(
      "/api/v1/clientes/consultar", req
    );
    if (!res.ok || !res.data) {
      setError(res.error?.mensaje ?? "No pudimos cargar los clientes");
      setRows([]); setTotal(0);
    } else {
      setRows(res.data.content);
      setTotal(res.data.totalElements);
    }
    setCargando(false);
  }, [page, size, correo, curp, nombre, activo]);

  useEffect(() => { cargar(); }, [cargar]);

  function limpiarFiltros() {
    setCorreo(""); setCurp(""); setNombre(""); setActivo("ALL"); setPage(0);
  }

  return (
    <Stack spacing={2}>
      <PageHeader
        title="Clientes"
        subtitle="Busca, abre y actualiza cualquier cliente del sistema."
        crumbs={[
          { label: "Inicio", href: "/dashboard" },
          { label: "Admin", href: "/admin" },
          { label: "Clientes" },
        ]}
        backHref="/admin"
      />

      {/* Filtros */}
      <Paper variant="outlined" sx={{ p: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField label="Correo" size="small" fullWidth value={correo}
              onChange={(e) => setCorreo(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField label="CURP" size="small" fullWidth value={curp}
              onChange={(e) => setCurp(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField label="Nombre" size="small" fullWidth value={nombre}
              onChange={(e) => setNombre(e.target.value)} />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <TextField label="Estatus" size="small" fullWidth select value={activo}
              onChange={(e) => setActivo(e.target.value as "ALL" | "SI" | "NO")}>
              <MenuItem value="ALL">Todos</MenuItem>
              <MenuItem value="SI">Activos</MenuItem>
              <MenuItem value="NO">Inactivos</MenuItem>
            </TextField>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Stack direction="row" spacing={1}>
              <Button variant="contained" startIcon={<SearchIcon />}
                onClick={() => { setPage(0); cargar(); }}>
                Buscar
              </Button>
              <Button variant="text" onClick={limpiarFiltros}>Limpiar</Button>
              <Button variant="text" startIcon={<RefreshIcon />} onClick={cargar}>
                Recargar
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell>CURP</TableCell>
              <TableCell>Correo</TableCell>
              <TableCell>Estatus</TableCell>
              <TableCell align="right">Accion</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cargando ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <em>No se encontraron clientes con esos filtros.</em>
                </TableCell>
              </TableRow>
            ) : rows.map((c) => (
              <TableRow key={c.id} hover>
                <TableCell>{c.id}</TableCell>
                <TableCell>{c.nombreCompleto}</TableCell>
                <TableCell><code>{c.curp}</code></TableCell>
                <TableCell>{c.correo}</TableCell>
                <TableCell>
                  <Chip size="small"
                    color={c.activo ? "success" : "default"}
                    label={c.activo ? "Activo" : "Inactivo"} />
                </TableCell>
                <TableCell align="right">
                  <IconButton size="small" color="primary"
                    onClick={() => router.push(`/admin/clientes/${c.id}`)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={total}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={size}
          onRowsPerPageChange={(e) => { setSize(parseInt(e.target.value, 10)); setPage(0); }}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage="Por pagina"
        />
      </TableContainer>
    </Stack>
  );
}
