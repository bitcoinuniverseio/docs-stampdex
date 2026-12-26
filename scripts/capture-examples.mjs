// Captures the screens that need a trade in progress, using the real StampDEX
// interface with the example numbers in scripts/fixtures.
//
// No order, payment or wallet is touched: every API answer about the example
// is supplied here.
//
//   node scripts/capture-examples.mjs ../stampdex/frontend
//
// The argument is an app checkout with its packages installed. Afterwards run
// `npm run make:responsive-screens` and `npm run check:screens`.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = process.env.STAMPDEX_ORIGIN ?? 'https://stampdex.fun';
const PORT = 4611;
const app = process.argv[2] && resolve(process.argv[2]);
if (!app) {
  console.error('Pass the path of an app checkout, for example ../stampdex/frontend');
  process.exit(1);
}
const fixture = (id) => JSON.parse(readFileSync(join(ROOT, 'scripts', 'fixtures', `${id}.json`), 'utf8'));
const master = (id) => join(ROOT, 'assets', 'screens', `${id}.png`);
const { captures } = JSON.parse(readFileSync(join(ROOT, 'screenshots.manifest.json'), 'utf8'));
const cors = { 'access-control-allow-origin': '*' };
const browser = await chromium.launch();

async function open(id) {
  const { viewport, theme } = captures.find((c) => c.id === id);
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    deviceScaleFactor: viewport.deviceScaleFactor,
    colorScheme: theme,
  });
  await context.addInitScript((value) => localStorage.setItem('src20Theme_pro_v3', value), theme);
  return context.newPage();
}
async function visit(page, path) {
  await page.goto(ORIGIN + path, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(6000);
  await page.locator('button').filter({ hasText: /^\s*reject( all)?\s*$/i }).first().click({ timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(800);
}

// A failed order, on the live trade page.
{
  const order = fixture('failed-order');
  const page = await open('failed-order');
  await page.route(`**/api/v1/orders/${order.id}`, (route) => route.fulfill({ json: order, headers: cors }));
  await page.route(`**/api/v1/orders/${order.id}/refunds`, (route) => route.fulfill({ json: [], headers: cors }));
  await visit(page, `/track/${order.id}`);
  await page.getByText('Under review').waitFor();
  await page.screenshot({ path: master('failed-order') });
}

// The buy dialog at its last step, over the live token page.
{
  const { tick, balanceBtc, quote } = fixture('buy-review');
  const page = await open('buy-review');
  await visit(page, '/');
  const behind = (await page.screenshot({ type: 'jpeg', quality: 80 })).toString('base64');
  const entry = join(app, 'e2e', 'docs-buy-review.html');
  writeFileSync(entry, `<!doctype html><html class="dark"><meta name="viewport" content="width=device-width,initial-scale=1">
<body><div id="root"></div><script type="module">
import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '/src/index.css';
import '/src/App.jsx';
import BuyModal from '/src/components/modals/BuyModal.jsx';
const h = React.createElement;
const token = { ticker: '${tick}', identity: { tick: '${tick}', protocol: 'SRC-20', chain: 'bitcoin', network: 'mainnet', deployTx: 'c'.repeat(64) } };
createRoot(document.querySelector('#root')).render(h(QueryClientProvider, { client: new QueryClient() },
  h(MemoryRouter, {}, h(BuyModal, { isOpen: true, onClose() {}, token, walletAddress: 'example', walletType: 'unisat', userBtcBalance: ${balanceBtc} }))));
</script></body></html>`);
  const { createServer } = await import(pathToFileURL(join(app, 'node_modules/vite/dist/node/index.js')).href);
  process.chdir(app);
  const server = await createServer({ root: app, server: { port: PORT, host: '127.0.0.1' }, logLevel: 'error' });
  await server.listen();
  try {
    await page.addInitScript((value) => { window.__quote = value; }, quote);
    await page.route('**/modals/BuyModal.jsx*', async (route) => {
      const response = await route.fetch();
      const source = await response.text();
      const body = source.replace(/(setPreparedQuote\] = (?:\w+\()?useState\()null/, '$1window.__quote');
      if (body === source) throw new Error('BuyModal changed: the example quote was not applied');
      await route.fulfill({ response, body });
    });
    await page.route('**/api/v1/**', (route) => /orders/.test(route.request().url())
      ? route.fulfill({ json: { data: [] }, headers: cors }) : route.continue());
    await page.route('**/api/v1/src20/logo/*', async (route) =>
      route.fulfill({ response: await route.fetch({ url: `${ORIGIN}/logo.php?tick=${tick}&s=256` }) }));
    await page.goto(`http://127.0.0.1:${PORT}/e2e/docs-buy-review.html`);
    await page.addStyleTag({ content: `body{background:url(data:image/jpeg;base64,${behind}) 0 0/100% auto!important}` });
    await page.getByText('You pay').waitFor({ timeout: 60000 });
    await page.waitForTimeout(3500);
    await page.screenshot({ path: master('buy-review') });
  } finally {
    rmSync(entry);
    await server.close();
  }
}
await browser.close();
console.log('Captured failed-order and buy-review.');
process.exit(0);
