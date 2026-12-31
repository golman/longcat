import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { defineConfig } from 'vite';

const CACHE_LINE = /const CACHE = '[^']+';/;

// Подставляет версию кэша в sw.js. Версия зависит от содержимого сборки,
// поэтому новый релиз всегда даёт новый service worker.
export function injectServiceWorkerVersion(source, version) {
  return source.replace(CACHE_LINE, `const CACHE = 'longcat-${version}';`);
}

function listFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(full));
    else files.push(full);
  }
  return files;
}

function buildVersion(outDir) {
  const hash = createHash('sha256');
  const files = listFiles(outDir)
    .map((file) => ({ file, rel: relative(outDir, file).split(sep).join('/') }))
    .filter(({ rel }) => rel !== 'sw.js')
    .sort((a, b) => a.rel.localeCompare(b.rel));
  for (const { file, rel } of files) {
    hash.update(rel);
    hash.update(readFileSync(file));
  }
  return hash.digest('hex').slice(0, 12);
}

function serviceWorkerVersionPlugin() {
  let outDir = '';
  return {
    name: 'longcat-sw-version',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const swPath = join(outDir, 'sw.js');
      const source = readFileSync(swPath, 'utf8');
      writeFileSync(swPath, injectServiceWorkerVersion(source, buildVersion(outDir)));
    },
  };
}

// Относительный base нужен для GitHub Pages: сайт открывается из подпапки /longcat/.
export default defineConfig({
  base: './',
  plugins: [serviceWorkerVersionPlugin()],
});
