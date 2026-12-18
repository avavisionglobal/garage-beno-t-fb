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

## À faire avant la mise en ligne

- Formulaires : définir `PUBLIC_FORM_ENDPOINT` (voir `.env.example`).
- Image manquante sur `/vente-occasion` : l'image de remplacement Webflow est déjà cassée sur le site d'origine.
- Domaine : pointer garagebenoit.com vers le nouvel hébergeur, puis résilier l'abonnement Webflow « FB Garage ».
