import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDown, ArrowRight, Search } from "lucide-react";
import { HomeMetrics } from "./home-metrics";
import { MetricsSkeleton } from "./skeletons";
import ui from "./ui.module.css";
import styles from "./home.module.css";

export function HomeHero() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroImage}>
        <Image src="/images/vehicles/porsche.jpg" alt="Porsche esportivo em estrada — imagem de demonstração" fill sizes="(max-width: 800px) 100vw, 64vw" loading="eager" fetchPriority="high" />
      </div>
      <div className={`${ui.container} ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          <p className={styles.heroEyebrow}>Catálogo conceito · curadoria fictícia</p>
          <h1>Máquinas que<br />mudam o <em>seu eixo.</em></h1>
          <p className={styles.heroDescription}>Uma experiência editorial para explorar veículos extraordinários. Dados fictícios, interações reais.</p>
          <form className={styles.search} action="/veiculos" method="GET" role="search">
            <label className="sr-only" htmlFor="home-search">Buscar por marca, modelo ou versão</label>
            <Search size={20} aria-hidden="true" />
            <input id="home-search" name="q" type="search" placeholder="Marca, modelo ou versão" maxLength={100} />
            <button type="submit">Explorar <ArrowRight size={18} aria-hidden="true" /></button>
          </form>
          <div className={styles.quickLinks} aria-label="Buscas rápidas">
            <Link href="/veiculos?category=esportivos">Esportivos</Link>
            <Link href="/veiculos?category=suvs">SUVs</Link>
            <Link href="/veiculos?maxPrice=500000">Até R$ 500 mil</Link>
          </div>
        </div>
        <div className={styles.heroBottom}>
          <Suspense fallback={<MetricsSkeleton />}><HomeMetrics /></Suspense>
          <a className={styles.scroll} href="#destaques">Descobrir <ArrowDown size={17} aria-hidden="true" /></a>
        </div>
      </div>
      <p className={styles.imageCredit}>Porsche Panamera · imagem ilustrativa</p>
    </section>
  );
}
