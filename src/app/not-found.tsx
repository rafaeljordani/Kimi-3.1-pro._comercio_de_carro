import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "var(--ink)", color: "white", textAlign: "center" }}>
      <div>
        <p style={{ color: "var(--accent)", fontSize: 13, fontWeight: 800, letterSpacing: ".2em", textTransform: "uppercase" }}>Erro 404</p>
        <h1 style={{ fontSize: "clamp(3rem, 10vw, 7rem)", marginBottom: 12 }}>Fora de rota.</h1>
        <p style={{ color: "#b7bcb5", marginBottom: 32 }}>A página que você procura não existe ou foi movida.</p>
        <Link href="/" style={{ display: "inline-block", padding: "14px 24px", borderRadius: 99, background: "var(--accent)", color: "var(--ink)", fontWeight: 800 }}>Voltar ao início</Link>
      </div>
    </main>
  );
}
