import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Statische Seite: wird bei jeder Veröffentlichung in Sanity neu gebaut.
export default defineConfig({
  site: 'https://www.rottalerpferd.de',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [sitemap({filter: (seite) => !/\/(404|impressum|datenschutz|kontakt\/danke)\/?$/.test(seite)})],
});
