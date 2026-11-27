import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogContent } from "@/components/public/catalog-content";
import { PageSkeleton } from "@/components/public/skeletons";
import { PageIntro } from "@/components/public/page-intro";
import type { CatalogSearchParams } from "@/components/public/catalog";

export const metadata: Metadata = {
  title: "Estoque",
  description: "Explore o catálogo fictício Vértice com busca, filtros combinados, ordenação e paginação reais.",
  alternates: { canonical: "/veiculos" },
};

export default function VehiclesPage({ searchParams }: { searchParams: CatalogSearchParams }) {
  return (
    <>
      <PageIntro eyebrow="Estoque · disponibilidade fictícia" title={<>Encontre o que<br />move você.</>} description="Filtre por preferência, compare com calma e abra cada ficha. Os resultados vêm do banco desta demonstração; apenas veículos disponíveis aparecem aqui." />
      <Suspense fallback={<PageSkeleton variant="cards" />}><CatalogContent searchParams={searchParams} /></Suspense>
    </>
  );
}
