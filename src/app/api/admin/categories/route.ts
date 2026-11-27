import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { categorySchema } from "@/lib/validations";

export async function GET(request: Request) {
  void request.url;
  try {
    await requireUser();
    const categories = await prisma.category.findMany({
      include: { _count: { select: { vehicles: true } } },
      orderBy: { name: "asc" },
    });
    return Response.json(categories);
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireUser();
    const data = categorySchema.parse(await request.json());
    const category = await prisma.category.create({
      data: { ...data, slug: slugify(data.name) || "categoria" },
      include: { _count: { select: { vehicles: true } } },
    });
    return Response.json(category, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
