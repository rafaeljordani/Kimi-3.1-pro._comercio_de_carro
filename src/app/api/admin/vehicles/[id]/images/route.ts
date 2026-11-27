import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { removeImage, saveImage } from "@/lib/uploads";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Context) {
  try {
    await requireUser();
    const { id } = await params;
    const vehicle = await prisma.vehicle.findUnique({
      where: { id },
      include: {
        images: { orderBy: { position: "desc" }, take: 1 },
        _count: { select: { images: true } },
      },
    });
    if (!vehicle) return Response.json({ error: "Veículo não encontrado." }, { status: 404 });

    const formData = await request.formData();
    const entries = [...formData.getAll("files"), ...formData.getAll("file")];
    if (!entries.length) return Response.json({ error: "Envie ao menos uma imagem." }, { status: 400 });
    if (entries.some((entry) => !(entry instanceof File))) {
      return Response.json({ error: "Os arquivos enviados são inválidos." }, { status: 400 });
    }
    if (entries.length > 8) {
      return Response.json({ error: "Envie no máximo 8 imagens por vez." }, { status: 400 });
    }
    if (vehicle._count.images + entries.length > 12) {
      return Response.json({ error: "Cada veículo pode ter no máximo 12 imagens." }, { status: 400 });
    }

    const files = entries as File[];
    const urls: string[] = [];
    try {
      for (const file of files) urls.push(await saveImage(file));
      const firstPosition = (vehicle.images[0]?.position ?? -1) + 1;
      const hasImages = vehicle._count.images > 0;
      const alt = `${vehicle.brand} ${vehicle.model}${vehicle.version ? ` ${vehicle.version}` : ""}`;
      const images = await prisma.$transaction(
        urls.map((url, index) => prisma.vehicleImage.create({
          data: {
            url,
            alt,
            vehicleId: id,
            position: firstPosition + index,
            isPrimary: !hasImages && index === 0,
          },
        })),
      );
      return Response.json(images, { status: 201 });
    } catch (error) {
      await Promise.all(urls.map(removeImage));
      throw error;
    }
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message === "Formato inválido. Use JPG, PNG ou WebP." ||
        error.message === "Cada imagem deve ter no máximo 5 MB.")
    ) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    return apiError(error);
  }
}
