import type { Prisma } from "@prisma/client";

export type CatalogSearchParams = Promise<Record<string, string | string[] | undefined>>;

export type CatalogFilters = {
  q: string;
  brand: string;
  model: string;
  minPrice: string;
  maxPrice: string;
  year: string;
  maxKm: string;
  fuel: string;
  transmission: string;
  category: string;
  sort: string;
  page: string;
};

const emptyFilters: CatalogFilters = { q: "", brand: "", model: "", minPrice: "", maxPrice: "", year: "", maxKm: "", fuel: "", transmission: "", category: "", sort: "recent", page: "1" };

function text(value: string | string[] | undefined, max = 100) {
  return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, max) ?? "";
}

function numeric(value: string, max: number, integer = false, min = 0) {
  if (!value) return "";
  const parsed = Number(value.replace(",", "."));
  return Number.isFinite(parsed) && parsed >= min && parsed <= max && (!integer || Number.isInteger(parsed)) ? String(parsed) : "";
}

export async function readCatalogFilters(searchParams: CatalogSearchParams): Promise<CatalogFilters> {
  const params = await searchParams;
  const sort = text(params.sort, 20);
  return {
    q: text(params.q),
    brand: text(params.brand, 60),
    model: text(params.model, 80),
    minPrice: numeric(text(params.minPrice, 20), 1_000_000_000),
    maxPrice: numeric(text(params.maxPrice, 20), 1_000_000_000),
    year: numeric(text(params.year, 4), 2100, true, 1950),
    maxKm: numeric(text(params.maxKm, 10), 2_000_000, true),
    fuel: text(params.fuel, 40),
    transmission: text(params.transmission, 40),
    category: text(params.category, 80),
    sort: ["recent", "menor", "maior", "ano"].includes(sort) ? sort : "recent",
    page: numeric(text(params.page, 7), 1_000_000, true, 1) || "1",
  };
}

export function priceCents(value: string) {
  return value ? Math.round(Number(value) * 100) : undefined;
}

export function catalogWhere(filters: CatalogFilters): Prisma.VehicleWhereInput {
  const where: Prisma.VehicleWhereInput = { status: "AVAILABLE" };
  if (filters.q) where.OR = ["brand", "model", "version"].map((field) => ({ [field]: { contains: filters.q } }));
  if (filters.brand) where.brand = filters.brand;
  if (filters.model) where.model = { contains: filters.model };
  if (filters.year && Number(filters.year) >= 1950) where.yearModel = Number(filters.year);
  if (filters.maxKm) where.mileage = { lte: Number(filters.maxKm) };
  if (filters.fuel) where.fuel = filters.fuel;
  if (filters.transmission) where.transmission = filters.transmission;
  if (filters.category) where.category = { slug: filters.category };
  const gte = priceCents(filters.minPrice);
  const lte = priceCents(filters.maxPrice);
  if (gte !== undefined || lte !== undefined) where.priceCents = { ...(gte !== undefined ? { gte } : {}), ...(lte !== undefined ? { lte } : {}) };
  return where;
}

export function catalogOrder(sort: string): Prisma.VehicleOrderByWithRelationInput[] {
  if (sort === "menor") return [{ priceCents: "asc" }, { createdAt: "desc" }];
  if (sort === "maior") return [{ priceCents: "desc" }, { createdAt: "desc" }];
  if (sort === "ano") return [{ yearModel: "desc" }, { createdAt: "desc" }];
  return [{ createdAt: "desc" }];
}

export function catalogHref(filters: CatalogFilters, updates: Partial<CatalogFilters> = {}) {
  const merged = { ...emptyFilters, ...filters, ...updates };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(merged)) {
    if (!value || (key === "sort" && value === "recent") || (key === "page" && value === "1")) continue;
    params.set(key, value);
  }
  const query = params.toString();
  return `/veiculos${query ? `?${query}` : ""}`;
}
