import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeHero } from "@/components/public/home-hero";
import { HomeSections } from "@/components/public/home-sections";
import { GridSkeleton } from "@/components/public/skeletons";
import ui from "@/components/public/ui.module.css";

export const metadata: Metadata = {
  description: "Explore a experiência demonstrativa Vértice Motors: catálogo automotivo editorial, filtros reais e dados inteiramente fictícios.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <Suspense fallback={<div className={`${ui.container} ${ui.section}`}><GridSkeleton /></div>}>
        <HomeSections />
      </Suspense>
    </>
  );
}
