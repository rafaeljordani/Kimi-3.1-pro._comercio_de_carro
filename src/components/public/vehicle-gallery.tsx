"use client";

import Image from "next/image";
import { useState } from "react";
import { CarFront, ChevronLeft, ChevronRight } from "lucide-react";
import type { VehicleImage } from "@prisma/client";
import styles from "./vehicle-gallery.module.css";

export function VehicleGallery({ images, name }: { images: VehicleImage[]; name: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index];

  function move(direction: number) {
    setIndex((value) => (value + direction + images.length) % images.length);
  }

  if (!current) {
    return <div className={styles.empty}><CarFront size={64} aria-hidden="true" /><p>Nenhuma imagem cadastrada para {name}.</p></div>;
  }

  return (
    <div
      className={styles.gallery}
      role="group"
      aria-roledescription="galeria"
      aria-label={`Fotos de ${name}`}
      tabIndex={0}
      onKeyDown={(event) => {
        if (images.length < 2) return;
        if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
        if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
      }}
    >
      <div className={styles.main}>
        <Image src={current.url} alt={current.alt || `${name} — imagem ${index + 1}`} fill sizes="(max-width: 900px) 100vw, 62vw" loading="eager" fetchPriority="high" />
        <span className={styles.counter}>{String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}</span>
        {images.length > 1 && (
          <div className={styles.controls}>
            <button type="button" onClick={() => move(-1)} aria-label="Imagem anterior"><ChevronLeft aria-hidden="true" /></button>
            <button type="button" onClick={() => move(1)} aria-label="Próxima imagem"><ChevronRight aria-hidden="true" /></button>
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite">Imagem {index + 1} de {images.length}: {current.alt}</p>
      {images.length > 1 && (
        <div className={styles.thumbs} aria-label="Selecionar imagem">
          {images.map((image, imageIndex) => (
            <button
              type="button"
              key={image.id}
              className={imageIndex === index ? styles.active : ""}
              aria-label={`Exibir imagem ${imageIndex + 1} de ${images.length}`}
              aria-pressed={imageIndex === index}
              onClick={() => setIndex(imageIndex)}
            >
              <Image src={image.url} alt="" fill sizes="110px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
