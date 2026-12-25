# ZAMBIA STORE

Boutique de mode responsive, réalisée avec Next.js, React, TypeScript, Three.js, GSAP, Prisma et MySQL.

## Parcours disponibles

- Défilé et studio 3D interactifs, tailles XS à XXXL, coloris et monogramme.
- Choix de matière et de col enregistrés avec les articles. Leur disponibilité physique doit être confirmée par la boutique.
- Journal avec filtres classique, oversize et matière.
- Motifs originaux pour impression à la demande, rotation des propositions et favoris conservés dans le navigateur. Le motif choisi est enregistré dans la commande.
- Français et anglais pour la navigation, le studio et les principaux parcours.
- Trois ambiances synthétisées dans le navigateur, avec lecture volontaire et réglage du volume.
- SAV et étude de consommation, suivi par référence, carte de félicitations adaptée à la motivation, reçu PDF.
- Paiement à la livraison ou parcours Flutterwave hébergé pour carte et Mobile Money en XOF.
- Atelier de préparation des noms commerciaux, export JSON validé, création de vidéos animées à partir de photos, partage et flux RSS du catalogue.
- Accord facultatif pour les rappels de panier, enregistré dans MySQL lorsque disponible.

## Installation locale

1. Installer Node.js compatible avec Next.js 15.
2. Exécuter `npm install`.
3. Exécuter `npm run dev`, puis ouvrir http://localhost:3000.

Sans `DATABASE_URL`, le catalogue et les commandes fonctionnent en démonstration. Aucun paiement réel ni enregistrement durable des formulaires n’est effectué.

## MySQL et Prisma

Créer une base MySQL accessible au serveur. Copier `.env.example` vers `.env` et renseigner `DATABASE_URL` avec l’URL fournie par l’hébergeur MySQL.

Sur une base de développement neuve :

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

Le seed initialise le catalogue et peut modifier les prix et stocks existants. Ne pas le lancer sur une boutique active sans examiner les données. Pour une base déjà utilisée, préparer une migration et une sauvegarde avant de modifier le schéma.

## Vercel

Importer le dépôt GitHub en tant que projet Next.js. Le build utilise `npm run build`.

Renseigner `DATABASE_URL` dans les variables d’environnement du projet Vercel. Créer les tables et initialiser le catalogue sur la base choisie avant de tester les commandes persistantes. Redéployer après modification des variables.

## Flutterwave

Après validation du compte marchand, renseigner `FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_WEBHOOK_HASH` et `APP_URL` dans les variables serveur du déploiement. Utiliser l’adresse HTTPS publique du site pour `APP_URL`.

Le point de retour est `/api/payments/flutterwave/callback`. Le point de notification est `/api/payments/flutterwave/webhook`. Le paiement est confirmé après vérification auprès de Flutterwave. Les réseaux disponibles dépendent du pays et du compte marchand. Tester d’abord avec un compte de test.

## Administration locale

Depuis le dossier du projet, avec MySQL démarré et DATABASE_URL renseignée dans .env, lancer npm run admin.

Ouvrir http://127.0.0.1:3101. La boutique se lance séparément avec npm run dev.

Le tableau de bord affiche les statistiques, le catalogue, les stocks par taille et couleur, les commandes, les paiements et les demandes SAV. Il permet aussi de modifier les couleurs, les articles du blog et les motifs. Le premier enregistrement d’une variante remplace le stock global par la somme des variantes configurées. Configurez toutes les variantes vendues.

Les modifications du catalogue, des stocks et des commandes sont enregistrées dans MySQL. Les couleurs, articles et motifs sont enregistrés dans les fichiers JSON du projet. Pour les retrouver en ligne, intégrer ces fichiers au dépôt et redéployer la boutique.

La publication sociale prépare un texte à copier. L’atelier photo et vidéo reste accessible depuis cet écran. Les publications sur les réseaux et les e-mails automatiques nécessitent des services externes.

Ce tableau de bord fonctionne localement. Il n’est pas déployé sur Vercel et ne dispose pas d’une connexion administrateur en ligne.

## Modèles 3D

Les modèles GLB de démonstration dans `public/models` proviennent de la bibliothèque CC0 de Mint : https://mint.gg/free-3d-clothing-models. Les modèles de production doivent correspondre aux produits réellement vendus.

## Vérification

`npm run build` génère Prisma et compile le site. La disponibilité des paiements, des données persistantes et des services externes dépend de leur configuration effective.

Le catalogue peut aussi être préparé dans l’atelier admin et exporté vers src/lib/catalog-data.json. Cet export concerne le catalogue de démonstration. Avec MySQL, les modifications du catalogue doivent être appliquées à la base de manière explicite.

L’atelier de préparation est désormais dans tools/atelier-admin.html, hors de la boutique. Ouvrir ce fichier localement et charger les fichiers JSON du catalogue ou des couleurs. Il ne constitue pas une console d’administration connectée.
