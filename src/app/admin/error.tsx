"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return <section style={{ padding: 40, textAlign: "center" }}><h1>Não foi possível carregar o painel.</h1><p>Verifique os dados e tente novamente.</p><button onClick={reset} style={{ padding: "12px 20px", border: 0, borderRadius: 8, background: "var(--ink)", color: "white" }}>Tentar novamente</button></section>;
}
