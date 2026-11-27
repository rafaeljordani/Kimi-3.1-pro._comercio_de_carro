import { apiError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { leadSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (
      body !== null &&
      typeof body === "object" &&
      "website" in body &&
      typeof body.website === "string" &&
      body.website.length > 0
    ) {
      return Response.json({ ok: true }, { status: 201 });
    }

    const data = leadSchema.parse(body);
    const vehicleId = data.vehicleId || null;
    if (vehicleId) {
      const vehicle = await prisma.vehicle.findUnique({ where: { id: vehicleId }, select: { id: true } });
      if (!vehicle) return Response.json({ error: "Veículo não encontrado." }, { status: 400 });
    }

    const lead = await prisma.lead.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        message: data.message,
        type: data.type,
        vehicleId,
      },
    });
    return Response.json(lead, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
