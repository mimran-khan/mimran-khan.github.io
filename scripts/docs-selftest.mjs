#!/usr/bin/env node
/**
 * Cold-start / docs ironclad self-test.
 * Run from repo root: node scripts/docs-selftest.mjs
 * Exit 0 = pack + key repo invariants look consistent.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'fs';
import { resolve, dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const errors = [];
const warnings = [];

function ok(cond, msg) {
  if (!cond) errors.push(msg);
}
function warn(cond, msg) {
  if (!cond) warnings.push(msg);
}
function read(rel) {
  return readFileSync(resolve(root, rel), 'utf-8');
}
function exists(rel) {
  return existsSync(resolve(root, rel));
}

const requiredDocs = [
  'AGENTS.md',
  'docs/ops/00-read-order.md',
  'docs/ops/16-authority-and-conflicts.md',
  'docs/ops/17-series-status-and-backlog.md',
  'docs/ops/18-image-generation.md',
  'docs/ops/19-homepage-and-content-collections.md',
  'docs/ops/20-cold-start-selftest.md',
  'docs/ops/21-human-vault-and-access.md',
  'docs/skills/write-series-article.md',
  'docs/examples/episode-template.astro',
  'docs/examples/linkedin-post-ep72.txt',
  'docs/examples/manifest-episode.pending.json',
  'docs/examples/decision-table-snippet.html',
];

for (const rel of requiredDocs) {
  ok(exists(rel), `missing required doc: ${rel}`);
}

const agents = exists('AGENTS.md') ? read('AGENTS.md') : '';
ok(agents.includes('Authority hierarchy'), 'AGENTS.md missing Authority hierarchy');
ok(agents.includes('episode-template.astro'), 'AGENTS.md must point at episode template');
ok(!agents.includes('/Users/predatorroxy.macpro'), 'AGENTS.md must not hardcode Mac absolute path');

const skill = exists('docs/skills/write-series-article.md') ? read('docs/skills/write-series-article.md') : '';
ok(skill.includes('DATA DRIVEN') || skill.includes('data-driven') || skill.includes('episodes.json'), 'skill must describe data-driven updates');
ok(!skill.includes('Add the new episode to the "Published" slider'), 'skill must not instruct hand-editing homepage slider');

const opsDir = resolve(root, 'docs/ops');
if (existsSync(opsDir)) {
  for (const name of readdirSync(opsDir)) {
    const full = join(opsDir, name);
    if (!statSync(full).isFile()) continue;
    const text = readFileSync(full, 'utf-8');
    ok(!text.includes('/Users/predatorroxy.macpro'), `ops file has Mac absolute path: ${name}`);
  }
}

ok(exists('src/data/episodes.json'), 'missing episodes.json');
ok(exists('src/components/NextEpisodeTeaser.astro'), 'missing NextEpisodeTeaser');
ok(exists('public/series/ep01-deep-agents.png'), 'missing EP01 reference hero');
ok(exists('public/og-default.png') || exists('public/og-image.svg'), 'missing OG fallback asset');

const isStaging = exists('manifest.json') && exists('.github/workflows/scheduled-release.yml');
if (isStaging) {
  ok(exists('manifest.json'), 'staging missing manifest.json');
  const wf = read('.github/workflows/scheduled-release.yml');
  ok(wf.includes('AGENTS.md') || wf.includes('docs/'), 'scheduled-release should mention keeping AGENTS.md/docs');
  ok(wf.includes('git rm -f .github/workflows/scheduled-release.yml'), 'release-clean must strip staging workflows');
  ok(!wf.includes('git rm') || !wf.match(/git rm[^\n]*AGENTS\.md/), 'release-clean must NOT delete AGENTS.md');

  const eps = JSON.parse(read('src/data/episodes.json'));
  const m = JSON.parse(read('manifest.json'));
  ok(Array.isArray(eps) && eps.length > 0, 'episodes.json empty');
  ok(Array.isArray(m.episodes) && m.episodes.length > 0, 'manifest episodes empty');
  warn(eps.every((e) => !/^\d{4}-\d{2}-\d{2}$/.test(e.date || '')), 'episodes.json has ISO dates (prefer "Mon D" style)');

  // template import sanity
  const tmpl = read('docs/examples/episode-template.astro');
  ok(tmpl.includes("NextEpisodeTeaser"), 'episode template must include NextEpisodeTeaser');
  ok(tmpl.includes("ShareButtons"), 'episode template must include ShareButtons');
} else {
  warnings.push('public clone detected (no manifest/workflows) - staging-only checks skipped');
  ok(exists('AGENTS.md'), 'public clone still needs AGENTS.md');
}

console.log('docs-selftest');
if (warnings.length) {
  console.log('warnings:');
  for (const w of warnings) console.log(' -', w);
}
if (errors.length) {
  console.log('FAIL:');
  for (const e of errors) console.log(' -', e);
  process.exit(1);
}
console.log('PASS');
process.exit(0);
