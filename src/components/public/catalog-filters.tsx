import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { Category } from "@prisma/client";
import { FUELS, TRANSMISSIONS } from "@/lib/constants";
import { formatMileage, formatPrice } from "@/lib/format";
import { catalogHref, priceCents, type CatalogFilters } from "./catalog";
import ui from "./ui.module.css";
import styles from "./catalog.module.css";

type Props = { filters: CatalogFilters; brands: string[]; categories: Category[] };

export function CatalogFilters({ filters, brands, categories }: Props) {
  const active = [
    filters.q && { key: "q", label: `Busca: ${filters.q}` },
    filters.brand && { key: "brand", label: filters.brand },
    filters.model && { key: "model", label: `Modelo: ${filters.model}` },
    filters.minPrice && { key: "minPrice", label: `Desde ${formatPrice(priceCents(filters.minPrice) ?? 0)}` },
    filters.maxPrice && { key: "maxPrice", label: `Até ${formatPrice(priceCents(filters.maxPrice) ?? 0)}` },
    filters.year && { key: "year", label: `Ano ${filters.year}` },
    filters.maxKm && { key: "maxKm", label: `Até ${formatMileage(Number(filters.maxKm))}` },
    filters.fuel && { key: "fuel", label: filters.fuel },
    filters.transmission && { key: "transmission", label: filters.transmission },
    filters.category && { key: "category", label: categories.find((item) => item.slug === filters.category)?.name ?? filters.category },
  ].filter((item): item is { key: string; label: string } => Boolean(item));

  return (
    <div className={styles.filterArea}>
      <form className={styles.filters} action="/veiculos" method="GET">
        <div className={styles.filterTitle}><SlidersHorizontal size={19} aria-hidden="true" /><h2>Refine sua busca</h2></div>
        <div className={`${styles.field} ${styles.searchField}`}>
          <label htmlFor="catalog-q">Busca livre</label>
          <div className={styles.inputIcon}><Search size={16} aria-hidden="true" /><input id="catalog-q" type="search" name="q" defaultValue={filters.q} maxLength={100} placeholder="Marca, modelo ou versão" /></div>
        </div>
        <div className={styles.field}><label htmlFor="catalog-brand">Marca</label><select id="catalog-brand" name="brand" defaultValue={filters.brand}><option value="">Todas</option>{brands.map((brand) => <option key={brand}>{brand}</option>)}</select></div>
        <div className={styles.field}><label htmlFor="catalog-model">Modelo</label><input id="catalog-model" name="model" defaultValue={filters.model} maxLength={80} placeholder="Ex.: M5" /></div>
        <div className={styles.field}><label htmlFor="catalog-category">Categoria</label><select id="catalog-category" name="category" defaultValue={filters.category}><option value="">Todas</option>{categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></div>
        <div className={styles.field}><label htmlFor="catalog-min">Preço mín. (R$)</label><input id="catalog-min" name="minPrice" type="number" inputMode="numeric" min="0" max="1000000000" step="1000" defaultValue={filters.minPrice} placeholder="0" /></div>
        <div className={styles.field}><label htmlFor="catalog-max">Preço máx. (R$)</label><input id="catalog-max" name="maxPrice" type="number" inputMode="numeric" min="0" max="1000000000" step="1000" defaultValue={filters.maxPrice} placeholder="Sem limite" /></div>
        <div className={styles.field}><label htmlFor="catalog-year">Ano modelo</label><input id="catalog-year" name="year" type="number" inputMode="numeric" min="1950" max="2100" step="1" defaultValue={filters.year} placeholder="Ex.: 2022" /></div>
        <div className={styles.field}><label htmlFor="catalog-km">Km máxima</label><input id="catalog-km" name="maxKm" type="number" inputMode="numeric" min="0" max="2000000" step="1000" defaultValue={filters.maxKm} placeholder="Sem limite" /></div>
        <div className={styles.field}><label htmlFor="catalog-fuel">Combustível</label><select id="catalog-fuel" name="fuel" defaultValue={filters.fuel}><option value="">Todos</option>{FUELS.map((fuel) => <option key={fuel}>{fuel}</option>)}</select></div>
        <div className={styles.field}><label htmlFor="catalog-transmission">Câmbio</label><select id="catalog-transmission" name="transmission" defaultValue={filters.transmission}><option value="">Todos</option>{TRANSMISSIONS.map((transmission) => <option key={transmission}>{transmission}</option>)}</select></div>
        <div className={styles.field}><label htmlFor="catalog-sort">Ordenar por</label><select id="catalog-sort" name="sort" defaultValue={filters.sort}><option value="recent">Mais recentes</option><option value="menor">Menor preço</option><option value="maior">Maior preço</option><option value="ano">Mais novos</option></select></div>
        <div className={styles.filterActions}><button className={ui.button} type="submit">Aplicar filtros</button>{active.length > 0 && <Link className={styles.clear} href="/veiculos">Limpar tudo</Link>}</div>
      </form>
      {active.length > 0 && (
        <div className={styles.active} aria-label="Filtros ativos">
          <span>Filtros ativos</span>
          {active.map((item) => <Link key={item.key} href={catalogHref(filters, { [item.key]: "", page: "1" })} aria-label={`Remover filtro ${item.label}`}>{item.label}<X size={12} aria-hidden="true" /></Link>)}
          <Link className={styles.clearAll} href="/veiculos">Limpar filtros</Link>
        </div>
      )}
    </div>
  );
}
