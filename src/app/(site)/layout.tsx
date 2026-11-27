import { Suspense } from "react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { WhatsAppFloat } from "@/components/public/whatsapp-float";
import styles from "./site.module.css";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className={styles.site}>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <div className={styles.demo}>Ambiente de demonstração · dados fictícios</div>
      <Suspense fallback={<div className={styles.headerFallback} />}>
        <SiteHeader />
      </Suspense>
      <main id="conteudo" className={styles.main} tabIndex={-1}>{children}</main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
