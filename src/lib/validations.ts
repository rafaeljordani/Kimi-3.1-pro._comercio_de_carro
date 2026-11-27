import { z } from "zod";

const required = (label: string, max = 120) => z.string().trim().min(1, `${label} é obrigatório`).max(max);
const integer = (label: string, min: number, max: number) =>
  z.coerce.number({ error: `${label} deve ser um número` }).int().min(min).max(max);

export const vehicleSchema = z.object({
  brand: required("Marca", 60),
  model: required("Modelo", 80),
  version: z.string().trim().max(100).default(""),
  yearFab: integer("Ano de fabricação", 1950, 2100),
  yearModel: integer("Ano do modelo", 1950, 2100),
  mileage: integer("Quilometragem", 0, 2_000_000),
  transmission: required("Câmbio", 40),
  fuel: required("Combustível", 40),
  color: required("Cor", 40),
  priceCents: integer("Preço", 100, 1_000_000_000_00),
  description: required("Descrição", 5000),
  optionals: z.string().trim().max(3000).default(""),
  engine: z.string().trim().max(80).default(""),
  power: z.string().trim().max(80).default(""),
  doors: integer("Portas", 2, 8).default(4),
  location: required("Localização", 120),
  categoryId: required("Categoria", 80),
  status: z.enum(["AVAILABLE", "SOLD"]).default("AVAILABLE"),
  featured: z.union([z.boolean(), z.literal("true"), z.literal("false"), z.literal("1"), z.literal("0")])
    .transform((value) => value === true || value === "true" || value === "1")
    .default(false),
}).refine((data) => data.yearModel >= data.yearFab, {
  message: "Ano do modelo não pode ser anterior ao de fabricação",
  path: ["yearModel"],
});

export const categorySchema = z.object({
  name: required("Nome", 60),
  description: z.string().trim().max(240).default(""),
});

export const leadSchema = z.object({
  name: required("Nome", 100),
  email: z.union([z.literal(""), z.string().trim().email("E-mail inválido").max(160)]).default(""),
  phone: required("Telefone", 30).refine((value) => value.replace(/\D/g, "").length >= 10, "Informe um telefone com DDD"),
  message: required("Mensagem", 3000),
  type: z.enum(["CONTACT", "PROPOSAL"]).default("CONTACT"),
  vehicleId: z.string().trim().max(80).optional(),
  website: z.string().max(0).optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().email("E-mail inválido"),
  password: z.string().min(1, "Senha é obrigatória").max(200),
});
