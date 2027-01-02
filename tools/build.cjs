// Empaqueta el juego de dist/ en un único HTML para jugar sin servidor.
const fs = require('node:fs');
const path = require('node:path');
const { buildSync } = require('esbuild');

const root = path.resolve(__dirname, '..');
const input = path.join(root, 'dist');
const output = path.join(root, 'index.html');
const read = name => fs.readFileSync(path.join(input, name), 'utf8');
const mime = { '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff': 'font/woff' };

function dataURL(name) {
  const type = mime[path.extname(name)];
  if (!type) throw new Error('Formato desconocido en ' + name);
  const bytes = fs.readFileSync(path.join(input, name));
  return 'data:' + type + ';base64,' + bytes.toString('base64');
}

function replaceOnce(text, token, replacement) {
  if (text.split(token).length !== 2) throw new Error('Revisá la referencia a ' + token);
  return text.replace(token, () => replacement);
}

// El empaquetador mantiene los ámbitos de los módulos y resuelve sus imports.
let js = buildSync({
  absWorkingDir: input,
  entryPoints: ['app.mjs'],
  platform: 'browser',
  format: 'iife',
  target: 'es2020',
  charset: 'utf8',
  bundle: true,
  write: false
}).outputFiles[0].text;
// El mapa de productos lo usan tanto Canvas como el CSS de la lista.
// Se guarda una sola copia, incluso al abrir el archivo sin conexión.
const files = fs.readdirSync(path.join(input, 'art')).filter(n => n.endsWith('.webp')).sort();
const art = Object.fromEntries(files.map(n => [path.parse(n).name, dataURL('art/' + n)]));
js = replaceOnce(js, '"art/" + name + ".webp"', 'embeddedArt[name]');
js = [
  '(() => {',
  'const embeddedArt = ' + JSON.stringify(art) + ';',
  'document.documentElement.style.setProperty("--productos", "url(" + embeddedArt.productos + ")");',
  js,
  '})();'
].join('\n');
const css = replaceOnce(read('style.css'), 'url(art/productos.webp)', 'var(--productos)')
  .replace(/url\((fonts\/[\w-]+\.woff)\)/g, (_, font) => 'url("' + dataURL(font) + '")');

// Las precargas de la versión web sobran cuando el recurso ya está en el HTML.
let html = read('index.html').replace(/^ *<link rel="preload"[^>]*>\r?\n/gm, '');
html = replaceOnce(html, 'href="icon.svg"', 'href="' + dataURL('icon.svg') + '"');
html = replaceOnce(html, 'src="logo.svg"', 'src="' + dataURL('logo.svg') + '"');
html = replaceOnce(html, '<link rel="stylesheet" href="style.css">',
  '<!--\n' + read('fonts/OFL.txt') + '\n-->\n  <style>\n' + css + '\n  </style>');
html = replaceOnce(html, '<script type="module" src="app.mjs"></script>',
  '<script>\n' + js.replace(/<\/script/gi, '<\\/script') + '\n</script>');

if (/(?:src|href)="(?!#|data:)|['"]art\/|url\(['"]?fonts\//.test(html)) {
  throw new Error('Quedó una referencia externa en el HTML.');
}
if (process.argv.includes('--check')) {
  if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== html) {
    console.error('El archivo index.html está desactualizado. Ejecutá npm run build.');
    process.exitCode = 1;
  } else {
    console.log('index.html coincide con las fuentes de dist/.');
  }
} else {
  fs.writeFileSync(output, html);
  console.log('Se generó index.html (' + Buffer.byteLength(html) + ' bytes).');
}
