import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Database, Gauge, Layers3 } from "lucide-react";
import { PageIntro } from "@/components/public/page-intro";
import ui from "@/components/public/ui.module.css";
import styles from "../static-page.module.css";

export const metadata: Metadata = {
  title: "Sobre a demonstração",
  description: "Conheça a proposta editorial e o funcionamento da Vértice Motors, uma concessionária fictícia criada para demonstração.",
  alternates: { canonical: "/sobre" },
};

export default function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="Sobre · projeto conceito" title={<>Uma vitrine para<br />fora do óbvio.</>} description="Vértice Motors é uma marca fictícia. Este projeto demonstra como design editorial, tecnologia e informação podem transformar a exploração de um catálogo automotivo." />
      <section className={`${ui.container} ${styles.editorial}`}>
        <div className={styles.editorialImage}><Image src="/images/vehicles/bmw.jpg" alt="BMW em composição editorial — imagem de demonstração" fill sizes="(max-width: 800px) 100vw, 52vw" /></div>
        <div className={styles.editorialCopy}><span className={ui.eyebrow}>A proposta</span><h2>O carro primeiro.<br />A interface depois.</h2><p>A direção visual usa tipografia em grande escala, ritmo de revista e muito espaço para que cada veículo tenha presença. O verde-lima aparece como acento, não como ruído.</p><p>Toda a experiência é navegável: as buscas consultam o banco, os filtros permanecem na URL e cada veículo possui uma página própria. A empresa, os veículos, os contatos e os textos comerciais são fictícios.</p><Link className={ui.textLink} href="/veiculos">Explorar o catálogo <ArrowRight size={17} aria-hidden="true" /></Link></div>
      </section>
      <section className={styles.darkSection}>
        <div className={ui.container}>
          <span className={styles.lightEyebrow}>Como a demo funciona</span>
          <div className={styles.steps}>
            <article><Database aria-hidden="true" /><span>01</span><h2>Dados consultados de verdade</h2><p>Veículos, categorias, contagens, métricas e resultados vêm do banco SQLite via Prisma. O conteúdo cadastrado é fictício.</p></article>
            <article><Layers3 aria-hidden="true" /><span>02</span><h2>Jornada completa</h2><p>Da home à ficha técnica, você pode buscar, filtrar, ordenar, paginar e comparar modelos sem botões decorativos.</p></article>
            <article><Gauge aria-hidden="true" /><span>03</span><h2>Interações funcionais</h2><p>Galeria, menu, formulários de lead e links de WhatsApp funcionam. Nenhuma ação representa uma compra ou atendimento real.</p></article>
          </div>
        </div>
      </section>
      <section className={`${ui.container} ${styles.principles}`}>
        <div><span className={ui.eyebrow}>Princípios de interface</span><h2>Clareza também<br />é performance.</h2></div>
        <div className={styles.principleList}>
          <article><span>01</span><div><h3>Informação sem exagero</h3><p>Preço, ano, quilometragem e especificações aparecem de forma direta. Conteúdo ilustrativo é sempre identificado.</p></div></article>
          <article><span>02</span><div><h3>Controle nas suas mãos</h3><p>Os filtros usam URLs compartilháveis, a navegação aceita teclado e os estados de envio ficam visíveis.</p></div></article>
          <article><span>03</span><div><h3>Demonstração responsável</h3><p>Não há promessas comerciais, avaliações apresentadas como reais ou perfis sociais inventados.</p></div></article>
        </div>
      </section>
      <div className={`${ui.container} ${styles.bottomCta}`}><div><span>Pronto para testar?</span><h2>Encontre uma máquina<br />que combine com você.</h2></div><Link className={`${ui.button} ${ui.buttonAccent}`} href="/veiculos">Ver veículos <ArrowRight size={17} aria-hidden="true" /></Link></div>
    </>
  );
}
