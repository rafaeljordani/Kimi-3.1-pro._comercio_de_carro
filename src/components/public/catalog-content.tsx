import Link from "next/link";
import { connection } from "next/server";
import { SearchX } from "lucide-react";
import { PAGE_SIZE } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { catalogOrder, catalogWhere, readCatalogFilters, type CatalogSearchParams } from "./catalog";
import { CatalogFilters } from "./catalog-filters";
import { Pagination } from "./pagination";
import { VehicleGrid } from "./vehicle-grid";
import ui from "./ui.module.css";
import styles from "./catalog.module.css";

export async function CatalogContent({ searchParams }: { searchParams: CatalogSearchParams }) {
  const filters = await readCatalogFilters(searchParams);
  await connection();
  const where = catalogWhere(filters);
  const [brandRows, categories, total] = await Promise.all([
    prisma.vehicle.findMany({ where: { status: "AVAILABLE" }, distinct: ["brand"], select: { brand: true }, orderBy: { brand: "asc" } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.vehicle.count({ where }),
  ]);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(Number(filters.page), 1), totalPages);
  const vehicles = await prisma.vehicle.findMany({
    where,
    include: { images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] }, category: true },
    orderBy: catalogOrder(filters.sort),
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  });
  const normalizedFilters = { ...filters, page: String(page) };

  return (
    <div className={`${ui.container} ${styles.content}`}>
      <CatalogFilters filters={normalizedFilters} brands={brandRows.map((item) => item.brand)} categories={categories} />
      <div className={styles.resultsHead}>
        <p aria-live="polite"><strong>{total}</strong> {total === 1 ? "veículo encontrado" : "veículos encontrados"}</p>
        {total > 0 && <span>Página {page} de {totalPages} · {PAGE_SIZE} por página</span>}
      </div>
      {vehicles.length ? (
        <><VehicleGrid vehicles={vehicles} /><Pagination filters={normalizedFilters} page={page} totalPages={totalPages} /></>
      ) : (
        <div className={styles.empty}>
          <SearchX size={44} strokeWidth={1.3} aria-hidden="true" />
          <h2>Nenhum veículo por aqui.</h2>
          <p>Tente remover alguns filtros ou ampliar a faixa de preço e quilometragem.</p>
          <Link className={ui.button} href="/veiculos">Limpar filtros e recomeçar</Link>
        </div>
      )}
    </div>
  );
}
