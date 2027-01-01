import { readFile, writeFile } from 'node:fs/promises';

// Use Astro's emitted routes so the public build never needs a staging manifest.
export default function engineeringSitemap() {
  return {
    name: 'engineering-sitemap',
    hooks: {
      'astro:build:done': async ({ dir, pages }) => {
        const routes = pages.map(page => page.pathname.replace(/^\//, '').replace(/\/$/, ''))
          .filter(path => /^series\/the-engineering-behind-it(?:\/|$)/.test(path));
        if (!routes.length) return;
        const sitemap = new URL('sitemap.xml', dir);
        const xml = await readFile(sitemap, 'utf8');
        const rows = routes.map(route =>
          '  <url><loc>https://mimrankhan.com/' + encodeURI(route) + '</loc></url>'
        );
        await writeFile(sitemap, xml.replace('</urlset>', rows.join('\n') + '\n</urlset>'));
      },
    },
  };
}
