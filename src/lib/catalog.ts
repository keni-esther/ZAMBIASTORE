export type Product = { id: string; slug: string; name: string; price: number; stock: number; fit: string };
export const catalog: Product[] = [
  { id: "classic", slug: "signature", name: "T-shirt signature", price: 5000, stock: 50, fit: "classic" },
  { id: "oversize", slug: "oversize", name: "T-shirt oversize", price: 7000, stock: 40, fit: "oversize" },
  { id: "polo", slug: "polo", name: "Polo essentiel", price: 8500, stock: 30, fit: "polo" },
  { id: "hoodie", slug: "hoodie", name: "Hoodie studio", price: 15000, stock: 25, fit: "hoodie" },
  { id: "jacket", slug: "veste-denim", name: "Veste denim", price: 22000, stock: 20, fit: "jacket" },
  { id: "dress", slug: "robe-ete", name: "Robe d’été", price: 18000, stock: 20, fit: "dress" },
];
export const colors = [
  { name: "Bordeaux", hex: "#713449" },
  { name: "Bleu nuit", hex: "#263e58" },
  { name: "Ivoire", hex: "#d9c7ad" },
  { name: "Vert forêt", hex: "#345346" },
] as const;
export const sizes = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export type Size = typeof sizes[number];
export const money = (value: number) => new Intl.NumberFormat("fr-FR").format(value) + " F CFA";
export const assetForFit = (fit: string) => (({
  classic: "tshirt", oversize: "tshirt", polo: "polo", hoodie: "hoodie", jacket: "jacket", dress: "dress",
} as Record<string, string>)[fit] ?? "tshirt");
export const paymentMethods = ["CASH_ON_DELIVERY", "MOBILE_MONEY", "CARD"] as const;
export type PaymentMethod = typeof paymentMethods[number];
