
export type Receipt = {
  reference: string; date: string; status: string; method: string; total: number; demo?: boolean;
  items: { name: string; size: string; color: string; quantity: number; unitPrice: number; material?: string | null; collar?: string | null; design?: string | null }[];
};
const ascii = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\x20-\x7e]/g, " ");
const amount = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " FCFA";
export function createReceiptPdf(receipt: Receipt): Uint8Array {
  const rows = [
    "ZAMBIA STORE", receipt.demo ? "RECU DE DEMONSTRATION" : "RECU DE COMMANDE",
    "", "Reference : " + receipt.reference, "Date : " + receipt.date,
    "Statut : " + receipt.status, "Mode : " + receipt.method, "", "Articles"
  ];
  for (const item of receipt.items) {
    rows.push(item.name + " | " + item.size + " | " + item.color);
    if (item.material || item.collar || item.design) rows.push([item.material, item.collar, item.design].filter(Boolean).join(" | "));
    rows.push("  " + item.quantity + " x " + amount(item.unitPrice) + " = " + amount(item.quantity * item.unitPrice));
  }
  rows.push("", "TOTAL : " + amount(receipt.total));
  const wrapped = rows.flatMap(row => {
    const clean = ascii(row);
    return clean.match(/.{1,85}/g) ?? [""];
  });
  const pages: string[][] = [];
  for (let i = 0; i < wrapped.length; i += 45) pages.push(wrapped.slice(i, i + 45));
  const objects: string[] = [];
  const pageIds = pages.map((_, i) => 4 + i * 2);
  objects.push("<< /Type /Catalog /Pages 2 0 R >>");
  objects.push("<< /Type /Pages /Kids [" + pageIds.map(id => id + " 0 R").join(" ") + "] /Count " + pages.length + " >>");
  objects.push("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  pages.forEach((lines, i) => {
    const id = pageIds[i];
    const content = "BT /F1 11 Tf 48 790 Td 15 TL " + lines.map((line, j) =>
      (j ? "T* " : "") + "(" + line.replace(/([\\()])/g, "\\$1") + ") Tj").join("\n") + " ET";
    objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents " + (id + 1) + " 0 R >>");
    objects.push("<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream");
  });
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((obj, i) => { offsets.push(pdf.length); pdf += (i + 1) + " 0 obj\n" + obj + "\nendobj\n"; });
  const xref = pdf.length;
  pdf += "xref\n0 " + offsets.length + "\n0000000000 65535 f \n";
  for (const offset of offsets.slice(1)) pdf += String(offset).padStart(10, "0") + " 00000 n \n";
  pdf += "trailer\n<< /Size " + offsets.length + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
  return new TextEncoder().encode(pdf);
}
export const methodLabel = (method: string) => ({
  CASH_ON_DELIVERY: "A la livraison", CARD: "Carte bancaire", MOBILE_MONEY: "Mobile Money"
} as Record<string, string>)[method] ?? method;
