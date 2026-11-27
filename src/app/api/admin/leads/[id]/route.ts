import { z } from "zod";
import { apiError } from "@/lib/api";
import { requireAdmin, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type Context = { params: Promise<{ id: string }> };
const vehicle = { select: { brand: true, model: true } };

export async function PATCH(request: Request, { params }: Context) {
  try {
    await requireUser();
    const { id } = await params;
    const { status } = z.object({ status: z.enum(["NEW", "READ", "ARCHIVED"]) }).parse(await request.json());
    const lead = await prisma.lead.findUnique({ where: { id }, select: { id: true } });
    if (!lead) return Response.json({ error: "Lead não encontrado." }, { status: 404 });

    const updated = await prisma.lead.update({ where: { id }, data: { status }, include: { vehicle } });
    return Response.json(updated);
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  try {
    await requireAdmin();
    const { id } = await params;
    const lead = await prisma.lead.findUnique({ where: { id }, select: { id: true } });
    if (!lead) return Response.json({ error: "Lead não encontrado." }, { status: 404 });

    await prisma.lead.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
