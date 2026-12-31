import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { defineConfig } from 'vite';

const CACHE_LINE = /const CACHE = '[^']+';/;
const ASSETS_BLOCK = /const ASSETS = \[[\s\S]*?\];/;

// Подставляет версию кэша и полный список файлов сборки в sw.js.
// Новый релиз всегда даёт новый service worker, а установка сразу кэширует все файлы.
export function injectServiceWorkerBuild(source, { version, assets }) {
  if (!CACHE_LINE.test(source) || !ASSETS_BLOCK.test(source)) {
    throw new Error('sw.js: не найдены CACHE или ASSETS');
  }
  const list = assets.map((asset) => `  ${JSON.stringify(asset)},`).join('\n');
  return source
    .replace(CACHE_LINE, () => `const CACHE = 'longcat-${version}';`)
    .replace(ASSETS_BLOCK, () => `const ASSETS = [\n${list}\n];`);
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

function buildFiles(outDir) {
  return listFiles(outDir)
    .map((file) => ({ file, rel: relative(outDir, file).split(sep).join('/') }))
    .filter(({ rel }) => rel !== 'sw.js')
    .sort((a, b) => a.rel.localeCompare(b.rel));
}

function buildVersion(files) {
  const hash = createHash('sha256');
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
      const files = buildFiles(outDir);
      const swPath = join(outDir, 'sw.js');
      const source = readFileSync(swPath, 'utf8');
      const assets = ['./', ...files.map(({ rel }) => `./${rel}`)];
      writeFileSync(
        swPath,
        injectServiceWorkerBuild(source, { version: buildVersion(files), assets }),
      );
    },
  };
}

// Относительный base нужен для GitHub Pages: сайт открывается из подпапки /longcat/.
export default defineConfig({
  base: './',
  plugins: [serviceWorkerVersionPlugin()],
});
