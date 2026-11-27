"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CarFront, ChevronRight, LayoutDashboard, LogOut, Menu, MessageSquareText, Tags, X, ExternalLink } from "lucide-react";
import type { SessionUser } from "@/lib/auth";
import styles from "@/app/admin/admin.module.css";

const navigation = [
  { href: "/admin", label: "Visão geral", icon: LayoutDashboard },
  { href: "/admin/veiculos", label: "Veículos", icon: CarFront },
  { href: "/admin/categorias", label: "Categorias", icon: Tags },
  { href: "/admin/leads", label: "Contatos", icon: MessageSquareText },
];

export function AdminShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error();
      router.replace("/login");
      router.refresh();
    } catch {
      setError("Não foi possível sair. Verifique a conexão e tente novamente.");
      setLoading(false);
    }
  }

  return (
    <div className={styles.shell}>
      <a className="skip-link" href="#admin-content">Ir para o conteúdo</a>
      {open && <button className={styles.backdrop} aria-label="Fechar menu" onClick={() => setOpen(false)} />}
      <aside className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}>
        <div className={styles.brandRow}>
          <Link href="/admin" className={styles.brand} aria-label="Vértice Admin">
            <span className={styles.brandMark}>V</span>
            <span>VÉRTICE<small>ADMINISTRAÇÃO</small></span>
          </Link>
          <button className={styles.closeMenu} onClick={() => setOpen(false)} aria-label="Fechar menu"><X size={20} /></button>
        </div>
        <nav className={styles.nav} aria-label="Administração">
          <span className={styles.navLabel}>GERENCIAR</span>
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return <Link key={href} href={href} onClick={() => setOpen(false)} className={`${styles.navLink} ${active ? styles.active : ""}`} aria-current={active ? "page" : undefined}><Icon size={19} /><span>{label}</span><ChevronRight size={15} /></Link>;
          })}
        </nav>
        <div className={styles.sidebarBottom}>
          <Link href="/" target="_blank" className={styles.viewSite}>Ver site público <ExternalLink size={16} /></Link>
          {error && <p className={styles.logoutError} role="alert">{error}</p>}
          <div className={styles.userCard}>
            <span className={styles.avatar}>{user.name.charAt(0).toUpperCase()}</span>
            <span><strong>{user.name}</strong><small>{user.role === "ADMIN" ? "Administrador" : "Editor"}</small></span>
            <button onClick={logout} disabled={loading} aria-label="Sair da conta" title="Sair da conta">{loading ? <span className="spinner" /> : <LogOut size={18} />}</button>
          </div>
        </div>
      </aside>
      <div className={styles.mainColumn}>
        <header className={styles.mobileHeader}>
          <button onClick={() => setOpen(true)} aria-label="Abrir menu"><Menu size={22} /></button>
          <span>VÉRTICE <small>ADMIN</small></span>
          <Link href="/" aria-label="Ver site"><ExternalLink size={19} /></Link>
        </header>
        <main id="admin-content" className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
