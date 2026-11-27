import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";
import styles from "./login.module.css";

export const metadata: Metadata = { title: "Acesso administrativo", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getSession()) redirect("/admin");
  const { next } = await searchParams;
  const destination = typeof next === "string" && next.startsWith("/admin") ? next : "/admin";
  const demo = process.env.NODE_ENV !== "production";

  return (
    <main className={styles.page}>
      <section className={styles.visual}>
        <Link href="/" className={styles.back}><ArrowLeft size={17} /> Voltar ao site</Link>
        <div className={styles.visualContent}>
          <span className={styles.eyebrow}>VÉRTICE / ADMIN</span>
          <h1>Gestão à altura<br />do seu estoque.</h1>
          <p>Veículos, imagens, categorias e oportunidades em um só lugar.</p>
        </div>
        <div className={styles.secure}><ShieldCheck size={18} /> Sessão protegida e dados persistidos com segurança.</div>
      </section>
      <section className={styles.formSide}>
        <div className={styles.formWrap}>
          <span className={styles.mobileLogo}>VÉRTICE <small>ADMIN</small></span>
          <p className={styles.kicker}>ÁREA RESTRITA</p>
          <h2>Bem-vindo de volta.</h2>
          <p className={styles.intro}>Use suas credenciais para acessar o painel.</p>
          <LoginForm next={destination} defaultEmail={demo ? process.env.ADMIN_EMAIL : ""} />
          {demo && <div className={styles.demo}><strong>Acesso local de demonstração</strong><span>E-mail: {process.env.ADMIN_EMAIL}</span><span>Senha: {process.env.ADMIN_PASSWORD}</span><small>Altere essas credenciais antes de publicar.</small></div>}
        </div>
      </section>
    </main>
  );
}
