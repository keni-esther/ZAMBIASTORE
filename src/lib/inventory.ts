
import type { Prisma } from "@prisma/client";
type Tx = Prisma.TransactionClient;
export async function checkStock(tx: Tx, productId: string, size: string, color: string, quantity: number, take: boolean, allowArchived = false) {
  const product = await tx.product.findUnique({ where: { id: productId }, include: { variants: true } });
  if (!product || (!allowArchived && product.archived) || product.stock < quantity) throw new Error("Stock insuffisant.");
  if (product.variants.length) {
    const variant = product.variants.find(v => v.size === size && v.color === color);
    if (!variant || variant.stock < quantity) throw new Error("Stock insuffisant pour cette taille et ce coloris.");
    if (take) {
      const changed = await tx.productVariant.updateMany({ where: { id: variant.id, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } });
      if (!changed.count) throw new Error("Stock insuffisant pour cette variante.");
    }
  }
  if (take) {
    const changed = await tx.product.updateMany({ where: { id: productId, stock: { gte: quantity } }, data: { stock: { decrement: quantity } } });
    if (!changed.count) throw new Error("Stock insuffisant.");
  }
}
