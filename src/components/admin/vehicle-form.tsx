"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import type { Category, Vehicle } from "@prisma/client";
import { FUELS, TRANSMISSIONS } from "@/lib/constants";
import styles from "@/app/admin/veiculos/form.module.css";

export function VehicleForm({ categories, vehicle }: { categories: Category[]; vehicle?: Vehicle }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    const form = new FormData(event.currentTarget);
    const price = Number(form.get("price"));
    const payload = {
      brand: form.get("brand"), model: form.get("model"), version: form.get("version"),
      yearFab: Number(form.get("yearFab")), yearModel: Number(form.get("yearModel")),
      mileage: Number(form.get("mileage")), priceCents: Math.round(price * 100),
      transmission: form.get("transmission"), fuel: form.get("fuel"), color: form.get("color"),
      description: form.get("description"), optionals: form.get("optionals"), engine: form.get("engine"),
      power: form.get("power"), doors: Number(form.get("doors")), location: form.get("location"),
      categoryId: form.get("categoryId"), status: form.get("status"), featured: form.get("featured") === "on",
    };
    try {
      const response = await fetch(vehicle ? `/api/admin/vehicles/${vehicle.id}` : "/api/admin/vehicles", {
        method: vehicle ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível salvar o veículo.");
      if (!vehicle) {
        const created = result.vehicle ?? result.data ?? result;
        if (!created.id) throw new Error("Veículo salvo, mas o retorno foi inválido.");
        router.push(`/admin/veiculos/${created.id}/editar?criado=1`);
      } else {
        setMessage({ type: "success", text: "Alterações salvas no banco de dados." });
        router.refresh();
      }
    } catch (reason) {
      setMessage({ type: "error", text: reason instanceof Error ? reason.message : "Não foi possível salvar." });
    } finally { setLoading(false); }
  }

  return <form onSubmit={submit} className={styles.form}>
    <section className={styles.section}>
      <div className={styles.sectionTitle}><span>01</span><div><h2>Identificação</h2><p>Como o veículo será apresentado no catálogo.</p></div></div>
      <div className={styles.grid}>
        <label>Marca *<input name="brand" required maxLength={60} defaultValue={vehicle?.brand} placeholder="Ex.: BMW" /></label>
        <label>Modelo *<input name="model" required maxLength={80} defaultValue={vehicle?.model} placeholder="Ex.: 320i" /></label>
        <label>Versão<input name="version" maxLength={100} defaultValue={vehicle?.version} placeholder="Ex.: M Sport" /></label>
        <label>Categoria *<select name="categoryId" required defaultValue={vehicle?.categoryId ?? ""}><option value="" disabled>Selecione</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label className={styles.span2}>Localização *<input name="location" required maxLength={120} defaultValue={vehicle?.location ?? "São Paulo/SP"} placeholder="Cidade/UF" /></label>
      </div>
    </section>
    <section className={styles.section}>
      <div className={styles.sectionTitle}><span>02</span><div><h2>Preço e estoque</h2><p>Informações comerciais e situação do anúncio.</p></div></div>
      <div className={styles.grid}>
        <label>Preço (R$) *<input name="price" type="number" min="0.01" step="0.01" required defaultValue={vehicle ? vehicle.priceCents / 100 : ""} placeholder="159900.00" /></label>
        <label>Situação *<select name="status" defaultValue={vehicle?.status ?? "AVAILABLE"}><option value="AVAILABLE">Disponível</option><option value="SOLD">Vendido</option></select></label>
        <label>Ano fabricação *<input name="yearFab" type="number" min="1950" max="2100" required defaultValue={vehicle?.yearFab ?? new Date().getFullYear()} /></label>
        <label>Ano modelo *<input name="yearModel" type="number" min="1950" max="2100" required defaultValue={vehicle?.yearModel ?? new Date().getFullYear()} /></label>
        <label>Quilometragem (km) *<input name="mileage" type="number" min="0" max="2000000" step="1" required defaultValue={vehicle?.mileage ?? 0} /></label>
        <label className={styles.checkbox}><input name="featured" type="checkbox" defaultChecked={vehicle?.featured} /><span><strong>Destacar na página inicial</strong><small>Exibe este veículo na seleção principal.</small></span></label>
      </div>
    </section>
    <section className={styles.section}>
      <div className={styles.sectionTitle}><span>03</span><div><h2>Ficha técnica</h2><p>Detalhes que ajudam na decisão de compra.</p></div></div>
      <div className={styles.grid}>
        <label>Câmbio *<select name="transmission" required defaultValue={vehicle?.transmission ?? ""}><option value="" disabled>Selecione</option>{TRANSMISSIONS.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Combustível *<select name="fuel" required defaultValue={vehicle?.fuel ?? ""}><option value="" disabled>Selecione</option>{FUELS.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label>Cor *<input name="color" required maxLength={40} defaultValue={vehicle?.color} placeholder="Ex.: Cinza" /></label>
        <label>Portas *<input name="doors" type="number" min="2" max="8" required defaultValue={vehicle?.doors ?? 4} /></label>
        <label>Motor<input name="engine" maxLength={80} defaultValue={vehicle?.engine} placeholder="Ex.: 2.0 Turbo" /></label>
        <label>Potência<input name="power" maxLength={80} defaultValue={vehicle?.power} placeholder="Ex.: 184 cv" /></label>
      </div>
    </section>
    <section className={styles.section}>
      <div className={styles.sectionTitle}><span>04</span><div><h2>Descrição e opcionais</h2><p>Conte o que torna este exemplar especial.</p></div></div>
      <div className={styles.grid}>
        <label className={styles.full}>Descrição detalhada *<textarea name="description" required maxLength={5000} rows={6} defaultValue={vehicle?.description} placeholder="Descreva procedência, conservação e características do veículo." /></label>
        <label className={styles.full}>Opcionais<textarea name="optionals" maxLength={3000} rows={6} defaultValue={vehicle?.optionals} placeholder={"Um item por linha\nEx.: Teto solar\nCâmera 360°"} /><small>Informe um opcional por linha.</small></label>
      </div>
    </section>
    {message && <p role={message.type === "error" ? "alert" : "status"} className={message.type === "error" ? styles.error : styles.success}>{message.text}</p>}
    <div className={styles.submitBar}><p>* Campos obrigatórios. Os dados serão validados novamente no servidor.</p><button type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Salvando…</> : <><Save size={17} /> {vehicle ? "Salvar alterações" : "Salvar e adicionar fotos"}</>}</button></div>
  </form>;
}
