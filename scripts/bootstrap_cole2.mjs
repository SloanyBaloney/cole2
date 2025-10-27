// Original bootstrap script (included for reference)
// Run: node scripts/bootstrap_cole2.mjs
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';

function ensureDir(path) {
  if (!existsSync(path)) mkdirSync(path, { recursive: true });
}

function write(path, content) {
  ensureDir(dirname(path));
  writeFileSync(path, content, 'utf8');
}

const root = join(process.cwd(), 'cole2');

console.log('This file is a reference copy of the bootstrap used to create the project.');
