import engineeringSitemap from './scripts/engineering-sitemap.mjs';
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://mimrankhan.com',
  integrations: [tailwind(), engineeringSitemap()],
  output: 'static',
  build: {
    format: 'file',
  },
  devToolbar: {
    enabled: false,
  },
});
