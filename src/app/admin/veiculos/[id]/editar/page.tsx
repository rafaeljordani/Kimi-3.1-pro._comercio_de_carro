import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { VehicleForm } from "@/components/admin/vehicle-form";
import { ImageManager } from "@/components/admin/image-manager";
import admin from "../../../admin.module.css";

export const metadata = { title: "Editar veículo" };

type EditVehicleProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ criado?: string | string[] }>;
};

export default async function EditVehiclePage({ params, searchParams }: EditVehicleProps) {
  await connection();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [vehicle, categories] = await Promise.all([
    prisma.vehicle.findUnique({ where: { id }, include: { images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] } } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!vehicle) notFound();
  return <>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 24 }}><Link href="/admin/veiculos" className={admin.secondaryButton}><ArrowLeft size={16} /> Voltar ao estoque</Link><Link href={`/veiculos/${vehicle.slug}`} target="_blank" className={admin.secondaryButton}>Ver anúncio <ExternalLink size={15} /></Link></div>
    {query.criado && <p className={admin.notice} role="status">Veículo cadastrado. Agora adicione uma ou mais fotos para completar o anúncio.</p>}
    <header className={admin.pageHeader}><div><span className={admin.eyebrow}>EDITAR CADASTRO</span><h1>{vehicle.brand} {vehicle.model}</h1><p>{vehicle.version || "Sem versão"} · atualize qualquer informação abaixo.</p></div></header>
    <ImageManager vehicleId={vehicle.id} vehicleName={`${vehicle.brand} ${vehicle.model}`} images={vehicle.images} />
    <VehicleForm categories={categories} vehicle={vehicle} />
  </>;
}
