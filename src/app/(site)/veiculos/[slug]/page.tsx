import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { vehicleName } from "@/lib/format";
import { VehicleDetails } from "@/components/public/vehicle-details";
import { PageSkeleton } from "@/components/public/skeletons";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  await connection();
  const vehicle = await prisma.vehicle.findUnique({ where: { slug }, select: { brand: true, model: true, version: true, description: true, images: { orderBy: [{ isPrimary: "desc" }, { position: "asc" }], take: 1 } } });
  if (!vehicle) notFound();
  const name = vehicleName(vehicle);
  return {
    title: name,
    description: vehicle.description.slice(0, 155),
    alternates: { canonical: `/veiculos/${slug}` },
    openGraph: { title: name, description: vehicle.description.slice(0, 155), images: vehicle.images.map((image) => ({ url: image.url, alt: image.alt })) },
  };
}

export default function VehiclePage({ params }: Props) {
  return <Suspense fallback={<PageSkeleton variant="detail" />}><VehicleDetails params={params} /></Suspense>;
}
