import Link from "next/link";
import { ArrowUpRight, Clock3, Mail, MapPin, Phone } from "lucide-react";
import { COMPANY } from "@/lib/constants";
import ui from "./ui.module.css";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={ui.container}>
        <div className={styles.top}>
          <div className={styles.brand}>
            <Link href="/" className={styles.logo}>VÉRTICE<span>®</span></Link>
            <p>Uma experiência editorial de catálogo automotivo. Projeto demonstrativo, sem operação comercial real.</p>
            <Link href="/veiculos" className={styles.explore}>Explorar estoque <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
          <div>
            <h2>Navegação</h2>
            <ul className={styles.links}>
              <li><Link href="/">Início</Link></li>
              <li><Link href="/veiculos">Estoque</Link></li>
              <li><Link href="/sobre">Sobre a demo</Link></li>
              <li><Link href="/contato">Contato</Link></li>
              <li><Link href="/privacidade">Privacidade</Link></li>
            </ul>
          </div>
          <div>
            <h2>Contatos fictícios</h2>
            <ul className={styles.contact}>
              <li><Mail size={16} aria-hidden="true" /><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></li>
              <li><Phone size={16} aria-hidden="true" /><a href="tel:+5511999990000">{COMPANY.phone}</a></li>
              <li><MapPin size={16} aria-hidden="true" /><span>{COMPANY.address}</span></li>
              <li><Clock3 size={16} aria-hidden="true" /><span>{COMPANY.hours}</span></li>
            </ul>
          </div>
        </div>
        <div className={styles.bottom}>
          <p>© Vértice Motors · Empresa, endereço e canais inteiramente fictícios.</p>
          <p>Imagens e informações usadas apenas para demonstração de interface.</p>
        </div>
      </div>
    </footer>
  );
}
