const path = require('node:path');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
const source = (name) => path.join(root, 'assets', 'brand', name);
const output = (name) => path.join(root, 'assets', 'images', name);

async function generate() {
  await sharp(source('flexicook-icon.svg')).resize(1024, 1024).png().toFile(output('icon.png'));
  await sharp(source('flexicook-mark.svg')).resize(512, 512).png().toFile(output('splash-icon.png'));
  await sharp(source('flexicook-mark.svg')).resize(432, 432).png().toFile(output('android-icon-foreground.png'));
  await sharp(source('flexicook-monochrome.svg')).resize(432, 432).png().toFile(output('android-icon-monochrome.png'));
  await sharp(source('flexicook-icon.svg')).resize(64, 64).png().toFile(output('favicon.png'));
}

generate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
