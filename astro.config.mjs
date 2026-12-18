// @ts-check
import { defineConfig } from 'astro/config';

import vercel from '@astrojs/vercel';

// Mêmes adresses que le site Webflow : /service-vente, sans barre oblique finale.
// La route /api/formulaire tourne sur Vercel ; tout le reste est statique.
export default defineConfig({
  site: 'https://www.garagebenoit.com',
  trailingSlash: 'never',
  adapter: vercel(),
});