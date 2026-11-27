"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import styles from "@/app/admin/veiculos/vehicles.module.css";

export function DeleteVehicleButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    if (!window.confirm(`Excluir definitivamente ${name}? O anúncio e as imagens serão removidos. Os contatos recebidos serão preservados, mas perderão o vínculo com este veículo. Esta ação não pode ser desfeita.`)) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/vehicles/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível excluir.");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível excluir.");
    } finally { setLoading(false); }
  }

  return <><button className={styles.delete} onClick={remove} disabled={loading} aria-label={`Excluir ${name}`} title={error || "Excluir"}>{loading ? <span className="spinner" /> : <Trash2 size={17} />}</button>{error && <span role="alert" className={styles.actionError}>{error}</span>}</>;
}
