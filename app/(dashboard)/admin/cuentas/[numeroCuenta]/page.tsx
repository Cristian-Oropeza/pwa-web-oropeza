import { notFound } from "next/navigation";
import AdminCuentaEditar from "@/components/admin/AdminCuentaEditar";
export const metadata = { title: "Admin - Editar cuenta" };

interface Props { params: Promise<{ numeroCuenta: string }>; }

export default async function AdminCuentaEditarPage({ params }: Props) {
  const { numeroCuenta } = await params;
  if (!/^\d{18}$/.test(numeroCuenta)) notFound();
  return <AdminCuentaEditar numeroCuenta={numeroCuenta} />;
}
