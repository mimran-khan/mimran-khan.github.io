// The browser needs the public site ID. Never inject an API key or account credential.
import { readFile, writeFile } from 'node:fs/promises';

const siteId = process.env.CF_WEB_ANALYTICS_SITE_ID;
if (!/^[a-f0-9]{32}$/.test(siteId ?? '')) {
  throw new Error('Set the CF_WEB_ANALYTICS_SITE_ID repository variable to the public Web Analytics site ID.');
}
const file = new URL('../dist/analytics.js', import.meta.url);
const source = await readFile(file, 'utf8');
const marker = '__CF_WEB_ANALYTICS_SITE_ID__';
if (source.split(marker).length !== 2) throw new Error('Expected one Web Analytics site marker');
await writeFile(file, source.replace(marker, siteId));
