import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import styles from "./home.module.css";

export async function HomeMetrics() {
  await connection();
  const [available, categories, brands] = await Promise.all([
    prisma.vehicle.count({ where: { status: "AVAILABLE" } }),
    prisma.category.count(),
    prisma.vehicle.findMany({ where: { status: "AVAILABLE" }, distinct: ["brand"], select: { brand: true } }),
  ]);

  return (
    <dl className={styles.metrics}>
      <div><dt>{String(available).padStart(2, "0")}</dt><dd>veículos disponíveis</dd></div>
      <div><dt>{String(brands.length).padStart(2, "0")}</dt><dd>marcas no catálogo</dd></div>
      <div><dt>{String(categories).padStart(2, "0")}</dt><dd>categorias para explorar</dd></div>
    </dl>
  );
}
