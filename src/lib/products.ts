import { catalog, type Product } from "./catalog";
export async function getProducts(): Promise<Product[]> {
  if (!process.env.DATABASE_URL) return catalog;
  const { db } = await import("./db");
  return db.product.findMany({ where: { archived: false }, select: { id: true, slug: true, name: true, price: true, stock: true, fit: true, archived: true, variants: { select: { size: true, color: true, stock: true } } }, orderBy: { price: "asc" } });
}
