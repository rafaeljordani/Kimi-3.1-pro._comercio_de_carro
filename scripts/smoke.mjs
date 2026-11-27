import assert from "node:assert/strict";
import { readFile, unlink } from "node:fs/promises";
import path from "node:path";

const base = process.env.BASE_URL || "http://localhost:3000";
let cookie = "";
let vehicleId;
let categoryId;
let leadId;
let imageId;

async function request(path, { method = "GET", body, expected = 200, auth = false, form } = {}) {
  const response = await fetch(`${base}${path}`, {
    method,
    body: form || (body ? JSON.stringify(body) : undefined),
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(auth ? { Cookie: cookie } : {}) },
    redirect: "manual",
  });
  const text = await response.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  assert.equal(response.status, expected, `${method} ${path}: esperado ${expected}, recebido ${response.status}: ${text.slice(0, 400)}`);
  return { data, response };
}

try {
  await request("/", { expected: 200 });
  await request("/veiculos", { expected: 200 });
  console.log("✓ páginas públicas");

  const unique = Date.now();
  const lead = await request("/api/leads", { method: "POST", expected: 201, body: { name: "Teste automatizado", email: "", phone: "(11) 99999-9999", message: `Lead temporário ${unique}`, type: "CONTACT", website: "" } });
  leadId = lead.data.id;
  console.log("✓ formulário persiste lead");

  await request("/api/auth/login", { method: "POST", expected: 401, body: { email: process.env.ADMIN_EMAIL, password: "senha-incorreta" } });
  const login = await request("/api/auth/login", { method: "POST", body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } });
  cookie = login.response.headers.get("set-cookie")?.split(";")[0] || "";
  assert.ok(cookie.startsWith("vertice_session="), "Cookie de sessão não criado");
  await request("/admin", { auth: true });
  console.log("✓ autenticação e rota protegida");

  const category = await request("/api/admin/categories", { method: "POST", expected: 201, auth: true, body: { name: `Teste ${unique}`, description: "Categoria temporária do smoke test" } });
  categoryId = category.data.id;
  const payload = {
    brand: "Teste", model: "Smoke", version: String(unique), yearFab: 2024, yearModel: 2024,
    mileage: 100, transmission: "Automático", fuel: "Elétrico", color: "Preto", priceCents: 10000000,
    description: "Veículo temporário criado pelo teste automatizado.", optionals: "Item de teste", engine: "Elétrico",
    power: "100 cv", doors: 4, location: "São Paulo/SP", categoryId, status: "AVAILABLE", featured: false,
  };
  const vehicle = await request("/api/admin/vehicles", { method: "POST", expected: 201, auth: true, body: payload });
  vehicleId = vehicle.data.id;
  await request(`/veiculos/${vehicle.data.slug}`);
  await request(`/api/admin/vehicles/${vehicleId}`, { method: "PATCH", auth: true, body: { priceCents: 11000000, mileage: 200, status: "SOLD" } });
  const updated = await request(`/api/admin/vehicles/${vehicleId}`, { auth: true });
  assert.equal(updated.data.priceCents, 11000000);
  assert.equal(updated.data.mileage, 200);
  assert.equal(updated.data.status, "SOLD");
  console.log("✓ categorias e CRUD de veículo");

  const form = new FormData();
  form.append("files", new File([await readFile(new URL("../public/images/vehicles/porsche.jpg", import.meta.url))], "smoke.jpg", { type: "image/jpeg" }));
  const upload = await request(`/api/admin/vehicles/${vehicleId}/images`, { method: "POST", expected: 201, auth: true, form });
  imageId = upload.data[0].id;
  await request(`/api/admin/vehicles/${vehicleId}/images/${imageId}`, { method: "PATCH", auth: true, body: { isPrimary: true } });
  await request(`/api/admin/vehicles/${vehicleId}/images/${imageId}`, { method: "DELETE", auth: true });
  imageId = undefined;
  console.log("✓ upload, capa e exclusão de imagem");

  await request(`/api/admin/leads/${leadId}`, { method: "PATCH", auth: true, body: { status: "READ" } });
  await request(`/api/admin/vehicles/${vehicleId}`, { method: "DELETE", auth: true });
  vehicleId = undefined;
  await request(`/api/admin/categories/${categoryId}`, { method: "DELETE", auth: true });
  categoryId = undefined;
  await request(`/api/admin/leads/${leadId}`, { method: "DELETE", auth: true });
  leadId = undefined;
  await request("/api/auth/logout", { method: "POST", auth: true });
  console.log("✓ gestão de lead e limpeza dos dados temporários");
  console.log("\nSmoke test concluído sem erros.");
} finally {
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();
  if (vehicleId) {
    const images = await prisma.vehicleImage.findMany({ where: { vehicleId }, select: { url: true } });
    await prisma.vehicle.deleteMany({ where: { id: vehicleId } });
    await Promise.all(images.map(({ url }) => {
      if (!/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(url)) return Promise.resolve();
      return unlink(path.join(process.cwd(), "public", url)).catch(() => {});
    }));
  }
  if (categoryId) await prisma.category.deleteMany({ where: { id: categoryId } });
  if (leadId) await prisma.lead.deleteMany({ where: { id: leadId } });
  await prisma.$disconnect();
}
