import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const wwwDir = path.join(rootDir, 'www');

const requiredFiles = [
  'www/index.html',
  'www/css/studio.css',
  'www/js/main.js',
  'capacitor.config.json',
  '.github/workflows/build-apk.yml',
];

let ok = true;
for (const rel of requiredFiles) {
  const full = path.join(rootDir, rel);
  if (!fs.existsSync(full)) {
    console.error(`MISSING: ${rel}`);
    ok = false;
  }
}

function collectJs(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectJs(full));
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

const jsFiles = collectJs(path.join(wwwDir, 'js'));
for (const file of jsFiles) {
  try {
    execSync(`node --check "${file}"`, { stdio: 'pipe' });
  } catch (err) {
    console.error(`SYNTAX ERROR in ${path.relative(rootDir, file)}:\n${err.stderr?.toString() || err.message}`);
    ok = false;
  }
}

if (!ok) {
  process.exit(1);
}
console.log(`Verified ${requiredFiles.length} core files and ${jsFiles.length} JS modules successfully.`);
