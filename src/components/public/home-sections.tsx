import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, ArrowUpRight, MessageCircle, ScanSearch, SlidersHorizontal } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { whatsappUrl } from "@/lib/format";
import { VehicleGrid } from "./vehicle-grid";
import ui from "./ui.module.css";
import styles from "./home.module.css";

const proposals = [
  { icon: ScanSearch, number: "01", title: "Olhar antes do excesso", text: "A proposta desta demo é apresentar cada veículo com imagem, contexto e informação objetiva — sem distrações." },
  { icon: SlidersHorizontal, number: "02", title: "Escolha no seu ritmo", text: "Busca, filtros combinados e ordenação demonstram uma jornada de escolha simples, transparente e comparável." },
  { icon: MessageCircle, number: "03", title: "Conversa com contexto", text: "Os contatos já carregam o veículo selecionado. Nesta demonstração, nenhum atendimento comercial real é oferecido." },
];

const testimonials = [
  { quote: "“A navegação deixa o carro ser o protagonista. É assim que uma vitrine digital deveria respirar.”", author: "Marina", role: "Personagem fictícia · exemplo de interface" },
  { quote: "“Os filtros tornam a comparação intuitiva, e os detalhes chegam sem poluir a experiência.”", author: "Rafael", role: "Personagem fictício · exemplo de interface" },
  { quote: "“Um conceito de catálogo que parece uma revista, mas funciona como uma boa ferramenta.”", author: "Lia", role: "Personagem fictícia · exemplo de interface" },
];

export async function HomeSections() {
  await connection();
  const [featured, recent, categories] = await Promise.all([
    prisma.vehicle.findMany({ where: { status: "AVAILABLE", featured: true }, include: { images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] }, category: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.vehicle.findMany({ where: { status: "AVAILABLE" }, include: { images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] }, category: true }, orderBy: { createdAt: "desc" }, take: 3 }),
    prisma.category.findMany({ include: { _count: { select: { vehicles: { where: { status: "AVAILABLE" } } } } }, orderBy: { name: "asc" } }),
  ]);
  const whatsapp = whatsappUrl("Olá! Quero conhecer melhor a proposta da demonstração Vértice Motors.");

  return (
    <>
      <section id="destaques" className={ui.section}>
        <div className={ui.container}>
          <div className={ui.sectionHead}>
            <div><span className={ui.eyebrow}>01 · Em evidência</span><h2>Escolhas que pedem<br />uma segunda olhada.</h2></div>
            <Link className={ui.textLink} href="/veiculos">Ver todo o estoque <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          {featured.length ? <VehicleGrid vehicles={featured} /> : <p className={ui.demoNote}>Nenhum veículo destacado no catálogo fictício no momento.</p>}
        </div>
      </section>

      <section className={`${ui.section} ${styles.recent}`}>
        <div className={ui.container}>
          <div className={ui.sectionHead}>
            <div><span className={ui.eyebrow}>02 · Chegaram agora</span><h2>Novas histórias.<br />Mesma inquietação.</h2></div>
            <Link className={ui.textLink} href="/veiculos?sort=recent">Ordenar por recentes <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          {recent.length ? <VehicleGrid vehicles={recent} /> : <p className={ui.demoNote}>O catálogo fictício ainda não possui veículos disponíveis.</p>}
        </div>
      </section>

      <section className={ui.section}>
        <div className={ui.container}>
          <div className={ui.sectionHead}>
            <div><span className={ui.eyebrow}>03 · Por categoria</span><h2>Qual é o seu<br />próximo capítulo?</h2></div>
            <p>Contagens calculadas a partir dos veículos disponíveis no banco desta demonstração.</p>
          </div>
          <div className={styles.categories}>
            {categories.map((category, index) => (
              <Link key={category.id} href={`/veiculos?category=${category.slug}`} className={styles.category}>
                <span className={styles.categoryIndex}>{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{category.name}</h3><p>{category.description}</p></div>
                <span className={styles.categoryCount}>{category._count.vehicles} {category._count.vehicles === 1 ? "veículo" : "veículos"}</span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.manifesto}>
        <div className={ui.container}>
          <div className={styles.manifestoTitle}><span>Proposta da demonstração</span><h2>Menos vitrine.<br /><em>Mais presença.</em></h2></div>
          <div className={styles.proposals}>
            {proposals.map((item) => {
              const Icon = item.icon;
              return <article key={item.number}><div><span>{item.number}</span><Icon size={23} aria-hidden="true" /></div><h3>{item.title}</h3><p>{item.text}</p></article>;
            })}
          </div>
        </div>
      </section>

      <section className={ui.section}>
        <div className={ui.container}>
          <div className={ui.sectionHead}>
            <div><span className={ui.eyebrow}>Conteúdo ilustrativo</span><h2>Exemplos fictícios<br />de interface.</h2></div>
            <p>Os textos e personagens abaixo não são clientes nem avaliações reais.</p>
          </div>
          <div className={styles.testimonials}>
            {testimonials.map((item) => <figure key={item.author}><blockquote>{item.quote}</blockquote><figcaption><strong>{item.author}</strong><span>{item.role}</span></figcaption></figure>)}
          </div>
        </div>
      </section>

      <section className={styles.ctaSection}>
        <div className={`${ui.container} ${styles.ctaInner}`}>
          <div><span>Vértice · experiência conceito</span><h2>Seu próximo carro<br />começa com uma pergunta.</h2></div>
          <div className={styles.ctaActions}>
            <a className={`${ui.button} ${ui.buttonAccent}`} href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true" /> Testar WhatsApp</a>
            <Link className={`${ui.button} ${ui.buttonLight}`} href="/veiculos">Explorar catálogo <ArrowRight size={17} aria-hidden="true" /></Link>
            <p>Canal e estoque fictícios. O link abre uma conversa real no WhatsApp configurado para a demo.</p>
          </div>
        </div>
      </section>
    </>
  );
}
