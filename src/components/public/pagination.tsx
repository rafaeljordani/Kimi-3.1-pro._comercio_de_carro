import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { catalogHref, type CatalogFilters } from "./catalog";
import styles from "./catalog.module.css";

export function Pagination({ filters, page, totalPages }: { filters: CatalogFilters; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const pages = [...new Set([1, page - 1, page, page + 1, totalPages].filter((value) => value >= 1 && value <= totalPages))].sort((a, b) => a - b);
  return (
    <nav className={styles.pagination} aria-label="Paginação do catálogo">
      {page > 1 ? <Link href={catalogHref(filters, { page: String(page - 1) })} aria-label="Página anterior"><ChevronLeft aria-hidden="true" /></Link> : <span className={styles.disabled} aria-disabled="true"><ChevronLeft aria-hidden="true" /></span>}
      <div>
        {pages.map((value, index) => {
          const previous = pages[index - 1];
          return (
            <span className={styles.pageItem} key={value}>
              {previous && value - previous > 1 && <span className={styles.ellipsis} aria-hidden="true">…</span>}
              <Link href={catalogHref(filters, { page: String(value) })} aria-label={`Página ${value}`} aria-current={value === page ? "page" : undefined} className={value === page ? styles.currentPage : ""}>{value}</Link>
            </span>
          );
        })}
      </div>
      {page < totalPages ? <Link href={catalogHref(filters, { page: String(page + 1) })} aria-label="Próxima página"><ChevronRight aria-hidden="true" /></Link> : <span className={styles.disabled} aria-disabled="true"><ChevronRight aria-hidden="true" /></span>}
    </nav>
  );
}
