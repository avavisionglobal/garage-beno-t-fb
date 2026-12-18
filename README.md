# Garage Benoit F — site web

Reprise en Astro du site Webflow « FB Garage » (garagebenoit.com), pour ne plus payer l'hébergement Webflow.
Le rendu et les adresses des pages sont identiques à l'original.

## Commandes

```sh
npm install
npm run dev       # développement local
npm run build     # génère le site statique dans dist/
npm run preview   # sert dist/ en local
```

## Organisation

- `src/pages/` : une page par adresse du site Webflow (mêmes URL, ex. `/service-reparation-copy-2` = Contact).
- `src/components/Navbar.astro`, `Footer.astro` : menu et pied de page communs.
- `src/layouts/Base.astro` : `<head>` (titre, description, partage, Google Analytics), structure commune.
- `src/styles/webflow.css` : CSS d'origine exporté de Webflow, images rapatriées.
- `src/styles/site.css` : styles globaux Webflow + états des animations refaites en CSS.
- `src/scripts/site.ts` : remplace le JavaScript Webflow (menu mobile, menu déroulant, carrousel, animations Lottie, formulaires).
- `public/media/` : images, vidéos, polices et animations Lottie téléchargées depuis le CDN Webflow.
  `scripts/media-map.tsv` donne l'adresse Webflow d'origine de chaque fichier.
- `proofs/reference/` : captures du site Webflow d'origine (18.12.2026), ordinateur et mobile.

## Contrôle visuel

`node scripts/capture.mjs <url> <dossier>` capture toutes les pages en 1440 px et 390 px.
Comparer avec `proofs/reference/`.

## Formulaires

Les formulaires Contact (`/service-reparation-copy-2`) et Partenaires (`/partenaire`) envoient vers
`src/pages/api/formulaire.ts`, seule route exécutée sur serveur (fonction Vercel). Elle vérifie
l'origine, le format et les longueurs, ignore les robots (champ piège `site_web`), puis transmet
la demande par e-mail via Resend au destinataire fixe `CONTACT_TO_EMAIL`, avec l'adresse du visiteur
en « Répondre à ».

Variables, à définir dans Vercel → projet `garage-benoit` → Settings → Environment Variables,
**Production uniquement** (voir `.env.example`) :

| Nom | Valeur | Type |
|---|---|---|
| `RESEND_API_KEY` | clé Resend « Sending access » limitée au domaine garagebenoit.com | Sensitive |
| `CONTACT_TO_EMAIL` | `florian@garagefb.ch` | normal |
| `CONTACT_FROM_EMAIL` | `Site Garage Benoit <formulaires@garagebenoit.com>` | normal |

Le dépôt GitHub est **public** : aucune clé dans le code ni dans un fichier versionné.

## Mise en ligne

Projet Vercel `garage-benoit` (équipe Contrast Workspace), **non relié à GitHub** : la sauvegarde
automatique sur `main` ne met rien en ligne. Déploiement uniquement sur demande :

```sh
vercel deploy --prod
```

Adresse actuelle : https://garage-benoit.vercel.app

## À faire avant de brancher garagebenoit.com

- Valider garagebenoit.com chez Resend (enregistrements DNS fournis par Resend), puis créer la clé et les variables ci-dessus.
- Envoyer un formulaire d'essai et vérifier la réception chez Florian.
- Image manquante sur `/vente-occasion` : l'image de remplacement Webflow est déjà cassée sur le site d'origine.
- Domaine : ajouter garagebenoit.com et www dans Vercel, modifier le DNS, puis résilier l'abonnement Webflow « FB Garage ».
