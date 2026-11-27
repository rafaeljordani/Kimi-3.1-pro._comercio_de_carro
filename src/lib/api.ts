import { ZodError } from "zod";
import { Prisma } from "@prisma/client";

export function apiError(error: unknown) {
  if (error instanceof ZodError) {
    return Response.json({ error: error.issues[0]?.message ?? "Dados inválidos" }, { status: 400 });
  }
  if (error instanceof Error && error.message === "UNAUTHORIZED") {
    return Response.json({ error: "Sessão expirada. Entre novamente." }, { status: 401 });
  }
  if (error instanceof Error && error.message === "FORBIDDEN") {
    return Response.json({ error: "Você não tem permissão para esta ação." }, { status: 403 });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return Response.json({ error: "Já existe um registro com esses dados." }, { status: 409 });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2003", "P2025"].includes(error.code)) {
    return Response.json({ error: "Registro não encontrado ou ainda em uso." }, { status: 409 });
  }
  if (error instanceof SyntaxError || (error instanceof TypeError && /content-type|formdata|multipart|request body/i.test(error.message))) {
    return Response.json({ error: "Corpo da requisição inválido." }, { status: 400 });
  }
  console.error(error);
  return Response.json({ error: "Não foi possível concluir a operação." }, { status: 500 });
}
