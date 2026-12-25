# ZAMBIA STORE

Application Next.js / TypeScript, Tailwind CSS, Three.js via React Three Fiber, GSAP et Prisma/MySQL.

## Démarrage local

1. Installer Node.js compatible avec Next.js 15.
2. Exécuter `npm install` puis `npm run dev`.
3. Ouvrir http://localhost:3000.

Le catalogue de démonstration fonctionne sans MySQL. Le studio utilise un mannequin et des vêtements procéduraux 3D. Glisser pour tourner le mannequin et changer la taille pour voir la coupe évoluer.

## MySQL

Copier `.env.example` vers `.env` et renseigner DATABASE_URL avec une base MySQL disponible. Puis exécuter `npm run db:generate`, `npm run db:push` et `npm run db:seed`. Les commandes sont enregistrées avec le statut PENDING uniquement lorsque MySQL est configuré.

## Vercel

Importer le dépôt comme projet Next.js et renseigner DATABASE_URL dans les variables d’environnement. Utiliser une base MySQL externe accessible depuis Vercel. Le script de build génère le client Prisma.

## État de cette première version

Accueil avec défilement synchronisé, défilé 3D, portant, collection, studio avec rotation, tailles et coloris, panier local et enregistrement des commandes en base. Les modèles sont procéduraux et stylisés. Les prix et stocks sont des exemples.

À compléter avant une mise en production commerciale, notamment les modèles 3D de production, les informations de livraison, le paiement, le suivi des commandes, le SAV, l’administration et les autres fonctionnalités du cahier des charges. Aucun paiement n’est réalisé dans cette version.

## Mod?les de v?tements et commande

Les fichiers GLB de d?monstration dans public/models proviennent de la biblioth?que CC0 de Mint.
Sources : https://mint.gg/free-3d-clothing-models et pages des mod?les white-crew-neck-t-shirt, black-hoodie, white-polo-shirt, blue-denim-jacket, red-summer-dress.
Les mod?les sont ajust?s visuellement aux mannequins ; cette adaptation ne simule pas la physique du tissu ni des mesures corporelles r?elles.

Le parcours propose livraison, r?capitulatif et paiement ? la livraison ou Mobile Money en attente. Sans MySQL, la confirmation est une simulation locale du parcours. Avec MySQL, une commande est enregistr?e. Le paiement Mobile Money ne d?bite rien tant qu?un prestataire marchand n?a pas ?t? int?gr?.
Apr?s modification du sch?ma, ex?cuter npm run db:generate, npm run db:push puis npm run db:seed sur la base de d?veloppement.

## Flutterwave (Côte d’Ivoire, XOF)
Configurer DATABASE_URL, FLUTTERWAVE_SECRET_KEY et APP_URL dans les variables serveur. Utiliser une clé de test pour les essais et une clé de production après activation du compte marchand. Dans Flutterwave, configurer le webhook /api/payments/flutterwave/webhook et le même secret dans FLUTTERWAVE_WEBHOOK_HASH. Sur Vercel, APP_URL doit être l’URL HTTPS publique. La redirection locale ne remplace pas un webhook public.
Le paiement hébergé propose la carte ou Mobile Money. En Côte d’Ivoire Flutterwave documente Orange, Moov, MTN et Wave, selon le compte marchand. Les commandes en attente ne réservent pas le stock. Une commande payée sans stock disponible passe en PAID_REVIEW pour traitement manuel. Sans configuration, aucun paiement en ligne n’est lancé.
