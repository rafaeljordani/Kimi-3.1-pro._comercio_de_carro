"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { CarFront, Check, Pencil, Plus, Tags, Trash2, X } from "lucide-react";
import type { Category } from "@prisma/client";
import styles from "@/app/admin/categorias/categories.module.css";

type CategoryWithCount = Category & { _count: { vehicles: number } };

export function CategoriesManager({ categories, canDelete }: { categories: CategoryWithCount[]; canDelete: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  async function send(url: string, method: string, body?: object) {
    setLoading(true);
    setMessage(null);
    try {
      const response = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível concluir a operação.");
      router.refresh();
      return true;
    } catch (reason) {
      setMessage({ type: "error", text: reason instanceof Error ? reason.message : "Não foi possível concluir a operação." });
      return false;
    } finally { setLoading(false); }
  }

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (await send("/api/admin/categories", "POST", { name: data.get("name"), description: data.get("description") })) {
      form.reset();
      setMessage({ type: "success", text: "Categoria criada." });
    }
  }

  async function update(event: FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (await send(`/api/admin/categories/${id}`, "PATCH", { name: data.get("name"), description: data.get("description") })) {
      setEditing(null);
      setMessage({ type: "success", text: "Categoria atualizada." });
    }
  }

  async function remove(category: CategoryWithCount) {
    if (!window.confirm(`Excluir a categoria ${category.name}?`)) return;
    if (await send(`/api/admin/categories/${category.id}`, "DELETE")) setMessage({ type: "success", text: "Categoria excluída." });
  }

  return <div className={styles.layout}>
    <section className={styles.createPanel}>
      <span className={styles.icon}><Plus size={21} /></span><h2>Nova categoria</h2><p>Crie uma opção para classificar os próximos anúncios.</p>
      <form onSubmit={create}><label>Nome *<input name="name" required maxLength={60} placeholder="Ex.: Conversíveis" /></label><label>Descrição<textarea name="description" maxLength={240} rows={4} placeholder="Uma descrição curta e objetiva." /></label><button type="submit" disabled={loading}>{loading ? <span className="spinner" /> : <Plus size={16} />} Adicionar categoria</button></form>
      {message && <p role={message.type === "error" ? "alert" : "status"} className={message.type === "error" ? styles.error : styles.success}>{message.text}</p>}
    </section>
    <section className={styles.listPanel}>
      <div className={styles.listHeader}><Tags size={19} /><h2>Categorias cadastradas</h2><span>{categories.length}</span></div>
      {categories.length ? <div className={styles.list}>{categories.map((category) => editing === category.id ? <form className={styles.editForm} key={category.id} onSubmit={(event) => update(event, category.id)}><div><input name="name" aria-label="Nome da categoria" required maxLength={60} defaultValue={category.name} /><input name="description" aria-label="Descrição da categoria" maxLength={240} defaultValue={category.description} placeholder="Descrição" /></div><button type="submit" disabled={loading} aria-label="Salvar categoria"><Check size={17} /></button><button type="button" onClick={() => setEditing(null)} aria-label="Cancelar edição"><X size={17} /></button></form> : <article key={category.id} className={styles.category}><span className={styles.categoryIcon}><CarFront size={20} /></span><div><h3>{category.name}</h3><p>{category.description || "Sem descrição"}</p><small>{category._count.vehicles} {category._count.vehicles === 1 ? "veículo vinculado" : "veículos vinculados"}</small></div><div className={styles.actions}><button onClick={() => setEditing(category.id)} aria-label={`Editar ${category.name}`}><Pencil size={16} /></button>{canDelete && <button onClick={() => remove(category)} disabled={loading || category._count.vehicles > 0} title={category._count.vehicles ? "Remova ou mova os veículos antes de excluir" : "Excluir categoria"} aria-label={`Excluir ${category.name}`}><Trash2 size={16} /></button>}</div></article>)}</div> : <p className={styles.empty}>Nenhuma categoria cadastrada.</p>}
      <p className={styles.hint}>Categorias com veículos vinculados não podem ser excluídas. Isso preserva a integridade do estoque.</p>
    </section>
  </div>;
}
