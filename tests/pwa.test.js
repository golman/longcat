import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { injectServiceWorkerBuild } from '../vite.config.js';

const root = path.resolve(import.meta.dirname, '..');
const publicDir = path.join(root, 'public');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function pngSize(file) {
  const buf = fs.readFileSync(file);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  assert.ok(buf.subarray(0, 8).equals(sig), `${file}: не PNG`);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

test('pwa: манифест содержит обязательные поля и иконки 192/512', () => {
  const manifest = JSON.parse(read('public/manifest.json'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.ok(manifest.name && manifest.short_name);
  assert.ok(Array.isArray(manifest.icons));
  for (const size of [192, 512]) {
    const icon = manifest.icons.find(
      (i) => i.sizes === `${size}x${size}` && i.type === 'image/png',
    );
    assert.ok(icon, `нет PNG-иконки ${size}`);
    const file = path.join(publicDir, icon.src.replace('./', ''));
    const dims = pngSize(file);
    assert.deepEqual(dims, { width: size, height: size });
  }
  const maskable = manifest.icons.find((i) => i.purpose === 'maskable');
  assert.ok(maskable, 'нет maskable-иконки');
  assert.ok(fs.existsSync(path.join(publicDir, maskable.src.replace('./', ''))));
});

test('pwa: service worker кэширует оболочку и обрабатывает офлайн', () => {
  const sw = read('public/sw.js');
  assert.match(sw, /const CACHE = 'longcat-v\d+';/);
  assert.match(sw, /addEventListener\('install'/);
  assert.match(sw, /addEventListener\('activate'/);
  assert.match(sw, /addEventListener\('fetch'/);
  assert.match(sw, /request\.mode === 'navigate'/);
  assert.match(sw, /const SHELL = '\.\/index\.html'/);
  assert.match(sw, /caches\.match\(SHELL\)/);
  const assetsMatch = sw.match(/const ASSETS = \[([\s\S]*?)\];/);
  assert.ok(assetsMatch, 'нет списка ASSETS');
  const assets = [...assetsMatch[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.ok(assets.includes('./index.html'));
  for (const asset of assets) {
    if (asset === './') continue;
    const rel = asset.replace('./', '');
    const file = rel === 'index.html' ? path.join(root, rel) : path.join(publicDir, rel);
    assert.ok(fs.existsSync(file), `нет файла ${asset}`);
  }
});

test('pwa: страница подключает манифест и apple-touch-icon', () => {
  const html = read('index.html');
  assert.match(html, /<link rel="manifest" href="\.\/manifest\.json" \/>/);
  assert.match(html, /apple-touch-icon/);
  assert.match(html, /apple-touch-icon\.png/);
});

test('pwa: сборка подставляет версию кэша и файлы в sw.js', () => {
  const sw = read('public/sw.js');
  const stamped = injectServiceWorkerBuild(sw, {
    version: 'abc123',
    assets: ['./', './index.html', './assets/index-123.js'],
  });
  assert.match(stamped, /const CACHE = 'longcat-abc123';/);
  assert.doesNotMatch(stamped, /const CACHE = 'longcat-v\d+';/);
  assert.match(
    stamped,
    /const ASSETS = \[\n {2}"\.\/",\n {2}"\.\/index\.html",\n {2}"\.\/assets\/index-123\.js",\n\];/,
  );
  assert.doesNotMatch(stamped, /\.\/favicon\.svg/);
  assert.throws(() => injectServiceWorkerBuild('const X = 1;', { version: 'a', assets: [] }));
  assert.match(stamped, /addEventListener\('fetch'/);
});

test('pwa: регистрация service worker и кнопка установки в main.js', () => {
  const main = read('src/main.js');
  assert.match(main, /navigator\.serviceWorker\s*\.register\('\.\/sw\.js'\)/);
  assert.match(main, /beforeinstallprompt/);
  assert.match(main, /SKIP_WAITING/);
  assert.match(main, /swRegistration\.update\(\)/);
});
