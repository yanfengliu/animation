// Gate: keeps duplicated page constants in tests/ and scripts/ synchronized with index.html:
// SLANT <-> SLANT_DEG in tests/illusion.test.mjs, and MESSAGES eyes <-> EYES in scripts/shoot.mjs
// and MESSAGES in tests/lib/messages.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MESSAGES as CONTRACT_MESSAGES } from './lib/messages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

function extractNumber(source, name, label) {
  const match = new RegExp(`\\bconst\\s+${name}\\s*=\\s*(-?\\d+(?:\\.\\d+)?)\\s*;`).exec(source);
  assert.ok(match, `expected numeric constant ${name} in ${label}`);
  return Number(match[1]);
}

function extractIndexMessages(html) {
  const block = /\bconst\s+MESSAGES\s*=\s*\[([\s\S]*?)\];/.exec(html);
  assert.ok(block, 'expected const MESSAGES = [...] in index.html');
  const entries = [...block[1].matchAll(/\{\s*name:\s*['"]([^'"]+)['"]\s*,\s*az:\s*(-?\d+(?:\.\d+)?)\s*,\s*el:\s*(-?\d+(?:\.\d+)?)\b/g)]
    .map((m) => ({ name: m[1], az: Number(m[2]), el: Number(m[3]) }));
  assert.ok(entries.length > 0, 'parsed zero message entries from index.html MESSAGES');
  return entries;
}

function extractShootEyes(source) {
  const block = /\bconst\s+EYES\s*=\s*\{([^}]+)\}\s*;/.exec(source);
  assert.ok(block, 'expected const EYES = {...} in scripts/shoot.mjs');
  const entries = [...block[1].matchAll(/(?:['"]([^'"]+)['"]|([A-Za-z_$][\w$]*))\s*:\s*\[\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\]/g)]
    .map((m) => ({ name: m[1] ?? m[2], az: Number(m[3]), el: Number(m[4]) }));
  assert.ok(entries.length > 0, 'parsed zero EYES entries from scripts/shoot.mjs');
  return entries;
}

test('SLANT_DEG in tests/illusion.test.mjs matches SLANT in index.html', () => {
  const pageSlant = extractNumber(read('index.html'), 'SLANT', 'index.html');
  const testSlant = extractNumber(read('tests/illusion.test.mjs'), 'SLANT_DEG', 'tests/illusion.test.mjs');
  assert.equal(testSlant, pageSlant, `SLANT_DEG (${testSlant}) in tests/illusion.test.mjs differs from SLANT (${pageSlant}) in index.html`);
});

test('EYES in scripts/shoot.mjs and MESSAGES in tests/lib/messages.mjs match index.html MESSAGES', () => {
  const pageMessages = extractIndexMessages(read('index.html'));
  const shootEyes = extractShootEyes(read('scripts/shoot.mjs'));
  const contractMessages = CONTRACT_MESSAGES.map(({ name, az, el }) => ({ name, az, el }));

  assert.deepEqual(shootEyes, pageMessages, 'EYES in scripts/shoot.mjs must match MESSAGES in index.html in order and coordinates');
  assert.deepEqual(contractMessages, pageMessages, 'MESSAGES in tests/lib/messages.mjs must match MESSAGES in index.html in order and coordinates');
});
