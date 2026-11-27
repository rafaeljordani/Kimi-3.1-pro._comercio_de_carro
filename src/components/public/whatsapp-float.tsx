import { MessageCircle } from "lucide-react";
import { whatsappUrl } from "@/lib/format";
import styles from "./whatsapp-float.module.css";

export function WhatsAppFloat() {
  const href = whatsappUrl("Olá! Estou navegando na demonstração Vértice Motors e quero conversar sobre o catálogo fictício.");
  return (
    <a className={styles.float} href={href} target="_blank" rel="noopener noreferrer" aria-label="Abrir conversa de demonstração no WhatsApp">
      <MessageCircle size={22} aria-hidden="true" />
      <span>WhatsApp</span>
    </a>
  );
}
