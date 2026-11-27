"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import ui from "./ui.module.css";
import styles from "./lead-form.module.css";

type LeadFormProps = {
  type?: "CONTACT" | "PROPOSAL";
  vehicleId?: string;
  vehicleName?: string;
  defaultMessage?: string;
  submitLabel?: string;
};

type FormStatus = { state: "idle" | "submitting" | "success" | "error"; message?: string };

export function LeadForm({ type = "CONTACT", vehicleId, vehicleName, defaultMessage = "", submitLabel = "Enviar mensagem" }: LeadFormProps) {
  const id = useId();
  const [status, setStatus] = useState<FormStatus>({ state: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus({ state: "submitting" });

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          message: data.get("message"),
          website: data.get("website"),
          type,
          ...(vehicleId ? { vehicleId } : {}),
        }),
      });
      const payload = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Não foi possível registrar sua mensagem.");
      form.reset();
      setStatus({ state: "success", message: "Mensagem registrada nesta demonstração. Nenhum atendimento comercial real será iniciado." });
    } catch (error) {
      setStatus({ state: "error", message: error instanceof Error ? error.message : "Falha de conexão. Tente novamente." });
    }
  }

  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <input type="hidden" name="type" value={type} />
      {vehicleId && <input type="hidden" name="vehicleId" value={vehicleId} />}
      {vehicleName && <p className={styles.context}>Referência: <strong>{vehicleName}</strong></p>}
      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor={`${id}-name`}>Nome <span aria-hidden="true">*</span></label>
          <input id={`${id}-name`} name="name" autoComplete="name" required maxLength={100} placeholder="Como podemos chamar você?" />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-phone`}>Telefone com DDD <span aria-hidden="true">*</span></label>
          <input id={`${id}-phone`} name="phone" type="tel" inputMode="tel" autoComplete="tel" required minLength={10} maxLength={30} placeholder="(11) 99999-9999" />
        </div>
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-email`}>E-mail <span>(opcional)</span></label>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" maxLength={160} placeholder="voce@exemplo.com" />
      </div>
      <div className={styles.field}>
        <label htmlFor={`${id}-message`}>{type === "PROPOSAL" ? "Mensagem ou proposta" : "Mensagem"} <span aria-hidden="true">*</span></label>
        <textarea id={`${id}-message`} name="message" required maxLength={3000} rows={6} defaultValue={defaultMessage} placeholder={type === "PROPOSAL" ? "Descreva sua proposta ou dúvida sobre este veículo." : "Escreva sua mensagem para testar o formulário."} />
      </div>
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className={styles.submitRow}>
        <button className={`${ui.button} ${ui.buttonAccent}`} type="submit" disabled={status.state === "submitting"}>
          {status.state === "submitting" ? <><span className="spinner" aria-hidden="true" /> Enviando…</> : <>{submitLabel} <ArrowRight size={17} aria-hidden="true" /></>}
        </button>
        <p>Ao enviar, você testa o registro de um lead. Evite dados pessoais reais. Leia a <Link href="/privacidade">política de privacidade</Link>.</p>
      </div>
      <div className={styles.status} aria-live="polite" aria-atomic="true">
        {status.state === "success" && <p className={styles.success} role="status"><CheckCircle2 size={19} aria-hidden="true" />{status.message}</p>}
        {status.state === "error" && <p className={styles.error} role="alert">{status.message}</p>}
      </div>
    </form>
  );
}
