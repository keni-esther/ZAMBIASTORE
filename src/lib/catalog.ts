import catalogData from "./catalog-data.json";
import commercialColors from "./commercial-colors.json";
export type Product = { id: string; slug: string; name: string; price: number; stock: number; fit: string; archived?: boolean; variants?: { size: string; color: string; stock: number }[] };
export const catalog: Product[] = catalogData;
export const colors = commercialColors;
export const sizes = ["XS", "S", "M", "L", "XL", "XXL", "XXXL"] as const;
export type Size = typeof sizes[number];
export const money = (value: number) => new Intl.NumberFormat("fr-FR").format(value) + " F CFA";
export const assetForFit = (fit: string) => (({
  classic: "tshirt", oversize: "tshirt", polo: "polo", hoodie: "hoodie", jacket: "jacket", dress: "dress",
} as Record<string, string>)[fit] ?? "tshirt");
export const paymentMethods = ["CASH_ON_DELIVERY", "MOBILE_MONEY", "CARD"] as const;
export type PaymentMethod = typeof paymentMethods[number];
