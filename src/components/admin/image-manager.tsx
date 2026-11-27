"use client";

import Image from "next/image";
import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ImagePlus, Star, Trash2, Upload } from "lucide-react";
import type { VehicleImage } from "@prisma/client";
import styles from "@/app/admin/veiculos/form.module.css";

export function ImageManager({ vehicleId, vehicleName, images }: { vehicleId: string; vehicleName: string; images: VehicleImage[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function request(url: string, options: RequestInit, action: string) {
    setPending(action);
    setMessage(null);
    try {
      const response = await fetch(url, options);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Não foi possível atualizar as imagens.");
      router.refresh();
      return true;
    } catch (reason) {
      setMessage({ type: "error", text: reason instanceof Error ? reason.message : "Não foi possível atualizar as imagens." });
      return false;
    } finally { setPending(""); }
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const files = inputRef.current?.files;
    if (!files?.length) { setMessage({ type: "error", text: "Selecione ao menos uma imagem." }); return; }
    const data = new FormData();
    Array.from(files).forEach((file) => data.append("files", file));
    if (await request(`/api/admin/vehicles/${vehicleId}/images`, { method: "POST", body: data }, "upload")) {
      form.reset();
      setMessage({ type: "success", text: "Imagens enviadas e salvas." });
    }
  }

  async function remove(image: VehicleImage) {
    if (!window.confirm("Excluir esta imagem definitivamente?")) return;
    if (await request(`/api/admin/vehicles/${vehicleId}/images/${image.id}`, { method: "DELETE" }, image.id)) setMessage({ type: "success", text: "Imagem excluída." });
  }

  return <section className={styles.imageSection} aria-labelledby="images-title">
    <div className={styles.imageHeader}><div><span className={styles.imageEyebrow}>GALERIA DO ANÚNCIO</span><h2 id="images-title">Fotos do veículo</h2><p>JPG, PNG ou WebP · até 5 MB por imagem · máximo de 12 fotos.</p></div><span>{images.length}/12</span></div>
    <form onSubmit={upload} className={styles.uploadBox}>
      <ImagePlus size={30} />
      <div><strong>Adicione novas perspectivas</strong><p>Selecione várias fotos de uma vez. A primeira enviada será a capa se ainda não houver uma.</p></div>
      <label className={styles.fileButton}><Upload size={16} /> Escolher fotos<input ref={inputRef} type="file" name="files" accept="image/jpeg,image/png,image/webp" multiple required disabled={images.length >= 12 || pending === "upload"} /></label>
      <button type="submit" disabled={images.length >= 12 || pending === "upload"}>{pending === "upload" ? <><span className="spinner" /> Enviando…</> : "Enviar"}</button>
    </form>
    {message && <p role={message.type === "error" ? "alert" : "status"} className={message.type === "error" ? styles.error : styles.success}>{message.text}</p>}
    {images.length ? <div className={styles.imageGrid}>{images.map((image) => <article key={image.id} className={styles.imageCard}>
      <Image src={image.url} alt={image.alt || vehicleName} width={400} height={260} unoptimized={image.url.startsWith("/uploads/")} />
      {image.isPrimary && <span className={styles.cover}><Star size={12} fill="currentColor" /> Foto principal</span>}
      <div className={styles.imageActions}><button type="button" disabled={image.isPrimary || Boolean(pending)} onClick={() => request(`/api/admin/vehicles/${vehicleId}/images/${image.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isPrimary: true }) }, image.id)}>{image.isPrimary ? <><Check size={14} /> Capa atual</> : <><Star size={14} /> Definir capa</>}</button><button type="button" className={styles.removeImage} disabled={Boolean(pending)} onClick={() => remove(image)} aria-label="Excluir imagem">{pending === image.id ? <span className="spinner" /> : <Trash2 size={15} />}</button></div>
    </article>)}</div> : <p className={styles.noImages}>Nenhuma foto cadastrada. Anúncios sem imagem exibem um espaço reservado no catálogo.</p>}
  </section>;
}
