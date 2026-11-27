import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  void request.url;
  try {
    await requireUser();
    const leads = await prisma.lead.findMany({
      include: { vehicle: { select: { brand: true, model: true } } },
      orderBy: { createdAt: "desc" },
    });
    return Response.json(leads);
  } catch (error) {
    return apiError(error);
  }
}
