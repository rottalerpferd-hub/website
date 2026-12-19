import { defineConfig } from 'astro/config';

// Statische Seite: wird bei jeder Veröffentlichung in Sanity neu gebaut.
export default defineConfig({
  site: 'https://www.rottalerpferd.de',
  output: 'static',
  trailingSlash: 'ignore',
});
