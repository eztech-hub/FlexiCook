const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const directory = path.resolve(__dirname, '..', 'assets', 'images', 'recipes');

async function optimize() {
  const files = fs.readdirSync(directory).filter((file) => file.endsWith('.png'));
  await Promise.all(
    files.map((file) =>
      sharp(path.join(directory, file))
        .resize({ width: 1400, withoutEnlargement: true })
        .webp({ quality: 82, smartSubsample: true })
        .toFile(path.join(directory, file.replace(/\.png$/, '.webp'))),
    ),
  );
}

optimize().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
