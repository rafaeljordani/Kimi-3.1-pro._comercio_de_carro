import { z } from "zod";
import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { removeImage } from "@/lib/uploads";

type Context = { params: Promise<{ id: string; imageId: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireUser();
    const { id, imageId } = await params;
    z.object({ isPrimary: z.literal(true) }).parse(await request.json());
    const image = await prisma.vehicleImage.findFirst({ where: { id: imageId, vehicleId: id } });
    if (!image) return Response.json({ error: "Imagem não encontrada." }, { status: 404 });

    const [, updated] = await prisma.$transaction([
      prisma.vehicleImage.updateMany({ where: { vehicleId: id }, data: { isPrimary: false } }),
      prisma.vehicleImage.update({ where: { id: imageId }, data: { isPrimary: true } }),
    ]);
    return Response.json(updated);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    await requireUser();
    const { id, imageId } = await params;
    const image = await prisma.vehicleImage.findFirst({ where: { id: imageId, vehicleId: id } });
    if (!image) return Response.json({ error: "Imagem não encontrada." }, { status: 404 });

    await prisma.$transaction(async (tx) => {
      await tx.vehicleImage.delete({ where: { id: imageId } });
      if (image.isPrimary) {
        const next = await tx.vehicleImage.findFirst({
          where: { vehicleId: id },
          orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        });
        if (next) await tx.vehicleImage.update({ where: { id: next.id }, data: { isPrimary: true } });
      }
    });
    await removeImage(image.url);
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
