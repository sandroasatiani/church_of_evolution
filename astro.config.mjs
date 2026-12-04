import { defineConfig } from 'astro/config';

// Supports both root deployment and GitHub Pages subpath (e.g. /church-of-evolution/)
// Override via SITE_URL and BASE_PATH env vars in GitHub Actions or locally.
const site = process.env.SITE_URL || 'https://churchofevolution.org';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  build: {
    assets: '_astro',
  },
});
