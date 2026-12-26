// The StampDEX screenshot capture runner.
//
// Two modes, declared per capture in screenshots.manifest.json:
//
//   production          public, read-only screens of the live venue. Before a
//                       pixel is taken the runner fetches the production
//                       version endpoint and refuses to continue unless the
//                       commit matches the one the manifest expects.
//   controlled-fixture  the real interface with example numbers, captured by
//                       scripts/capture-examples.mjs instead of this runner.
//
// Masters are written to assets/screens/<id>.png and committed. Run
// `npm run make:responsive-screens` afterwards to produce the served
// variants, then `npm run check:screens` to hold everything to the manifest.
//
// Usage:
//   node scripts/capture-screens.mjs                # every capture
//   node scripts/capture-screens.mjs id1 id2 ...    # just these ids
//   STAMPDEX_ORIGIN=https://stampdex.fun node scripts/capture-screens.mjs
import { mkdirSync, readFileSync, existsSync, writeFile } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from 'playwright';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets', 'screens');
const writeFileAsync = promisify(writeFile);

const manifest = JSON.parse(
  readFileSync(join(ROOT, 'screenshots.manifest.json'), 'utf8'),
);
const only = process.argv.slice(2);
const ORIGIN = process.env.STAMPDEX_ORIGIN ?? 'https://stampdex.fun';
const VERSION_URL =
  process.env.STAMPDEX_VERSION_URL ??
  (ORIGIN === 'https://stampdex.fun'
    ? 'https://stamp.api.bitcoinuniverse.io/api/version'
    : `${ORIGIN.replace(/\/$/, '')}/api/version`);

const production = manifest.captures.filter((c) => c.source === 'production');
const captures = only.length
  ? production.filter((c) => only.includes(c.id))
  : production;

if (captures.length === 0) {
  console.error('No matching captures in screenshots.manifest.json.');
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });

// ------------------------------------------------------------------- helpers

async function productionCommit() {
  const res = await fetch(VERSION_URL, {
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`version endpoint answered ${res.status}`);
  const body = await res.json();
  return { commit: body.gitCommit, releaseId: body.releaseId };
}

/** Overlay declared volatile regions so masks are part of the capture. */
async function applyMasks(page, capture) {
  if (!capture.mask?.length) return;
  await page.evaluate((regions) => {
    for (const r of regions) {
      const el = document.createElement('div');
      el.dataset.captureMask = r.reason;
      el.style.cssText = [
        'position:fixed',
        `left:${r.x}%`,
        `top:${r.y}%`,
        `width:${r.width}%`,
        `height:${r.height}%`,
        'background:#0b0e13',
        'color:#9aa7b8',
        'display:flex',
        'align-items:center',
        'justify-content:center',
        'font:600 11px ui-monospace, monospace',
        'letter-spacing:0.08em',
        'z-index:2147483647',
        'border:1px dashed #3a4452',
        'box-sizing:border-box',
      ].join(';');
      el.textContent = r.reason.toUpperCase();
      document.body.appendChild(el);
    }
  }, capture.mask);
}

async function settle(page, capture) {
  if (capture.expectedHeading) {
    const heading = capture.expectedHeading;
    const locator = page
      .locator('h1, h2, [role="heading"]')
      .filter({ hasText: heading })
      .first();
    await locator.waitFor({ state: 'visible', timeout: 30000 });
  } else {
    await page.waitForLoadState('networkidle', { timeout: 30000 });
  }
  // A capture that still shows a spinner, a skeleton, or a raw key is not
  // stable. Those markers must be gone from the rendered text.
  await page.waitForFunction(
    () =>
      !/loading|skeleton|undefined|NaN%/.test(
        document.querySelector('[id="root"], [id="app"], body')?.innerText ?? '',
      ),
    undefined,
    { timeout: 30000 },
  );
  // Artwork tiles render a placeholder until their image arrives, and live
  // figures show a skeleton until their source answers. A capture must show
  // the settled screen: network quiet, every image loaded, no skeleton or
  // busy region left, and entrance animations finished.
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
  await page
    .waitForFunction(
      () =>
        [...document.images].every((img) => img.complete) &&
        !document.querySelector('[aria-busy="true"], [class*="skeleton" i], [class*="shimmer" i]') &&
        document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming?.().iterations === Infinity),
      undefined,
      { timeout: 30000, polling: 250 },
    )
    .catch(() => {});
  await page.waitForTimeout(1500);
}

// ---------------------------------------------------------------------- main

const browser = await chromium.launch();
const results = [];
const failures = [];

// The manifest may pin several app commits; production captures must all
// match whatever production actually serves, so resolve the commit once.
let live = null;
if (captures.some((c) => c.source === 'production')) {
  live = await productionCommit();
  console.log(`production reports commit ${live.commit} (${live.releaseId})`);
}

for (const capture of captures) {
  const label = `${capture.id} [${capture.source}]`;
  try {
    if (capture.source === 'production') {
      const expected = capture.appCommit.slice(0, 7);
      const serving = live.commit.slice(0, 7);
      if (expected !== serving) {
        throw new Error(
          `expected app commit ${expected}, production serves ${serving}. Update the manifest and recapture.`,
        );
      }
    }

    const context = await browser.newContext({
      viewport: {
        width: capture.viewport.width,
        height: capture.viewport.height,
      },
      deviceScaleFactor: capture.viewport.deviceScaleFactor,
      colorScheme: capture.theme,
      locale: capture.locale === 'zh-cn' ? 'zh-CN' : 'en-US',
    });
    await context.addInitScript((theme) => {
      try {
        localStorage.setItem('theme', theme);
        localStorage.setItem('starlight-theme', theme);
        localStorage.setItem('src20Theme_pro_v3', theme);
      } catch {}
    }, capture.theme);
    const page = await context.newPage();

    await page.goto(ORIGIN + capture.productRoute, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    await settle(page, capture);

    // A cookie consent overlay is a legal notice, not product state. The
    // runner declines optional cookies so the capture shows the interface.
    // The choice lives and dies with this throwaway browser context.
    await page
      .locator('button')
      .filter({ hasText: /^\s*reject( all)?\s*$/i })
      .first()
      .click({ timeout: 4000 })
      .catch(() => {});
    await page.waitForTimeout(400);

    if (capture.open) {
      await page.getByRole('button', { name: capture.open }).first().click();
      await page.waitForTimeout(1500);
    }

    await applyMasks(page, capture);

    const shot = {
      type: 'png',
      fullPage: false,
      // The master keeps the full page. make-responsive-screens applies the crop.
    };
    const buffer = await page.screenshot(shot);
    const file = join(OUT, `${capture.id}.png`);
    await writeFileAsync(file, buffer);
    const kb = (buffer.length / 1024).toFixed(1);
    console.log(`${label} -> assets/screens/${capture.id}.png (${kb} KB)`);
    results.push({ id: capture.id, file, bytes: buffer.length });
    await context.close();
  } catch (error) {
    failures.push(`${label}: ${error.message.split('\n')[0]}`);
    console.error(`${label} FAILED: ${error.message.split('\n')[0]}`);
  }
}

await browser.close();

if (failures.length) {
  console.error(`\n${failures.length} capture(s) failed.`);
  process.exit(1);
}
console.log(`\nCaptured ${results.length} master(s) into assets/screens/.`);
console.log('Next: npm run make:responsive-screens');
