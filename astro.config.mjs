import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import localPublish from './integrations/local-publish.mjs';

const rawBase = process.env.BASE_PATH || '/';
const base = rawBase === '/' || rawBase === '' ? '/' : `/${rawBase.replace(/^\/|\/$/g, '')}`;
const site = process.env.SITE_URL || 'https://example.github.io';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  output: 'static',
  integrations: [preact(), localPublish()],
  build: {
    // Emits paper1.html, studio.html, 404.html. GitHub Pages serves /paper1 from paper1.html.
    format: 'file',
  },
  compressHTML: true,
  devToolbar: {
    enabled: false,
  },
});
