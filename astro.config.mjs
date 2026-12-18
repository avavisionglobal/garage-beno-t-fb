// @ts-check
import { defineConfig } from 'astro/config';

// Mêmes adresses que le site Webflow : /service-vente, sans barre oblique finale.
export default defineConfig({
  site: 'https://www.garagebenoit.com',
  trailingSlash: 'never',
  build: { format: 'file' },
});
