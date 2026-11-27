import { apiError } from "@/lib/api";
import { requireAdmin, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { removeImage } from "@/lib/uploads";
import { vehicleSchema } from "@/lib/validations";

const include = { category: true, images: { orderBy: { position: "asc" as const } } };
type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  void request.url;
  try {
    await requireUser();
    const { id } = await params;
    const vehicle = await prisma.vehicle.findUnique({ where: { id }, include });
    if (!vehicle) return Response.json({ error: "Veículo não encontrado." }, { status: 404 });
    return Response.json(vehicle);
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireUser();
    const { id } = await params;
    const vehicle = await prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) return Response.json({ error: "Veículo não encontrado." }, { status: 404 });

    const body: unknown = await request.json();
    if (body === null || typeof body !== "object" || Array.isArray(body)) {
      return Response.json({ error: "JSON inválido." }, { status: 400 });
    }
    const data = vehicleSchema.parse({ ...vehicle, ...body });
    const category = await prisma.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
    if (!category) return Response.json({ error: "Categoria não encontrada." }, { status: 400 });

    const updated = await prisma.vehicle.update({ where: { id }, data, include });
    return Response.json(updated);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    await requireAdmin();
    const { id } = await params;
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      select: { images: { select: { url: true } } },
    });
    if (!vehicle) return Response.json({ error: "Veículo não encontrado." }, { status: 404 });

    await prisma.vehicle.delete({ where: { id } });
    await Promise.all(vehicle.images.map((image) => removeImage(image.url)));
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
