import { notFound } from "next/navigation";
import AdminClienteEditar from "@/components/admin/AdminClienteEditar";
export const metadata = { title: "Admin - Editar cliente" };

interface Props { params: Promise<{ id: string }>; }

export default async function AdminClienteEditarPage({ params }: Props) {
  const { id } = await params;
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) notFound();
  return <AdminClienteEditar id={parsed} />;
}
