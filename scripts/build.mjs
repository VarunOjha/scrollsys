// Build cards.json from content/decks.json + content/cards/*.json, failing on rule violations.
// Usage: node scripts/build.mjs [--check]   (--check = validate only, don't write)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const decks = JSON.parse(readFileSync(join(root, 'content/decks.json'), 'utf8'));
const deckIds = new Set(decks.map((d) => d.id));
const dir = join(root, 'content/cards');
const cards = [];
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  const arr = JSON.parse(readFileSync(join(dir, f), 'utf8'));
  for (const c of arr) cards.push({ ...c, _file: f });
}
const errors = [], warns = [];
const ids = new Set(), titles = new Set();
const words = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
for (const c of cards) {
  const at = `${c._file}:${c.id}`;
  for (const k of ['id', 'deck', 'tag', 'title', 'body', 'points', 'angle', 'sources', 'checked'])
    if (c[k] == null || c[k] === '') errors.push(`${at} missing ${k}`);
  if (ids.has(c.id)) errors.push(`${at} duplicate id`); ids.add(c.id);
  if (titles.has(c.title)) errors.push(`${at} duplicate title`); titles.add(c.title);
  if (!deckIds.has(c.deck)) errors.push(`${at} unknown deck ${c.deck}`);
  const w = words(c.body); if (w < 60 || w > 90) errors.push(`${at} body ${w} words (60–90)`);
  if ((c.tag || '').length > 18) warns.push(`${at} tag > 18 chars`);
  if ((c.title || '').length > 60) warns.push(`${at} title ${c.title.length} chars (> 60)`);
  if (!Array.isArray(c.points) || c.points.length < 3 || c.points.length > 5) errors.push(`${at} needs 3–5 points`);
  if (!Array.isArray(c.sources) || !c.sources.length) errors.push(`${at} no sources`);
  for (const s of c.sources || []) if (!/^https:\/\//.test(s.url || '')) errors.push(`${at} bad source url ${s.url}`);
}
warns.forEach((w) => console.log('warn ', w));
errors.forEach((e) => console.log('ERROR', e));
const byDeck = Object.fromEntries(decks.map((d) => [d.id, cards.filter((c) => c.deck === d.id).length]));
console.log(`${cards.length} cards`, byDeck, `${errors.length} errors, ${warns.length} warnings`);
if (errors.length) process.exit(1);
if (!process.argv.includes('--check')) {
  const out = { built: new Date().toISOString(), decks, cards: cards.map(({ _file, ...c }) => c) };
  writeFileSync(join(root, 'cards.json'), JSON.stringify(out));
  console.log('wrote cards.json');
}
