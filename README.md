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
l'origine, le format et les longueurs, ignore les robots (champ piège `site_web`), puis :

1. enregistre la demande dans le stockage **privé** Vercel Blob (`demandes/…json`, supprimée après 180 jours) ;
2. la transmet par e-mail via Resend au destinataire fixe `CONTACT_TO_EMAIL`, avec l'adresse du visiteur
   en « Répondre à », dès que Resend est configuré.

Le visiteur voit « Merci » si l'une des deux étapes a réussi, sinon le message d'erreur.
Lire les demandes : Vercel → Storage → stockage Blob du projet → dossier `demandes/`.

Stockage : Vercel → Storage → Create → Blob, accès **Private**, connecté au projet `garage-benoit`
en **Production seule**, sans cocher l'ajout d'un jeton de lecture-écriture (authentification OIDC,
variable `BLOB_STORE_ID` ajoutée par Vercel).

Variables, à définir dans Vercel → projet `garage-benoit` → Settings → Environment Variables,
**Production uniquement** (voir `.env.example`) :

| Nom | Valeur | Type |
|---|---|---|
| `RESEND_API_KEY` | clé Resend « Sending access » limitée au domaine contrast-marketing.ch (compte Resend de Contrast, offre gratuite) | Sensitive |
| `CONTACT_TO_EMAIL` | `florian@garagefb.ch` | normal |
| `CONTACT_FROM_EMAIL` | `Site Garage Benoit <formulaires@contrast-marketing.ch>` | normal |

Pourquoi contrast-marketing.ch et pas garagebenoit.com (18.12.2026) : chez Infomaniak, une zone
fantôme `_domainkey.garagebenoit.com` (serial 2024112003, invisible dans le Manager) masque tout
enregistrement DKIM `*._domainkey.garagebenoit.com` ajouté dans la zone principale. Pour revenir
à un expéditeur garagebenoit.com : demander au support Infomaniak de supprimer cette sous-zone, ou
valider le sous-domaine `notif.garagebenoit.com` chez Resend (non masqué), puis restreindre une
nouvelle clé à ce domaine et révoquer l'actuelle.

Le dépôt GitHub est **public** : aucune clé dans le code ni dans un fichier versionné.

## Mise en ligne

Projet Vercel `garage-benoit` (équipe Contrast Workspace), **non relié à GitHub** : la sauvegarde
automatique sur `main` ne met rien en ligne. Déploiement uniquement sur demande :

```sh
vercel deploy --prod
```

Adresses : https://garage-benoit.vercel.app, https://www.garagebenoit.com (domaine principal ;
garagebenoit.com redirige en 308 vers www). DNS chez Infomaniak :
`A @ 216.150.1.1`, `A @ 216.150.16.1`, `CNAME www 9da7177857423c9d.vercel-dns-016.com`.

## Reste à faire

- Créer la clé et les variables ci-dessus, redéployer, envoyer un formulaire d'essai et vérifier la réception chez Florian.
- Image manquante sur `/vente-occasion` : l'image de remplacement Webflow est déjà cassée sur le site d'origine.
- Résilier l'abonnement Webflow « FB Garage » une fois le nouveau site confirmé.
- Ménage DNS facultatif chez Infomaniak : les lignes `resend._domainkey`, `send` et `rsend` ajoutées le
  18.12.2026 pour garagebenoit.com ne servent plus (`_dmarc` peut rester).
