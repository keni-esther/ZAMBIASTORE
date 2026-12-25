import designData from "./design-data.json";
import blogData from "./blog-data.json";

export const motivations = ["Style personnel", "Cadeau", "Confort quotidien", "Événement", "Autre"] as const;
export const materials = ["Coton", "Polyester", "Lin", "Stretch"] as const;
export const collars = ["Col rond", "Col en V", "Col polo"] as const;
export const designs = designData;
export const blogPosts = blogData;
export function greeting(motivation: string) {
  const messages: Record<string, string> = {
    "Style personnel": "Votre style prend vie. Merci de nous avoir choisis pour exprimer votre personnalité.",
    "Cadeau": "Une belle attention se prépare. Merci de nous avoir choisis pour ce cadeau.",
    "Confort quotidien": "Votre nouvelle pièce vous accompagnera au quotidien. Merci pour votre confiance.",
    "Événement": "Merci de nous avoir choisis pour votre événement. Nous vous souhaitons un moment mémorable.",
    "Autre": "Merci pour votre confiance. Nous sommes heureux de préparer votre commande."
  };
  return messages[motivation] ?? messages.Autre;
}
