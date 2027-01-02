// Comprueba el HTML descargable sin cargar recursos externos.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Script } from 'node:vm';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root));
const html = read('index.html').toString('utf8');
const images = readdirSync(new URL('dist/art/', root)).filter(n => /[.](png|webp)$/i.test(n));
const expected = ['icon.svg', 'logo.svg', 'fonts/poppins.woff', 'fonts/text.woff',
  ...images.map(n => 'art/' + n)];
const assets = [...html.matchAll(/data:[\w+./-]+;base64,([A-Za-z0-9+/=]+)/g)]
  .map(m => Buffer.from(m[1], 'base64'));
assert.equal(assets.length, expected.length, 'Revisá los recursos integrados');
for (const name of expected) {
  const source = read('dist/' + name);
  assert.ok(assets.some(b => b.equals(source)), 'Falta o cambió ' + name);
}
assert.ok(html.includes(read('dist/fonts/OFL.txt').toString('utf8')), 'Falta la licencia de Poppins');
assert.doesNotMatch(html, /\b(?:src|href)=["'](?!#|data:)/i);
assert.doesNotMatch(html, /url\(\s*["']?(?!["']|data:|#)[a-z0-9./]/i);
const js = html.match(/<script>([\s\S]+?)<\/script>/i)?.[1];
assert.ok(js, 'Falta el juego en el HTML');
assert.doesNotThrow(() => new Script(js));
console.log('HTML autónomo verificado. Recursos integrados y comprobados:', assets.length);
