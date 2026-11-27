import { apiError } from "@/lib/api";
import { requireAdmin, requireUser } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validations";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireUser();
    const { id } = await params;
    const category = await prisma.category.findUnique({ where: { id }, select: { id: true } });
    if (!category) return Response.json({ error: "Categoria não encontrada." }, { status: 404 });

    const data = categorySchema.partial().parse(await request.json());
    const updated = await prisma.category.update({
      where: { id },
      data: { ...data, ...(data.name ? { slug: slugify(data.name) || "categoria" } : {}) },
      include: { _count: { select: { vehicles: true } } },
    });
    return Response.json(updated);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    await requireAdmin();
    const { id } = await params;
    const category = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { vehicles: true } } },
    });
    if (!category) return Response.json({ error: "Categoria não encontrada." }, { status: 404 });
    if (category._count.vehicles > 0) {
      return Response.json(
        { error: "Não é possível excluir uma categoria que possui veículos." },
        { status: 409 },
      );
    }

    await prisma.category.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
