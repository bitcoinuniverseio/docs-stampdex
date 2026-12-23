// Every Latin letter on a page must come from a font this site ships.
//
// The site once shipped a font file that held only a few letters. The browser
// filled in the rest from a system font, letter by letter, so words mixed two
// typefaces on every page and nothing failed. This asks the browser which font
// drew the text. It also checks that nothing hidden can take keyboard focus.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const DIST = resolve(fileURLToPath(new URL('..', import.meta.url)), 'dist');
const BASE = '/docs-stampdex';
const PAGES = ['/', '/guides/buy-src20/', '/concepts/custody/', '/api/quickstart/', '/reference/fees/', '/zh-cn/', '/zh-cn/guides/buy-src20/'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif' };

if (!existsSync(DIST)) {
  console.error('No dist directory. Run `npm run build` first.');
  process.exit(1);
}

const server = createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).replace(BASE, '');
  let file = join(DIST, path);
  if (!file.startsWith(DIST)) return response.writeHead(403).end();
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) return response.writeHead(404).end();
  response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  return response.end(readFileSync(file));
});
await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const origin = `http://127.0.0.1:${server.address().port}${BASE}`;

const browser = await chromium.launch();
const failures = [];
for (const path of PAGES) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(origin + path, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // Only text made of plain Latin letters: Chinese and symbols are meant to use
  // the reader's own fonts.
  const count = await page.evaluate(() => {
    let index = 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const parent = node.parentElement;
      if (!/[A-Za-z]/.test(node.data) || !/^[\x20-\x7e\s]+$/.test(node.data)) continue;
      if (!parent || parent.closest('script, style, noscript, svg, select, template') || !parent.getClientRects().length) continue;
      const span = document.createElement('span');
      span.dataset.typeface = String(index);
      node.replaceWith(span);
      span.append(node);
      index += 1;
    }
    return index;
  });
  const client = await page.context().newCDPSession(page);
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  const { root } = await client.send('DOM.getDocument');
  const { nodeIds } = await client.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-typeface]' });
  let shipped = 0;
  const system = new Map();
  for (const nodeId of nodeIds) {
    const { fonts } = await client.send('CSS.getPlatformFontsForNode', { nodeId });
    for (const font of fonts) {
      if (font.isCustomFont) shipped += font.glyphCount;
      else system.set(font.familyName, (system.get(font.familyName) ?? 0) + font.glyphCount);
    }
  }
  const missing = [...system.values()].reduce((sum, value) => sum + value, 0);
  if (!count || !shipped) failures.push(`${path}: no text was measured`);
  if (missing) failures.push(`${path}: ${missing} of ${missing + shipped} letters use a system font (${[...system.keys()].join(', ')})`);
  const closedDialogs = await page.evaluate(() => [...document.querySelectorAll('dialog:not([open])')].filter((dialog) => dialog.getClientRects().length).map((dialog) => dialog.getAttribute('aria-label') ?? dialog.className));
  if (closedDialogs.length) failures.push(`${path}: closed windows are still displayed: ${closedDialogs.join(', ')}`);
  console.log(`${path} ${shipped} letters`);
  await page.close();
}
await browser.close();
server.close();
if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log('Every page uses the shipped typefaces.');
