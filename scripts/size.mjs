import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const ROOT = resolve(import.meta.dirname, '..');
const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8'));

function resolveTarget(value) {
  if (typeof value === 'string') return value;
  return value.import ?? value.default ?? null;
}

function formatBytes(bytes) {
  return `${String(bytes).padStart(6)} B`;
}

const entries = Object.entries(pkg.exports ?? {});
const rows = [];

for (const [subpath, value] of entries) {
  const target = resolveTarget(value);
  if (!target) continue;
  const buf = readFileSync(resolve(ROOT, target));
  const gzip = gzipSync(buf, { level: 9 }).length;
  rows.push({ subpath, raw: buf.length, gzip });
}

const width = Math.max(11, ...rows.map((row) => row.subpath.length));
console.log(`${'Entry point'.padEnd(width)}  ${'Raw'.padStart(8)}  ${'Gzip'.padStart(8)}`);
console.log(`${'-'.repeat(width)}  ${'-'.repeat(8)}  ${'-'.repeat(8)}`);

for (const row of rows) {
  console.log(
    `${row.subpath.padEnd(width)}  ${formatBytes(row.raw)}  ${formatBytes(row.gzip)}`,
  );
}
