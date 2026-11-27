import { apiError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  void request.url;
  try {
    await requireUser();
    const [total, available, sold, leads, topVehicles] = await Promise.all([
      prisma.vehicle.count(),
      prisma.vehicle.count({ where: { status: "AVAILABLE" } }),
      prisma.vehicle.count({ where: { status: "SOLD" } }),
      prisma.lead.count(),
      prisma.vehicle.findMany({
        select: { id: true, slug: true, brand: true, model: true, version: true, views: true },
        orderBy: [{ views: "desc" }, { updatedAt: "desc" }],
        take: 5,
      }),
    ]);
    return Response.json({ total, available, sold, leads, topVehicles });
  } catch (error) {
    return apiError(error);
  }
}
