import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://mimrankhan.com',
  integrations: [tailwind()],
  output: 'static',
  build: {
    format: 'file',
  },
  devToolbar: {
    enabled: false,
  },
});
