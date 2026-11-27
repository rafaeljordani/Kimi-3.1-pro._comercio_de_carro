"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import styles from "@/app/login/login.module.css";

export function LoginForm({ next, defaultEmail }: { next: string; defaultEmail?: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), password: data.get("password") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível entrar.");
      router.replace(next);
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível entrar.");
      setLoading(false);
    }
  }

  return <form onSubmit={submit} className={styles.form}>
    <label>E-mail<input type="email" name="email" autoComplete="username" required placeholder="voce@empresa.com" defaultValue={defaultEmail} /></label>
    <label>Senha<input type="password" name="password" autoComplete="current-password" required placeholder="Sua senha" /></label>
    {error && <p className={styles.error} role="alert">{error}</p>}
    <button type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Verificando…</> : <>Acessar painel <ArrowRight size={18} /></>}</button>
  </form>;
}
