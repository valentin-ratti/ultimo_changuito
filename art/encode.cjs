// Convertí las planchas PNG creadas por Blender al formato que carga el juego.
const sharp = require('sharp');
const settings = {
  productos: { quality: 94, alphaQuality: 96 },
  super: { quality: 94, alphaQuality: 96 },
  people: { quality: 92, alphaQuality: 92 }
};
async function run() {
  for (const name of process.argv.slice(2)) {
    if (!Object.hasOwn(settings, name)) throw new Error('Imagen desconocida: ' + name);
    const output = 'dist/art/' + name + '.webp';
    const result = await sharp('art/' + name + '.png')
      .webp({ ...settings[name], effort: 5 })
      .toFile(output);
    console.log(output, result.width, result.height);
  }
}
run().catch(err => { console.error(err); process.exitCode = 1; });
