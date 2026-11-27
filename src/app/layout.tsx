import type { Metadata, Viewport } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "Vértice Motors | Automóveis extraordinários", template: "%s | Vértice Motors" },
  description: "Plataforma demonstrativa de compra e venda de veículos selecionados.",
  openGraph: {
    title: "Vértice Motors",
    description: "Automóveis extraordinários. Escolhas sem pressa.",
    type: "website",
    locale: "pt_BR",
    images: [{ url: "/images/vehicles/porsche.jpg", width: 1600, height: 1067, alt: "Automóvel esportivo em uma estrada" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#111311", colorScheme: "light" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${manrope.variable} ${spaceGrotesk.variable}`}>
      <body>{children}</body>
    </html>
  );
}
