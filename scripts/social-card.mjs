// Draws the 1200x630 picture shown when a docs page is shared: the page's name
// in the product's typeface, beside the part of the product it explains,
// printed on a stamp.
//
// Latin text is drawn as shapes from the fonts in src/assets/fonts, so a card
// looks the same on every build machine. Chinese uses a font of the machine.
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { create } from 'fontkitten';
import sharp from 'sharp';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
// Each file opens at its default weight; fontkitten cannot vary a woff2 file.
const font = (file) => create(readFileSync(join(ROOT, 'src/assets/fonts', file)));
const DISPLAY = font('bricolage-grotesque-latin-wght-normal.woff2');
const BODY = font('geist-latin-wght-normal.woff2');
const MONO = font('geist-mono-latin-wght-normal.woff2');
const MARK = readFileSync(join(ROOT, 'public/favicon.svg'), 'utf8').replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, '');

const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const isWide = (character) => /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(character);

/** Shapes for one line of text, and its width. */
function write(text, { face, size, x = 0, y = 0, fill, tracking = 0 }) {
  const unit = size / face.unitsPerEm;
  let at = x;
  let out = '';
  for (const character of text) {
    if (isWide(character)) {
      out += `<text x="${at.toFixed(1)}" y="${y}" font-size="${size}" font-weight="700" font-family="Noto Sans CJK SC, PingFang SC, Microsoft YaHei, WenQuanYi Zen Hei, sans-serif" fill="${fill}">${esc(character)}</text>`;
      at += size;
      continue;
    }
    const glyph = face.glyphForCodePoint(character.codePointAt(0));
    const shape = glyph.path.toSVG();
    if (shape) out += `<path transform="translate(${at.toFixed(2)} ${y}) scale(${unit} ${-unit})" d="${shape}" fill="${fill}"/>`;
    at += glyph.advanceWidth * unit + tracking * size;
  }
  return { svg: out, width: at - x };
}

const widthOf = (text, options) => write(text, { ...options, fill: '' }).width;

/** Breaks a title into lines that fit, at the largest size that needs three or fewer. */
function fitTitle(title, width) {
  const words = [...title].some(isWide) ? title.match(/[\x21-\x7e]+|\s+|[^\x21-\x7e\s]/g) : title.split(/(\s+)/);
  for (const size of [84, 74, 64, 54, 46]) {
    const options = { face: DISPLAY, size, tracking: -0.035 };
    const lines = [''];
    for (const word of words) {
      const next = lines.at(-1) + word;
      if (!lines.at(-1).trim() || widthOf(next.trim(), options) <= width) lines[lines.length - 1] = next;
      else lines.push(word);
    }
    const clean = lines.map((line) => line.trim()).filter(Boolean);
    if (clean.length <= 3 && clean.every((line) => widthOf(line, options) <= width)) return { size, lines: clean };
  }
  throw new Error(`Title is too long for its card: ${title}`);
}

// What to print on the stamp, cut from a screenshot the docs already show:
// left, top, width, then a height and the color around it when not square.
const PICTURES = {
  market: ['market-mobile-dark.640w.webp', 0, 112, 640],
  token: ['token-mobile-dark.640w.webp', 0, 112, 640],
  stamps: ['stamps-desktop-dark.1400w.webp', 22, 316, 572],
  wallet: ['wallet-connect.960w.webp', 190, 22, 580],
  buy: ['buy-review.960w.webp', 266, 124, 410],
  order: ['failed-order.960w.webp', 106, 214, 400, 336, '#f3f1ee'],
  portfolio: ['vault-desktop-dark.960w.webp', 526, 100, 408, 270, '#0b0b0e'],
};

function pictureFor(route) {
  if (/^\/(api|agents|markdown)/.test(route)) return 'code';
  if (/wallet|psbt/.test(route)) return 'wallet';
  if (/collect|list-a-stamp|bitcoin-stamps|offers/.test(route)) return 'stamps';
  if (/order|recovery|settlement|troubleshoot|cancel/.test(route)) return 'order';
  if (/buy-src20|fees|custody|safety/.test(route)) return 'buy';
  if (/portfolio|sell/.test(route)) return 'portfolio';
  if (/token|market-data|src20|price|identity/.test(route)) return 'token';
  return 'market';
}

const SIDE = 440;
const EDGE = 22;
const INNER = SIDE - EDGE * 2;

function paper() {
  const teeth = 16;
  const step = SIDE / teeth;
  const r = step * 0.3;
  const flat = step / 2 - r;
  let d = 'M0 0';
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    for (let i = 0; i < teeth; i += 1) d += `l${dx * flat} ${dy * flat}a${r} ${r} 0 0 0 ${dx * 2 * r} ${dy * 2 * r}l${dx * flat} ${dy * flat}`;
  }
  return `${d}z`;
}

const pictures = new Map();
async function picture(name) {
  if (!pictures.has(name)) {
    const [file, left, top, width, height = width, background = '#0e0e12'] = PICTURES[name];
    const cut = await sharp(join(ROOT, 'public/screens', file)).extract({ left, top, width, height }).resize(INNER, INNER, { fit: 'contain', background }).png().toBuffer();
    pictures.set(name, `<image x="${EDGE}" y="${EDGE}" width="${INNER}" height="${INNER}" href="data:image/png;base64,${cut.toString('base64')}"/>`);
  }
  return pictures.get(name);
}

function code() {
  const lines = [
    [['GET', '#c6f24e'], [' /api/v1', '#f6f5f1']],
    [['    /market/tokens', '#f6f5f1']],
    [],
    [['{', '#8d8c99']],
    [['  "tick"', '#9aa0ff'], [': ', '#8d8c99'], ['"STAMP"', '#c6f24e'], [',', '#8d8c99']],
    [['  ...', '#8d8c99']],
    [['}', '#8d8c99']],
  ];
  let out = `<rect x="${EDGE}" y="${EDGE}" width="${INNER}" height="${INNER}" fill="#0e0e12"/>`;
  lines.forEach((line, row) => {
    let x = EDGE + 30;
    for (const [text, fill] of line) {
      const run = write(text, { face: MONO, size: 28, x, y: EDGE + 84 + row * 44, fill });
      out += run.svg;
      x += run.width;
    }
  });
  return out;
}

export async function drawCard({ route, title, address }) {
  const plain = route.replace(/^\/zh-cn(?=\/|$)/, '') || '/';
  const name = pictureFor(plain);
  const { size, lines } = fitTitle(title, 560);
  const leading = Math.round(size * 1.04);
  const top = 356 - ((lines.length - 1) * leading) / 2 + size * 0.3;
  const ink = '#f6f5f1';
  const brand = write('stampdex', { face: DISPLAY, size: 46, x: 146, y: 116, fill: ink, tracking: -0.045 });
  const dot = write('.', { face: DISPLAY, size: 46, x: 146 + brand.width, y: 116, fill: '#7c84ff' });
  const docs = write('docs', { face: BODY, size: 28, x: 146 + brand.width + dot.width + 16, y: 115, fill: '#b9b8c2', tracking: -0.01 });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><radialGradient id="a" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(1200 0) scale(660 460)"><stop stop-color="#3540f5" stop-opacity=".72"/><stop offset="1" stop-color="#3540f5" stop-opacity="0"/></radialGradient>
<radialGradient id="b" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(0 630) scale(540 270)"><stop stop-color="#c6f24e" stop-opacity=".18"/><stop offset="1" stop-color="#c6f24e" stop-opacity="0"/></radialGradient></defs>
<path fill="#0e0e12" d="M0 0h1200v630H0z"/><path fill="url(#a)" d="M0 0h1200v630H0z"/><path fill="url(#b)" d="M0 0h1200v630H0z"/>
<g transform="translate(68 66) scale(1.06)">${MARK}</g>${brand.svg}${dot.svg}${docs.svg}
${lines.map((line, index) => write(line, { face: DISPLAY, size, x: 72, y: Math.round(top + index * leading), fill: ink, tracking: -0.035 }).svg).join('\n')}
${write(address, { face: BODY, size: 26, x: 74, y: 560, fill: '#c6f24e' }).svg}
<g transform="translate(690 95)"><path d="${paper()}" fill="#f6f5f1"/>${name === 'code' ? code() : await picture(name)}</g>
</svg>`;
  return sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true, quality: 92, dither: 0.6, effort: 2 }).toBuffer();
}
