import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { VehicleForm } from "@/components/admin/vehicle-form";
import admin from "../../admin.module.css";

export const metadata = { title: "Novo veículo" };

export default async function NewVehiclePage() {
  await connection();
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return <>
    <Link href="/admin/veiculos" className={admin.secondaryButton} style={{ marginBottom: 24 }}><ArrowLeft size={16} /> Voltar ao estoque</Link>
    <header className={admin.pageHeader}><div><span className={admin.eyebrow}>NOVO CADASTRO</span><h1>Adicionar veículo</h1><p>Preencha os dados. As fotos serão adicionadas na próxima etapa.</p></div></header>
    {categories.length ? <VehicleForm categories={categories} /> : <div className={admin.notice}>Cadastre uma categoria antes de adicionar veículos. <Link href="/admin/categorias"><strong>Gerenciar categorias</strong></Link></div>}
  </>;
}
