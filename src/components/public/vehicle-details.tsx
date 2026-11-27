import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowDown, ArrowLeft, ArrowUpRight, CalendarDays, Check, Fuel, Gauge, MapPin, MessageCircle, Settings2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatMileage, formatPrice, vehicleName, whatsappUrl } from "@/lib/format";
import { VehicleGallery } from "./vehicle-gallery";
import { LeadForm } from "./lead-form";
import { VehicleGrid } from "./vehicle-grid";
import ui from "./ui.module.css";
import styles from "./vehicle-details.module.css";

type Props = { params: Promise<{ slug: string }> };

export async function VehicleDetails({ params }: Props) {
  const { slug } = await params;
  await connection();
  const vehicle = await prisma.vehicle.findUnique({
    where: { slug },
    include: { category: true, images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] } },
  });
  if (!vehicle) notFound();

  await prisma.vehicle.update({ where: { id: vehicle.id }, data: { views: { increment: 1 } } });
  const similar = await prisma.vehicle.findMany({
    where: { status: "AVAILABLE", categoryId: vehicle.categoryId, id: { not: vehicle.id } },
    include: { category: true, images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }] } },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 3,
  });
  const name = vehicleName(vehicle);
  const sold = vehicle.status === "SOLD";
  const message = sold
    ? `Olá! Vi o ${name}, marcado como vendido no catálogo demonstrativo Vértice. Gostaria de consultar modelos semelhantes.`
    : `Olá! Vi o ${name} ${vehicle.yearFab}/${vehicle.yearModel}, anunciado por ${formatPrice(vehicle.priceCents)} no catálogo demonstrativo Vértice. Gostaria de conversar sobre este veículo.`;
  const whatsapp = whatsappUrl(message);
  const optionals = vehicle.optionals.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  const specs = [
    ["Marca", vehicle.brand], ["Modelo", vehicle.model], ["Versão", vehicle.version || "Não informada"],
    ["Ano fabricação", String(vehicle.yearFab)], ["Ano modelo", String(vehicle.yearModel)], ["Quilometragem", formatMileage(vehicle.mileage)],
    ["Câmbio", vehicle.transmission], ["Combustível", vehicle.fuel], ["Cor", vehicle.color], ["Motor", vehicle.engine || "Não informado"],
    ["Potência", vehicle.power || "Não informada"], ["Portas", String(vehicle.doors)], ["Categoria", vehicle.category.name], ["Localização", vehicle.location],
  ];

  return (
    <>
      <div className={`${ui.container} ${styles.breadcrumb}`}><Link href="/veiculos"><ArrowLeft size={14} aria-hidden="true" /> Estoque</Link><span>/</span><span>{vehicle.brand} {vehicle.model}</span></div>
      <section className={`${ui.container} ${styles.overview}`}>
        <VehicleGallery key={vehicle.id} images={vehicle.images} name={name} />
        <div className={styles.summary}>
          <div className={styles.labels}><span>{vehicle.category.name}</span>{sold && <strong>Vendido · demonstração</strong>}</div>
          <p className={styles.brand}>{vehicle.brand}</p>
          <h1>{vehicle.model}<span>{vehicle.version}</span></h1>
          <p className={styles.location}><MapPin size={15} aria-hidden="true" />{vehicle.location} · {vehicle.color}</p>
          <div className={styles.price}><span>Preço fictício</span><strong>{formatPrice(vehicle.priceCents)}</strong></div>
          {sold && <p className={styles.soldNotice}>Este exemplar está marcado como vendido no catálogo fictício. Não há disponibilidade para compra.</p>}
          <div className={styles.quickSpecs}>
            <span><CalendarDays aria-hidden="true" /><small>Ano</small><strong>{vehicle.yearFab}/{vehicle.yearModel}</strong></span>
            <span><Gauge aria-hidden="true" /><small>Km</small><strong>{formatMileage(vehicle.mileage)}</strong></span>
            <span><Settings2 aria-hidden="true" /><small>Câmbio</small><strong>{vehicle.transmission}</strong></span>
            <span><Fuel aria-hidden="true" /><small>Combustível</small><strong>{vehicle.fuel}</strong></span>
          </div>
          <div className={styles.actions}>
            <a className={`${ui.button} ${ui.buttonAccent}`} href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true" />{sold ? "Consultar semelhantes" : "Conversar no WhatsApp"}<ArrowUpRight size={16} aria-hidden="true" /></a>
            <a className={`${ui.button} ${ui.buttonOutline}`} href="#proposta">{sold ? "Enviar uma consulta" : "Fazer uma proposta"}<ArrowDown size={16} aria-hidden="true" /></a>
          </div>
          <p className={styles.actionNote}>Contato demonstrativo. Nenhuma negociação ou reserva real será efetuada.</p>
        </div>
      </section>

      <section className={`${ui.container} ${styles.information}`}>
        <div className={styles.description}><span className={ui.eyebrow}>Sobre este exemplar</span><h2>Em detalhes.</h2><p>{vehicle.description}</p></div>
        <div className={styles.specification}><h2>Ficha técnica</h2><dl>{specs.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div>
      </section>

      {optionals.length > 0 && (
        <section className={styles.optionals}>
          <div className={ui.container}><span className={ui.eyebrow}>Equipamentos informados</span><h2>Opcionais e destaques.</h2><ul>{optionals.map((item) => <li key={item}><Check size={17} aria-hidden="true" />{item}</li>)}</ul></div>
        </section>
      )}

      <section id="proposta" className={`${ui.container} ${styles.proposal}`}>
        <div><span className={ui.eyebrow}>{sold ? "Modelos semelhantes" : "Proposta"}</span><h2>{sold ? "Continue a conversa." : "Vamos conversar sobre este carro."}</h2><p>{sold ? "Use o formulário para testar uma consulta sobre alternativas. Este veículo permanece indisponível." : "Preencha os campos para registrar uma proposta no banco desta demonstração. Não envie dados pessoais reais."}</p></div>
        <LeadForm
          type={sold ? "CONTACT" : "PROPOSAL"}
          vehicleId={vehicle.id}
          vehicleName={name}
          defaultMessage={sold ? `Olá! Vi que o ${name} está vendido nesta demonstração. Gostaria de consultar modelos semelhantes.` : `Olá! Tenho interesse no ${name} ${vehicle.yearFab}/${vehicle.yearModel}. Gostaria de apresentar uma proposta nesta demonstração.`}
          submitLabel={sold ? "Enviar consulta" : "Registrar proposta"}
        />
      </section>

      {similar.length > 0 && (
        <section className={`${ui.section} ${styles.similar}`}>
          <div className={ui.container}><div className={ui.sectionHead}><div><span className={ui.eyebrow}>Na mesma categoria</span><h2>Você também pode<br />gostar destes.</h2></div><Link className={ui.textLink} href={`/veiculos?category=${vehicle.category.slug}`}>Ver {vehicle.category.name} <ArrowUpRight size={17} aria-hidden="true" /></Link></div><VehicleGrid vehicles={similar} /></div>
        </section>
      )}
    </>
  );
}
