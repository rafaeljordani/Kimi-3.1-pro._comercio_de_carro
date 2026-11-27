"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
      <div>
        <p style={{ color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".15em" }}>Algo saiu da rota</p>
        <h1 style={{ fontSize: "clamp(2rem, 6vw, 4rem)" }}>Não foi possível carregar esta página.</h1>
        <p style={{ color: "var(--muted)" }}>Tente novamente. Se o problema persistir, volte mais tarde.</p>
        <button onClick={reset} style={{ border: 0, borderRadius: 99, padding: "14px 24px", background: "var(--ink)", color: "white" }}>Tentar novamente</button>
      </div>
    </main>
  );
}
