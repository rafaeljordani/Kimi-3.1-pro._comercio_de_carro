import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";

const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export async function saveImage(file: File) {
  const extension = ALLOWED.get(file.type);
  if (!extension) throw new Error("Formato inválido. Use JPG, PNG ou WebP.");
  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE) throw new Error("Cada imagem deve ter no máximo 5 MB.");
  const buffer = Buffer.from(await file.arrayBuffer());
  const validSignature =
    (file.type === "image/jpeg" && buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) ||
    (file.type === "image/png" && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) ||
    (file.type === "image/webp" && buffer.length > 12 && buffer.subarray(0, 4).toString() === "RIFF" && buffer.subarray(8, 12).toString() === "WEBP");
  if (!validSignature) throw new Error("Formato inválido. Use JPG, PNG ou WebP.");
  const filename = `${randomUUID()}.${extension}`;
  const directory = path.join(process.cwd(), "public", "uploads");
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), buffer, { flag: "wx" });
  return `/uploads/${filename}`;
}

export async function removeImage(url: string) {
  if (!/^\/uploads\/[a-f0-9-]+\.(jpg|png|webp)$/.test(url)) return;
  try {
    await unlink(path.join(process.cwd(), "public", url));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(error);
  }
}
