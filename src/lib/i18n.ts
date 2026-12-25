import extra from "./extra-en.json";

export type Locale = "fr" | "en";
const en: Record<string,string> = {
  "Défilé":"Runway", "Collection":"Collection", "Studio 3D":"3D studio", "Panier":"Cart",
  "Collection signature":"Signature collection", "La silhouette":"The silhouette", "La matière":"The fabric", "Personnalisation":"Personalisation",
  "La mode en":"Fashion in", "mouvement.":"motion.", "Une coupe qui":"A fit that", "prend vie.":"comes alive.",
  "Au cœur du":"Inside the", "tissu.":"fabric.", "À votre":"Your way", "façon.":"through and through.",
  "Une collection à explorer sous tous les angles. Défilez pour découvrir la silhouette.":"Explore the collection from every angle. Scroll to discover the silhouette.",
  "Découvrez le vêtement porté pendant que le mannequin tourne avec votre défilement.":"See the garment on the model as you scroll.",
  "Approchez-vous de la coupe et de ses détails dans le studio.":"Explore the fit and details in the studio.",
  "Choisissez votre modèle, votre coloris et votre taille dans le studio d’essayage.":"Choose your model, colour and size in the fitting studio.",
  "Ouvrir le studio":"Open the studio", "Défiler pour explorer ↓":"Scroll to explore ↓",
  "Collection en mouvement":"Collection in motion", "Le défilé.":"The runway.", "Pause du défilé":"Pause runway", "Animer le défilé":"Play runway",
  "Pièce sélectionnée":"Selected piece", "Essayer →":"Try on →", "Cliquez sur un mannequin pour le faire avancer, ou choisissez une pièce sur le portant.":"Select a model to bring it forward, or choose a piece from the rail.",
  "Le portant":"The rail", "Sélectionnez une pièce":"Select a piece", "La sélection":"The selection", "Nos essentiels.":"Our essentials.",
  "Personnaliser →":"Customise →", "Sur mannequin":"On model", "Article seul":"Item only", "Vue 3D":"3D view", "Studio d’essayage":"Fitting studio",
  "À votre façon.":"Your way.", "Faites glisser le mannequin pour le tourner. La coupe évolue avec la taille sélectionnée.":"Drag to rotate the model. The fit changes with the selected size.",
  "Modèle":"Model", "Coloris":"Colour", "Taille":"Size", "Monogramme facultatif":"Optional monogram", "Vos initiales":"Your initials", "Quantité":"Quantity",
  "Ajouter au panier":"Add to cart", "Votre panier.":"Your cart.", "Confirmation.":"Confirmation.", "Fermer":"Close",
  "Votre panier est vide.":"Your cart is empty.", "Livraison et paiement":"Delivery and payment", "Nom complet":"Full name", "Téléphone":"Phone",
  "Adresse de livraison":"Delivery address", "Mode de paiement":"Payment method", "À la livraison":"Cash on delivery", "Carte bancaire":"Bank card",
  "E-mail":"Email", "Récapitulatif":"Summary", "Modifier les informations":"Edit information", "Télécharger le reçu PDF":"Download PDF receipt",
  "Sous-total":"Subtotal", "Passer commande →":"Checkout →", "Vérifier la commande →":"Review order →", "Confirmer la commande":"Confirm order",
  "Retour au panier":"Back to cart", "Continuer mes achats":"Continue shopping", "Retirer":"Remove",
  "Paiement confirmé !":"Payment confirmed!", "Commande validée !":"Order confirmed!", "Référence de commande":"Order reference",
  "Merci pour votre achat ! Votre paiement a été confirmé et votre commande est enregistrée.":"Thank you! Your payment is confirmed and your order is recorded.",
  "Merci pour votre confiance ! Votre commande est enregistrée. Vous paierez à la livraison.":"Thank you! Your order is recorded. You will pay on delivery."
};
export const translate = (locale: Locale, text: string) => locale === "en" ? extra[text as keyof typeof extra] ?? en[text] ?? text : text;
