export default function Loading() {
  return <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, background: "var(--paper)", color: "var(--muted)" }} aria-label="Carregando página"><span className="spinner" /><span>Carregando experiência…</span></main>;
}
