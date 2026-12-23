// Cuts the pictures on the docs home page from the product screenshots the
// docs already publish. Run after the screenshots change: npm run make:home
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const OUT = join(ROOT, 'src/assets/home');
// name: screenshot, left, top, width, height, output width
const CUTS = {
  'hero-market': ['market-mobile-dark.640w', 0, 112, 640, 640, 560],
  'hero-stamps': ['stamps-desktop-dark.1400w', 22, 316, 572, 572, 560],
  'hero-buy': ['buy-review.1400w', 388, 180, 600, 600, 560],
  buy: ['buy-review.1400w', 388, 180, 600, 375, 640],
  sell: ['vault-desktop-dark.1400w', 770, 148, 588, 367, 640],
  collect: ['stamps-desktop-dark.1400w', 22, 316, 572, 357, 640],
  track: ['failed-order.1400w', 152, 309, 729, 455, 640],
  recover: ['failed-order.1400w', 122, 84, 729, 455, 640],
  stamps: ['stamps-desktop-dark.1400w', 20, 314, 776, 176, 880],
  src20: ['desk-desktop-light.1400w', 30, 418, 620, 141, 880],
};
mkdirSync(OUT, { recursive: true });
for (const [name, [file, left, top, width, height, size]] of Object.entries(CUTS)) {
  await sharp(join(ROOT, 'public/screens', `${file}.webp`))
    .extract({ left, top, width, height })
    .resize(size)
    .webp({ quality: 86 })
    .toFile(join(OUT, `${name}.webp`));
}
console.log(`Wrote ${Object.keys(CUTS).length} pictures to src/assets/home.`);
