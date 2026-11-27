import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, CarFront, Fuel, Gauge, MapPin, Settings2 } from "lucide-react";
import type { Category, Vehicle, VehicleImage } from "@prisma/client";
import { formatMileage, formatPrice, vehicleName } from "@/lib/format";
import styles from "./vehicle-card.module.css";

export type VehicleCardData = Vehicle & { images: VehicleImage[]; category?: Category };

export function VehicleCard({ vehicle }: { vehicle: VehicleCardData }) {
  const image = vehicle.images.find((item) => item.isPrimary) ?? vehicle.images[0];
  const name = vehicleName(vehicle);

  return (
    <article className={styles.card}>
      <Link href={`/veiculos/${vehicle.slug}`} className={styles.imageLink} aria-label={`Ver detalhes de ${name}`}>
        <div className={styles.imageWrap}>
          {image ? (
            <Image src={image.url} alt={image.alt || name} fill sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 33vw" />
          ) : (
            <div className={styles.noImage}><CarFront size={48} aria-hidden="true" /><span>Imagem não cadastrada</span></div>
          )}
          <span className={styles.category}>{vehicle.category?.name ?? "Automóvel"}</span>
          {vehicle.status === "SOLD" && <span className={styles.sold}>Vendido</span>}
        </div>
      </Link>
      <div className={styles.content}>
        <div className={styles.titleRow}>
          <div>
            <p className={styles.brand}>{vehicle.brand}</p>
            <h3><Link href={`/veiculos/${vehicle.slug}`}>{vehicle.model}{vehicle.version && <span>{vehicle.version}</span>}</Link></h3>
          </div>
          <Link className={styles.arrow} href={`/veiculos/${vehicle.slug}`} aria-label={`Abrir ${name}`}><ArrowUpRight aria-hidden="true" /></Link>
        </div>
        <div className={styles.specs}>
          <span><CalendarDays size={14} aria-hidden="true" />{vehicle.yearFab}/{vehicle.yearModel}</span>
          <span><Gauge size={14} aria-hidden="true" />{formatMileage(vehicle.mileage)}</span>
          <span><Settings2 size={14} aria-hidden="true" />{vehicle.transmission}</span>
          <span><Fuel size={14} aria-hidden="true" />{vehicle.fuel}</span>
        </div>
        <div className={styles.footer}>
          <div><strong>{formatPrice(vehicle.priceCents)}</strong><span><MapPin size={12} aria-hidden="true" />{vehicle.location} · {vehicle.color}</span></div>
        </div>
      </div>
    </article>
  );
}
