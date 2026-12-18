// Captures pleine page de chaque route, ordinateur et mobile.
// Usage : node scripts/capture.mjs <url-de-base> <dossier-de-sortie>
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const [base, out] = process.argv.slice(2);
if (!base || !out) { console.error('usage: capture.mjs <base> <out>'); process.exit(1); }
export const ROUTES = ['/', '/service-reparation', '/service-carrosserie', '/service-vente', '/service-premuim',
  '/service-reparation-copy', '/vente-occasion', '/partenaire', '/service-reparation-copy-2', '/mentions-legales'];
const VIEWPORTS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
for (const [vpName, viewport] of Object.entries(VIEWPORTS)) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  for (const route of ROUTES) {
    await page.goto(base.replace(/\/$/, '') + route, { waitUntil: 'networkidle' });
    // Défile jusqu'en bas pour charger les images différées et déclencher les animations.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1200);
    const name = (route === '/' ? 'index' : route.slice(1)) + `-${vpName}.png`;
    await page.screenshot({ path: `${out}/${name}`, fullPage: true });
    console.log('ok', vpName, route);
  }
  await page.close();
}
await browser.close();
