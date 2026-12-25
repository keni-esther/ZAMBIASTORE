import { PrismaClient } from "@prisma/client";
import { catalog } from "../src/lib/catalog";
const db = new PrismaClient();
async function main() {
  for (const product of catalog) {
    await db.product.upsert({ where: { slug: product.slug }, update: { name: product.name, price: product.price, stock: product.stock, fit: product.fit }, create: { id: product.id, slug: product.slug, name: product.name, price: product.price, stock: product.stock, fit: product.fit } });
  }
}
main().finally(() => db.$disconnect());
