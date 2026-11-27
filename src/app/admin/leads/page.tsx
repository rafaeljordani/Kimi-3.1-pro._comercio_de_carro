import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { LeadsManager } from "@/components/admin/leads-manager";
import admin from "../admin.module.css";

export const metadata = { title: "Contatos" };

export default async function LeadsPage() {
  await connection();
  const user = await getSession();
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" }, include: { vehicle: { select: { brand: true, model: true, version: true, slug: true } } } });
  const serialized = leads.map((lead) => ({ ...lead, createdAt: lead.createdAt.toISOString() }));
  return <>
    <header className={admin.pageHeader}><div><span className={admin.eyebrow}>OPORTUNIDADES</span><h1>Contatos recebidos</h1><p>Mensagens e propostas enviadas pelos formulários do site.</p></div></header>
    <LeadsManager leads={serialized} canDelete={user?.role === "ADMIN"} />
  </>;
}
