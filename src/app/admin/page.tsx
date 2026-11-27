import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { ArrowUpRight, CarFront, CheckCircle2, Eye, MessageSquareText, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatMileage, formatPrice, vehicleName } from "@/lib/format";
import admin from "./admin.module.css";
import styles from "./dashboard.module.css";

export default async function DashboardPage() {
  await connection();
  const [total, available, sold, leads, popular, recentLeads] = await Promise.all([
    prisma.vehicle.count(),
    prisma.vehicle.count({ where: { status: "AVAILABLE" } }),
    prisma.vehicle.count({ where: { status: "SOLD" } }),
    prisma.lead.count(),
    prisma.vehicle.findMany({ take: 5, orderBy: { views: "desc" }, include: { images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }], take: 1 } } }),
    prisma.lead.findMany({ take: 5, orderBy: { createdAt: "desc" }, include: { vehicle: { select: { brand: true, model: true } } } }),
  ]);
  const stats = [
    { label: "Veículos cadastrados", value: total, note: "Todo o estoque", icon: CarFront },
    { label: "Disponíveis", value: available, note: "Publicados no catálogo", icon: CheckCircle2 },
    { label: "Vendidos", value: sold, note: "Negócios concluídos", icon: ArrowUpRight },
    { label: "Contatos recebidos", value: leads, note: "Leads armazenados", icon: MessageSquareText },
  ];

  return <>
    <header className={admin.pageHeader}>
      <div><span className={admin.eyebrow}>VISÃO GERAL</span><h1>Bom trabalho começa<br />com clareza.</h1><p>Acompanhe o estoque e as oportunidades em tempo real.</p></div>
      <Link href="/admin/veiculos/novo" className={admin.primaryButton}><Plus size={17} /> Cadastrar veículo</Link>
    </header>
    <section className={admin.statsGrid} aria-label="Indicadores">
      {stats.map(({ label, value, note, icon: Icon }) => <article key={label} className={admin.statCard}><Icon size={21} /><span>{label}</span><strong>{value}</strong><small>{note}</small></article>)}
    </section>
    <div className={admin.dashboardGrid}>
      <section className={admin.panel}>
        <div className={admin.panelHeader}><h2>Veículos mais visualizados</h2><Link href="/admin/veiculos">Ver estoque</Link></div>
        {popular.length ? <div className={styles.popularList}>{popular.map((vehicle, index) => <div className={styles.popularItem} key={vehicle.id}>
          <span className={styles.rank}>{String(index + 1).padStart(2, "0")}</span>
          {vehicle.images[0] ? <Image src={vehicle.images[0].url} alt="" width={82} height={58} className={styles.thumb} /> : <span className={styles.noThumb}><CarFront size={23} /></span>}
          <div className={styles.popularInfo}><Link href={`/admin/veiculos/${vehicle.id}/editar`}>{vehicleName(vehicle)}</Link><span>{vehicle.yearModel} · {formatMileage(vehicle.mileage)}</span></div>
          <div className={styles.popularMeta}><strong>{formatPrice(vehicle.priceCents)}</strong><span><Eye size={13} /> {vehicle.views} visualizações</span></div>
        </div>)}</div> : <p className={admin.empty}>Cadastre veículos para acompanhar as visualizações.</p>}
      </section>
      <section className={admin.panel}>
        <div className={admin.panelHeader}><h2>Contatos recentes</h2><Link href="/admin/leads">Ver todos</Link></div>
        {recentLeads.length ? <div className={styles.leadList}>{recentLeads.map((lead) => <Link href="/admin/leads" className={styles.leadItem} key={lead.id}><span className={styles.leadAvatar}>{lead.name.charAt(0)}</span><span><strong>{lead.name}</strong><small>{lead.vehicle ? `${lead.vehicle.brand} ${lead.vehicle.model}` : "Contato geral"}</small></span><time dateTime={lead.createdAt.toISOString()}>{new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(lead.createdAt)}</time></Link>)}</div> : <div className={admin.empty}><MessageSquareText size={27} /><p>Nenhum contato recebido ainda.<br />As mensagens do site aparecerão aqui.</p></div>}
      </section>
    </div>
  </>;
}
