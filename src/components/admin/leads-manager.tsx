"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArrowUpRight, CarFront, Check, Inbox, Mail, MessageSquareText, Phone, RotateCcw, Trash2 } from "lucide-react";
import styles from "@/app/admin/leads/leads.module.css";

type Lead = { id: string; name: string; email: string; phone: string; message: string; type: string; status: string; createdAt: string; vehicle: { brand: string; model: string; version: string; slug: string } | null };
const filters = [{ value: "ALL", label: "Todos" }, { value: "NEW", label: "Novos" }, { value: "READ", label: "Lidos" }, { value: "ARCHIVED", label: "Arquivados" }];

export function LeadsManager({ leads, canDelete }: { leads: Lead[]; canDelete: boolean }) {
  const router = useRouter();
  const [filter, setFilter] = useState("ALL");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const visible = filter === "ALL" ? leads : leads.filter((lead) => lead.status === filter);

  async function update(id: string, status: string) {
    setPending(id);
    setError("");
    try {
      const response = await fetch(`/api/admin/leads/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível atualizar.");
      router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível atualizar."); }
    finally { setPending(""); }
  }

  async function remove(lead: Lead) {
    if (!window.confirm(`Excluir definitivamente o contato de ${lead.name}? Esta ação não pode ser desfeita.`)) return;
    setPending(lead.id);
    setError("");
    try {
      const response = await fetch(`/api/admin/leads/${lead.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível excluir.");
      router.refresh();
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Não foi possível excluir."); }
    finally { setPending(""); }
  }

  return <>
    <div className={styles.toolbar}><div className={styles.filters} role="group" aria-label="Filtrar contatos">{filters.map((item) => <button key={item.value} className={filter === item.value ? styles.active : ""} aria-pressed={filter === item.value} onClick={() => setFilter(item.value)}>{item.label}<span>{item.value === "ALL" ? leads.length : leads.filter((lead) => lead.status === item.value).length}</span></button>)}</div><span className={styles.result}>{visible.length} {visible.length === 1 ? "mensagem" : "mensagens"}</span></div>
    {error && <p className={styles.error} role="alert">{error}</p>}
    {visible.length ? <div className={styles.list}>{visible.map((lead) => <article key={lead.id} className={`${styles.lead} ${lead.status === "NEW" ? styles.unread : ""}`}>
      <div className={styles.leadTop}><span className={styles.avatar}>{lead.name.charAt(0).toUpperCase()}</span><div className={styles.identity}><div><h2>{lead.name}</h2>{lead.status === "NEW" && <span className={styles.newBadge}>NOVO</span>}<span className={styles.type}>{lead.type === "PROPOSAL" ? "Proposta" : "Contato geral"}</span></div><time dateTime={lead.createdAt}>{new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(lead.createdAt))}</time></div><div className={styles.statusActions}>{lead.status === "NEW" && <button onClick={() => update(lead.id, "READ")} disabled={pending === lead.id}><Check size={14} /> Marcar como lido</button>}{lead.status !== "ARCHIVED" ? <button onClick={() => update(lead.id, "ARCHIVED")} disabled={pending === lead.id}><Archive size={14} /> Arquivar</button> : <button onClick={() => update(lead.id, "READ")} disabled={pending === lead.id}><RotateCcw size={14} /> Reabrir</button>}{canDelete && <button className={styles.deleteLead} onClick={() => remove(lead)} disabled={pending === lead.id} aria-label={`Excluir contato de ${lead.name}`} title="Excluir contato"><Trash2 size={14} /></button>}</div></div>
      <div className={styles.contactLinks}><a href={`tel:${lead.phone.replace(/\D/g, "")}`}><Phone size={14} /> {lead.phone}</a>{lead.email && <a href={`mailto:${lead.email}`}><Mail size={14} /> {lead.email}</a>}</div>
      {lead.vehicle && <Link href={`/veiculos/${lead.vehicle.slug}`} target="_blank" className={styles.vehicle}><CarFront size={17} /><span>Interesse: <strong>{lead.vehicle.brand} {lead.vehicle.model} {lead.vehicle.version}</strong></span><ArrowUpRight size={15} /></Link>}
      <details className={styles.message}><summary><MessageSquareText size={15} /> Ler mensagem</summary><p>{lead.message}</p></details>
      {pending === lead.id && <span className={styles.updating}><span className="spinner" /> Atualizando…</span>}
    </article>)}</div> : <div className={styles.empty}><Inbox size={38} /><h2>{leads.length ? "Nenhuma mensagem neste filtro." : "Caixa de entrada vazia."}</h2><p>{leads.length ? "Selecione outro filtro para ver os contatos." : "Os formulários de contato e proposta do site alimentam esta área automaticamente."}</p></div>}
  </>;
}
