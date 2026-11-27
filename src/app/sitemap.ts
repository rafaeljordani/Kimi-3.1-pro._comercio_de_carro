import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const vehicles = await prisma.vehicle.findMany({ select: { slug: true, updatedAt: true }, orderBy: { updatedAt: "desc" } });
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();
  const pages = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/veiculos", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/sobre", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/contato", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/privacidade", priority: 0.3, changeFrequency: "yearly" as const },
  ];
  return [
    ...pages.map((page) => ({ url: `${baseUrl}${page.path}`, lastModified: now, changeFrequency: page.changeFrequency, priority: page.priority })),
    ...vehicles.map((vehicle) => ({ url: `${baseUrl}/veiculos/${vehicle.slug}`, lastModified: vehicle.updatedAt, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
