import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { CategoriesManager } from "@/components/admin/categories-manager";
import admin from "../admin.module.css";

export const metadata = { title: "Categorias" };

export default async function CategoriesPage() {
  await connection();
  const user = await getSession();
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { vehicles: true } } } });
  return <>
    <header className={admin.pageHeader}><div><span className={admin.eyebrow}>ORGANIZAÇÃO</span><h1>Categorias</h1><p>Agrupe o estoque e facilite a descoberta dos veículos.</p></div></header>
    <CategoriesManager categories={categories} canDelete={user?.role === "ADMIN"} />
  </>;
}
