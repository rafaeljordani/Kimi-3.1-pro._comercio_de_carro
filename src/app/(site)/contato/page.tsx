import type { Metadata } from "next";
import { Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { COMPANY } from "@/lib/constants";
import { whatsappUrl } from "@/lib/format";
import { PageIntro } from "@/components/public/page-intro";
import { LeadForm } from "@/components/public/lead-form";
import ui from "@/components/public/ui.module.css";
import styles from "../static-page.module.css";

export const metadata: Metadata = {
  title: "Contato",
  description: "Teste os canais e o formulário de contato da demonstração Vértice Motors. Dados e canais comerciais fictícios.",
  alternates: { canonical: "/contato" },
};

export default function ContactPage() {
  const whatsapp = whatsappUrl("Olá! Estou testando o canal de contato da demonstração Vértice Motors.");
  return (
    <>
      <PageIntro eyebrow="Contato · canais fictícios" title={<>Toda boa escolha<br />começa na conversa.</>} description="Teste o formulário ou abra o WhatsApp configurado para esta demonstração. Não existe equipe comercial e nenhum atendimento real será realizado." />
      <section className={`${ui.container} ${styles.contactLayout}`}>
        <div className={styles.contactInfo}>
          <span className={ui.eyebrow}>Canais de demonstração</span>
          <h2>Fale com a Vértice.<br /><em>Sem compromisso real.</em></h2>
          <p>Os dados abaixo pertencem a uma empresa fictícia e servem apenas para compor a interface.</p>
          <address>
            <a href={`mailto:${COMPANY.email}`}><Mail aria-hidden="true" /><span><small>E-mail fictício</small>{COMPANY.email}</span></a>
            <a href="tel:+5511999990000"><Phone aria-hidden="true" /><span><small>Telefone fictício</small>{COMPANY.phone}</span></a>
            <div><MapPin aria-hidden="true" /><span><small>Endereço fictício</small>{COMPANY.address}</span></div>
            <div><Clock3 aria-hidden="true" /><span><small>Horário fictício</small>{COMPANY.hours}</span></div>
          </address>
          <a className={`${ui.button} ${ui.buttonAccent}`} href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true" /> Abrir WhatsApp da demo</a>
          <p className={styles.smallprint}>O link usa o número definido na configuração do ambiente. Não envie informações sensíveis.</p>
        </div>
        <div className={styles.contactForm}><span className={ui.eyebrow}>Formulário funcional</span><h2>Envie uma mensagem.</h2><p>O envio registra um lead por meio de <code>/api/leads</code>. Use dados fictícios.</p><LeadForm /></div>
      </section>
    </>
  );
}
