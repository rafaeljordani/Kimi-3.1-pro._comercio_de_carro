import type { Metadata } from "next";
import { PageIntro } from "@/components/public/page-intro";
import ui from "@/components/public/ui.module.css";
import styles from "../static-page.module.css";

export const metadata: Metadata = {
  title: "Privacidade",
  description: "Orientações de privacidade para uso da demonstração Vértice Motors e seus formulários funcionais.",
  alternates: { canonical: "/privacidade" },
};

const sections = [
  { title: "1. Natureza deste ambiente", content: ["A Vértice Motors é uma empresa fictícia. Este site é uma demonstração técnica e visual, sem atividade comercial, atendimento, venda ou reserva de veículos.", "Recomendamos usar somente dados fictícios nos formulários. Não informe documentos, senhas, dados bancários ou outras informações pessoais sensíveis."] },
  { title: "2. Dados enviados nos formulários", content: ["Os formulários de contato e proposta solicitam nome, telefone, mensagem e, opcionalmente, e-mail. Ao enviar, esses dados são encaminhados ao endpoint /api/leads e podem ser armazenados no banco da demonstração para exibir o fluxo funcional.", "O campo oculto “website” é um honeypot contra envios automatizados e deve permanecer vazio. Não preencha esse campo manualmente."] },
  { title: "3. Navegação e visualizações", content: ["A abertura de uma página de veículo incrementa um contador de visualizações no banco. Essa métrica não identifica individualmente quem navegou.", "As preferências de busca, filtros, ordenação e página ficam visíveis na URL para preservar a navegação e permitir compartilhamento. Evite inserir dados pessoais nesses campos."] },
  { title: "4. Links externos", content: ["Os botões de WhatsApp abrem o serviço externo WhatsApp com uma mensagem previamente preenchida. Ao continuar, aplicam-se os termos e a política de privacidade desse serviço.", "O número utilizado depende da configuração do ambiente. A demonstração não mantém perfis sociais falsos nem promete resposta humana."] },
  { title: "5. Armazenamento e remoção", content: ["Por ser um projeto local de demonstração, o armazenamento e a eventual remoção dos registros dependem de quem administra esta instalação e de seu banco de dados.", "Não há nesta interface um processo real de atendimento a titulares. Em uma implantação comercial, o responsável deverá definir prazos de retenção, base legal, controles de acesso e um canal verídico para solicitações de acesso ou exclusão."] },
  { title: "6. Transparência", content: ["Depoimentos, personagens, contatos, endereço, disponibilidade e informações comerciais exibidos como demonstração não devem ser interpretados como fatos sobre uma empresa ou pessoas reais.", "Esta página descreve apenas o comportamento da interface demonstrativa e não substitui uma política de privacidade elaborada para uma operação real."] },
];

export default function PrivacyPage() {
  return (
    <>
      <PageIntro eyebrow="Privacidade · ambiente demonstrativo" title={<>Transparência,<br />sem letras miúdas.</>} description="Orientações para testar esta interface com segurança. Use dados fictícios: os formulários são funcionais e podem gravar os envios no banco local." />
      <div className={`${ui.container} ${styles.privacy}`}>
        <aside><p>Resumo</p><strong>Demonstração,<br />não serviço real.</strong><span>Use apenas informações fictícias.</span></aside>
        <div className={styles.privacyContent}>{sections.map((section) => <section key={section.title}><h2>{section.title}</h2>{section.content.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}</div>
      </div>
    </>
  );
}
