// Verify the static files that Pages will serve. No external requests or account access.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { parse } from 'parse5';

const origin = 'https://mimrankhan.com';
const read = file => readFileSync('dist/' + file, 'utf8');
const errors = [];
const check = (ok, message) => { if (!ok) errors.push(message); };
const urls = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const sitemap = new Set(urls);
check(urls.length && sitemap.size === urls.length, 'Empty or duplicate sitemap entries');
check(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'), 'Sitemap missing from robots.txt');
check(!/^Disallow:\s*\/\s*$/mi.test(read('robots.txt')), 'Crawling disabled');
const pages = new Map();
const titles = new Set();
const descriptions = new Set();
const links = [];
let indexed = 0;
let papers = 0;

function collect(node, elements) {
  if (node.tagName) elements.push({
    tag: node.tagName, html: node.namespaceURI === 'http://www.w3.org/1999/xhtml',
    text: node.childNodes[0]?.value || '',
    attrs: Object.fromEntries(node.attrs.map(a => [a.name, a.value]))
  });
  for (const child of node.childNodes || []) collect(child, elements);
}

for (const file of readdirSync('dist', {recursive:true})) {
  if (!file.endsWith('.html') || /^google[\w-]+\.html$/.test(file)) continue;
  const url = origin + '/' + file.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
  const nodes = [];
  collect(parse(read(file)), nodes);
  const find = (key, value) => nodes.filter(n => n.attrs[key] === value);
  const meta = name => find('name', name)[0]?.attrs.content || find('property', name)[0]?.attrs.content;
  const test = (ok, reason) => check(ok, file + ' — ' + reason);
  if (find('http-equiv', 'refresh').length || meta('robots')?.includes('noindex')) {
    test(!sitemap.has(url), 'Redirect or excluded page in sitemap');
    continue;
  }
  indexed++;
  pages.set(url, new Set(nodes.map(n => n.attrs.id).filter(Boolean)));
  test(sitemap.has(url), 'Missing from sitemap');
  const canonical = find('rel','canonical');
  test(canonical.length === 1 && canonical[0].attrs.href === url, 'Incorrect canonical');
  const title = nodes.filter(n => n.tag === 'title' && n.html);
  test(title.length === 1 && title[0]?.text.trim() && !titles.has(title[0].text), 'Missing or duplicate title');
  titles.add(title[0]?.text);
  const description = meta('description');
  test(find('name', 'description').length === 1 && description?.trim() && !descriptions.has(description), 'Missing or duplicate description');
  descriptions.add(description);
  test(nodes.filter(n => n.tag === 'h1').length === 1, 'Expected a single H1');
  test(meta('og:url') === url && meta('twitter:url') === url, 'Incorrect social URL');
  for (const key of ['og:title','og:description','og:image','og:image:alt','twitter:card','twitter:image']) {
    test(meta(key), 'Missing ' + key);
  }
  test(find('src','/analytics.js').length === 1 && !nodes.some(n => /googletagmanager\.com|visitor-badge\.|countapi\./.test(n.attrs.src || '')), 'Check analytics consent loader');
  const graph = find('type','application/ld+json').flatMap(n => {
    const schema = JSON.parse(n.text);
    return schema['@graph'] || [schema];
  });
  const hasType = type => graph.some(item => item['@type'] === type);
  test(url === origin + '/' ? hasType('ProfilePage') : hasType('BreadcrumbList'), 'Missing profile or breadcrumbs');
  const route = new URL(url).pathname;
  if (/^\/series\/[^/]+$/.test(route)) test(hasType('CollectionPage') && !hasType('BlogPosting'), 'Expected a series archive');
  if (url.startsWith(origin+'/blog/') || /^\/series\/[^/]+\/.+/.test(route)) {
    test(hasType('BlogPosting') && meta('article:published_time'), 'Missing dated article');
  }
  if (url.startsWith(origin+'/research/')) {
    papers++;
    const paper = graph.find(item => item['@type'] === 'ScholarlyArticle');
    test(paper && paper.headline === meta('citation_title') && paper.identifier === 'https://doi.org/' + meta('citation_doi')
      && paper.author.length === find('name','citation_author').length && meta('citation_publication_date'), 'Incomplete paper metadata');
    if (nodes.some(n => n.tag === 'video')) {
      test(paper?.video?.contentUrl && paper.video.thumbnailUrl && paper.video.uploadDate, 'Missing video metadata');
      if (paper?.video) links.push([url,paper.video.contentUrl], [url,paper.video.thumbnailUrl]);
    }
  }
  for (const {tag,attrs} of nodes) {
    if (tag === 'img') test('alt' in attrs, 'Missing image alt attribute');
    const target = tag === 'a' ? attrs.href : attrs.src || attrs['data-src'];
    if (target) links.push([url,target]);
  }
  if (meta('og:image')) links.push([url,meta('og:image')]);
}
for (const url of sitemap) check(pages.has(url), 'Non-indexable sitemap URL ' + url);
for (const [from,ref] of links) {
  const u = new URL(ref,from);
  // DeltaForge is served from a separate Pages repository.
  if (u.origin !== origin || u.pathname === '/deltaforge/' || u.pathname.startsWith('/cdn-cgi/')) continue;
  const path = decodeURIComponent(u.pathname);
  const ids = pages.get(origin + path);
  check(ids || existsSync('dist' + path), from + ' links to missing ' + path);
  if (ids && u.hash) check(ids.has(decodeURIComponent(u.hash.slice(1))), from + ' links to missing ' + path + u.hash);
}
if (errors.length) {
  console.error([...new Set(errors)].join('\n'));
  process.exitCode = 1;
} else {
  console.log('SEO checks passed for %d pages, %d papers and %d references.', indexed, papers, links.length);
}
