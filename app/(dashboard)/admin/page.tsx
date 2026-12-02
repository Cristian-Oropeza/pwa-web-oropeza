"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Stack from "@mui/material/Stack";
import CircularProgress from "@mui/material/CircularProgress";

/**
 * /admin no tiene una landing propia. Redirigimos client-side a /admin/clientes
 * en vez de usar redirect() del servidor porque el layout padre es un client
 * component y la combinacion tira exception de hidratacion en Next 15.
 */
export default function AdminIndexRedirect() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/admin/clientes");
  }, [router]);
  return (
    <Stack alignItems="center" sx={{ py: 6 }}>
      <CircularProgress />
    </Stack>
  );
}
