import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'www');

const COPY_ITEMS = [
  'index.html',
  'manifest.json',
  'sw.js',
  'css',
  'js',
  'icons'
];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const item of COPY_ITEMS) {
  const src = path.join(root, item);
  const dst = path.join(outDir, item);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dst, { recursive: true });
  }
}

console.log('Prepared www/ bundle for Capacitor:', COPY_ITEMS.join(', '));
