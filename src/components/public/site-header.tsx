"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, MessageCircle, X } from "lucide-react";
import { whatsappUrl } from "@/lib/format";
import ui from "./ui.module.css";
import styles from "./site-header.module.css";

const links = [
  { href: "/", label: "Início" },
  { href: "/veiculos", label: "Estoque" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

const whatsapp = whatsappUrl("Olá! Conheci a demonstração Vértice Motors e gostaria de testar o contato pelo WhatsApp.");

export function SiteHeader() {
  const pathname = usePathname();
  const [openAtPath, setOpenAtPath] = useState<string | null>(null);
  const open = openAtPath === pathname;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenAtPath(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function isCurrent(href: string) {
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  }

  return (
    <header className={styles.header}>
      <div className={`${ui.container} ${styles.inner}`}>
        <Link href="/" className={styles.logo} aria-label="Vértice Motors — início" onClick={() => setOpenAtPath(null)}>
          VÉRTICE<span>®</span>
        </Link>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="menu-principal"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpenAtPath(open ? null : pathname)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <nav id="menu-principal" className={`${styles.nav} ${open ? styles.open : ""}`} aria-label="Navegação principal">
          <div className={styles.links}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={isCurrent(link.href) ? styles.current : ""}
                aria-current={isCurrent(link.href) ? "page" : undefined}
                onClick={() => setOpenAtPath(null)}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <a className={`${ui.button} ${ui.buttonAccent} ${styles.cta}`} href={whatsapp} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={17} aria-hidden="true" /> WhatsApp <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
