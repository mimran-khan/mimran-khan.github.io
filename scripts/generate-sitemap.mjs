import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

const episodes = JSON.parse(readFileSync(resolve(root, 'src/data/episodes.json'), 'utf-8'));
const manifestFile = resolve(root, 'manifest.json');
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf-8')) : { episodes: [] };
const BASE = 'https://mimran-khan.github.io';


const blogUrls = [
  { loc: '/blog/claude-code-source/', changefreq: 'monthly', priority: '0.8' },
  { loc: '/blog/loop-engineering', lastmod: '2026-07-04', changefreq: 'monthly', priority: '0.8' },
  { loc: '/blog/agents-all-the-way-down', lastmod: '2026-04-29', changefreq: 'monthly', priority: '0.8' },
  { loc: '/blog/deltaforge', lastmod: '2026-06-05', changefreq: 'monthly', priority: '0.8' },
];

const staticUrls = [
  { loc: '/beyond-code', changefreq: 'monthly', priority: '0.7' },
];

let researchUrls = [];
const pubPath = resolve(root, 'src/data/publications.json');
if (existsSync(pubPath)) {
  const pubs = JSON.parse(readFileSync(pubPath, 'utf-8'));
  researchUrls = pubs.map((p) => ({
    loc: `/research/${p.slug}`,
    changefreq: 'monthly',
    priority: '0.8',
  }));
}

const publishedManifest = new Map(
  manifest.episodes
    .filter(e => e.status === 'published' && e.published_on)
    .map(e => [e.slug, e.published_on])
);

const publishedEps = episodes.filter(ep => ep.published);

const dateFromEp = (ep) => {
  if (publishedManifest.has(ep.slug)) return publishedManifest.get(ep.slug);
  if (/^\d{4}-\d{2}-\d{2}$/.test(ep.date)) return ep.date;
  // Display dates omit the year. Only use dated records for lastmod.
  return undefined;
};

const episodeUrls = publishedEps.map(ep => ({
  loc: `/series/demystifying-ai/${ep.slug}`,
  lastmod: dateFromEp(ep),
  changefreq: 'monthly',
  priority: '0.8',
}));

const allUrls = [
  { loc: '/', changefreq: 'weekly', priority: '1.0' },
  ...blogUrls,
  ...staticUrls,
  ...researchUrls,
  { loc: '/series/demystifying-ai', changefreq: 'weekly', priority: '0.9' },
  ...episodeUrls,
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(u => `  <url>
    <loc>${BASE}${u.loc}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;

writeFileSync(resolve(root, 'public/sitemap.xml'), xml);
console.log(
  `Sitemap generated: ${allUrls.length} URLs (${blogUrls.length} blogs, ${staticUrls.length} static, ${researchUrls.length} research, ${publishedEps.length} episodes).`
);
