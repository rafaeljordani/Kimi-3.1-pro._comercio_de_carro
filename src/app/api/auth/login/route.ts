import bcrypt from "bcryptjs";
import { apiError } from "@/lib/api";
import { createSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
type Attempt = { count: number; resetAt: number };
const globalAttempts = globalThis as unknown as { loginAttempts?: Map<string, Attempt> };
// ponytail: limite local por instância; usar armazenamento distribuído ao escalar.
const attempts = globalAttempts.loginAttempts ?? new Map<string, Attempt>();
globalAttempts.loginAttempts = attempts;

function requestKey(request: Request, email: string) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return `${ip}:${email}`;
}

export async function POST(request: Request) {
  try {
    const { email: rawEmail, password } = loginSchema.parse(await request.json());
    const email = rawEmail.toLowerCase();
    const key = requestKey(request, email);
    const current = attempts.get(key);
    if (current && current.resetAt > Date.now() && current.count >= MAX_ATTEMPTS) {
      return Response.json(
        { error: "Muitas tentativas. Aguarde 15 minutos e tente novamente." },
        { status: 429, headers: { "Retry-After": String(Math.ceil((current.resetAt - Date.now()) / 1000)) } },
      );
    }

    const user = await prisma.user.findUnique({ where: { email } });
    const validRole = user?.role === "ADMIN" || user?.role === "EDITOR";
    if (!user || !validRole || !(await bcrypt.compare(password, user.passwordHash))) {
      const active = current && current.resetAt > Date.now() ? current : undefined;
      attempts.set(key, { count: (active?.count ?? 0) + 1, resetAt: active?.resetAt ?? Date.now() + WINDOW_MS });
      if (attempts.size > 500) {
        for (const [entryKey, attempt] of attempts) if (attempt.resetAt <= Date.now()) attempts.delete(entryKey);
      }
      return Response.json({ error: "E-mail ou senha inválidos." }, { status: 401 });
    }

    attempts.delete(key);
    const sessionUser = { id: user.id, name: user.name, email: user.email, role: user.role as "ADMIN" | "EDITOR" };
    await createSession(sessionUser);
    return Response.json({ user: sessionUser });
  } catch (error) {
    return apiError(error);
  }
}
