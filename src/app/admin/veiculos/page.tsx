import Link from "next/link";
import Image from "next/image";
import { connection } from "next/server";
import { CarFront, Eye, Pencil, Plus, Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { formatMileage, formatPrice, vehicleName } from "@/lib/format";
import { DeleteVehicleButton } from "@/components/admin/delete-vehicle-button";
import admin from "../admin.module.css";
import styles from "./vehicles.module.css";

export const metadata = { title: "Veículos" };

export default async function VehiclesPage() {
  await connection();
  const user = await getSession();
  const vehicles = await prisma.vehicle.findMany({
    orderBy: { updatedAt: "desc" },
    include: { category: true, images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] } },
  });
  return <>
    <header className={admin.pageHeader}><div><span className={admin.eyebrow}>ESTOQUE</span><h1>Veículos</h1><p>{vehicles.length} {vehicles.length === 1 ? "registro" : "registros"} no banco de dados</p></div><Link href="/admin/veiculos/novo" className={admin.primaryButton}><Plus size={17} /> Novo veículo</Link></header>
    {vehicles.length ? <section className={styles.tableWrap} aria-label="Estoque de veículos"><div className={`${styles.row} ${styles.tableHead}`}><span>Veículo</span><span>Categoria</span><span>Preço</span><span>Status</span><span>Ações</span></div>
      {vehicles.map((vehicle) => <article className={styles.row} key={vehicle.id}>
        <div className={styles.vehicleCell}>{vehicle.images[0] ? <Image src={vehicle.images[0].url} alt="" width={104} height={72} /> : <span className={styles.noImage}><CarFront size={25} /></span>}<div><Link href={`/admin/veiculos/${vehicle.id}/editar`} className={styles.vehicleName}>{vehicleName(vehicle)}</Link><span>{vehicle.yearFab}/{vehicle.yearModel} · {formatMileage(vehicle.mileage)}</span><small><Eye size={12} /> {vehicle.views} views {vehicle.featured && <em><Star size={11} fill="currentColor" /> Destaque</em>}</small></div></div>
        <div data-label="Categoria"><span className={styles.category}>{vehicle.category.name}</span><small className={styles.mobileDetail}>{vehicle.transmission} · {vehicle.fuel}</small></div>
        <div data-label="Preço" className={styles.price}>{formatPrice(vehicle.priceCents)}</div>
        <div data-label="Status"><span className={`${styles.status} ${vehicle.status === "SOLD" ? styles.sold : ""}`}>{vehicle.status === "SOLD" ? "Vendido" : "Disponível"}</span></div>
        <div className={styles.actions}><Link href={`/veiculos/${vehicle.slug}`} target="_blank" aria-label={`Visualizar ${vehicleName(vehicle)}`} title="Visualizar no site"><Eye size={17} /></Link><Link href={`/admin/veiculos/${vehicle.id}/editar`} aria-label={`Editar ${vehicleName(vehicle)}`} title="Editar"><Pencil size={17} /></Link>{user?.role === "ADMIN" && <DeleteVehicleButton id={vehicle.id} name={vehicleName(vehicle)} />}</div>
      </article>)}
    </section> : <section className={styles.empty}><CarFront size={40} /><h2>Seu estoque começa aqui.</h2><p>Cadastre o primeiro veículo e adicione as fotos.</p><Link href="/admin/veiculos/novo" className={admin.primaryButton}><Plus size={17} /> Cadastrar veículo</Link></section>}
  </>;
}
