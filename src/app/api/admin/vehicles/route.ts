import { randomUUID } from "node:crypto";
import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { vehicleSchema } from "@/lib/validations";

const include = { category: true, images: { orderBy: { position: "asc" as const } } };

export async function GET(request: Request) {
  void request.url;
  try {
    await requireUser();
    const vehicles = await prisma.vehicle.findMany({ include, orderBy: { updatedAt: "desc" } });
    return Response.json(vehicles);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireUser();
    const data = vehicleSchema.parse(await request.json());
    const category = await prisma.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
    if (!category) return Response.json({ error: "Categoria não encontrada." }, { status: 400 });

    const baseSlug = slugify(`${data.brand} ${data.model} ${data.version}`) || "veiculo";
    let slug = baseSlug;
    if (await prisma.vehicle.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${baseSlug}-${randomUUID().slice(0, 8)}`;
    }

    const vehicle = await prisma.vehicle.create({ data: { ...data, slug }, include });
    return Response.json(vehicle, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
