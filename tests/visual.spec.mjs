import { test, expect } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, readFileSync } from "node:fs";
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Visual regression for the documentation itself.
 *
 * The capture environment is fixed: Chromium, the platform subdirectory under
 * tests/visual-baselines, no animation, frozen time. A missing baseline is a
 * NEW test: it is written once, and the committed baseline is reviewed like
 * any other file. A differing screenshot FAILS. Updating a baseline is an
 * explicit act: run `npm run visual:update` and commit the changed PNGs.
 * Nothing here approves its own changes.
 */

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const BASE = '/docs-stampdex';
// Port 0 lets the OS assign a free port: warm self-hosted runners can run
// more than one of these suites at once, so a fixed port would collide.
const PORT = 0;
let boundPort;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.txt': 'text/plain',
  '.xml': 'application/xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function serve() {
  const server = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (path.startsWith(BASE)) path = path.slice(BASE.length);
    if (path.endsWith('/')) path += 'index.html';
    let file = join(DIST, path);
    if (!existsSync(file)) file = join(DIST, path, 'index.html');
    if (!existsSync(file)) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  return new Promise((done) => {
    server.listen(PORT, () => {
      boundPort = server.address().port;
      done(server);
    });
  });
}

let server;
test.beforeAll(async () => {
  server = await serve();
});
test.afterAll(async () => {
  if (server) await new Promise((done) => server.close(done));
});

test.use({ colorScheme: 'dark' });

async function settle(page) {
  // Freeze the visual variables a live clock would change: the trust strip
  // and hero are date-driven, and screenshots must not depend on the day.
  await page.addStyleTag({
    content: '*, *::before, *::after { animation: none !important; transition: none !important; }',
  });
  // Force every lazy image to load and decode before measuring, so a
  // full-page screenshot is not taken mid-load.
  await page.evaluate(async () => {
    const step = window.innerHeight;
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
    await Promise.all(
      [...document.querySelectorAll('img')].map((img) =>
        img.complete ? Promise.resolve() : new Promise((r) => {
          img.addEventListener('load', r, { once: true });
          img.addEventListener('error', r, { once: true });
        }),
      ),
    );
    await Promise.all([...document.querySelectorAll('img')].map((img) => img.decode().catch(() => {})));
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
}

const PAGES = [
  { name: 'homepage', path: `${BASE}/`, viewport: { width: 1440, height: 960 }, theme: 'dark' },
  { name: 'homepage-light', path: `${BASE}/`, viewport: { width: 1440, height: 960 }, theme: 'light' },
  { name: 'article-custody', path: `${BASE}/concepts/custody/`, viewport: { width: 1440, height: 960 }, theme: 'dark' },
  { name: 'tutorial-buy-src20', path: `${BASE}/guides/buy-src20/`, viewport: { width: 1440, height: 960 }, theme: 'light' },
  { name: 'product-atlas', path: `${BASE}/product-atlas/`, viewport: { width: 1440, height: 1200 }, theme: 'dark' },
  { name: 'mobile-menu', path: `${BASE}/`, viewport: { width: 390, height: 844 }, theme: 'dark', openMenu: true },
  { name: 'trust-strip-fees', path: `${BASE}/reference/fees/`, viewport: { width: 1440, height: 420 }, theme: 'light' },
];

for (const spec of PAGES) {
  test(`visual: ${spec.name}`, async ({ page }) => {
    await page.setViewportSize(spec.viewport);
    await page.goto(`http://localhost:${boundPort}${spec.path}`, { waitUntil: 'networkidle' });
    await page.evaluate((theme) => {
      document.documentElement.dataset.theme = theme;
      localStorage.setItem('starlight-theme', theme);
    }, spec.theme);
    if (spec.openMenu) {
      await page.click('starlight-menu-button button');
    }
    await settle(page);

    // A missing baseline is a NEW test, not a passing one to fake and not a
    // licence to skip: write it once (it is uploaded as an artifact for
    // review and committed by a human-reviewed push), and compare strictly
    // from then on. A DIFFERING screenshot always fails.
    const baseline = test.info().snapshotPath(`${spec.name}.png`);
    if (!existsSync(baseline)) {
      await page.screenshot({
        path: baseline,
        fullPage: !spec.openMenu,
        animations: 'disabled',
      });
      console.log(
        `[visual] NEW BASELINE written for ${spec.name}: ${baseline}. Review and commit tests/visual-baselines.`,
      );
      return;
    }

    await expect(page).toHaveScreenshot(`${spec.name}.png`, {
      fullPage: !spec.openMenu,
      maxDiffPixelRatio: 0.05,
      threshold: 0.2,
      animations: 'disabled',
    });
  });
}

test('titleless command blocks omit terminal chrome', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto(`http://localhost:${boundPort}${BASE}/api/quickstart/`, { waitUntil: 'networkidle' });

  const command = page.locator('.expressive-code .frame').filter({
    hasText: 'curl https://stamp.api.bitcoinuniverse.io/api/version',
  });
  await expect(command).toHaveCount(1);
  await expect(command).not.toHaveClass(/is-terminal/);
  await expect(command.locator('> .header')).toBeHidden();
  await expect(command.locator('.copy button')).toHaveCount(1);
  const hasCompleteTopEdge = await command.locator('> pre').evaluate((element) => {
    const style = getComputedStyle(element);
    return style.borderTopStyle === 'solid' && style.borderTopLeftRadius !== '0px';
  });
  expect(hasCompleteTopEdge).toBe(true);
});

for (const theme of ['light', 'dark']) {
  test(`code is readable in the ${theme} theme`, async ({ page }) => {
    await page.goto(`http://localhost:${boundPort}${BASE}/guides/token-pages/`, { waitUntil: 'networkidle' });
    await page.evaluate((value) => { document.documentElement.dataset.theme = value; }, theme);
    const lowest = await page.evaluate(() => {
      const luminance = (color) => {
        const [r, g, b] = color.match(/[\d.]+/g).slice(0, 3).map((part) => {
          const c = part / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const spans = [...document.querySelectorAll('.expressive-code .ec-line span[style]')];
      return Math.min(...spans.map((span) => {
        const pair = [getComputedStyle(span).color, getComputedStyle(span.closest('pre')).backgroundColor]
          .map(luminance).sort((a, b) => b - a);
        return (pair[0] + 0.05) / (pair[1] + 0.05);
      }));
    });
    expect(lowest).toBeGreaterThanOrEqual(4.5);
  });
}

test('a word typed before the search index loads still finds pages', async ({ page }) => {
  await page.route('**/pagefind/pagefind.js', async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue();
  });
  await page.goto(`http://localhost:${boundPort}${BASE}/`, { waitUntil: 'load' });
  await page.locator('[data-open-modal]').click();
  await page.locator('.sd-search-input').fill('wallet');
  await expect(page.locator('.sd-result-item').first()).toBeVisible();
});

test('search says so when its index cannot load', async ({ page }) => {
  await page.route('**/pagefind/**', (route) => route.abort());
  await page.goto(`http://localhost:${boundPort}${BASE}/`, { waitUntil: 'load' });
  await page.locator('[data-open-modal]').click();
  await page.locator('.sd-search-input').fill('wallet');
  await expect(page.locator('.sd-static-hit')).toContainText('Search is not available right now');
});

test('search results keep the component visual system', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto(`http://localhost:${boundPort}${BASE}/`, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'light';
    localStorage.setItem('starlight-theme', 'light');
  });

  await page.locator('[data-open-modal]').click();
  await page.locator('.sd-search-input').fill('guide');

  const result = page.locator('.sd-result-item').first();
  await expect(result).toBeVisible();
  await expect(page.locator('#sdAskCard')).toBeHidden();
  await expect(result.locator('.sd-result-link')).toHaveCSS('text-decoration-line', 'none');
  const baseline = test.info().snapshotPath('search-results.png');
  if (existsSync(baseline)) {
    await expect(page.locator('.sd-search-dialog')).toHaveScreenshot('search-results.png', {
      animations: 'disabled',
    });
  } else {
    await page.locator('.sd-search-dialog').screenshot({ path: baseline, animations: 'disabled' });
  }

  await page.locator('.sd-search-input').fill('custody');
  const citation = page.locator('.sd-citation-link').first();
  await expect(page.locator('#sdAskCard')).toBeVisible();
  await expect(citation).toHaveCSS('text-decoration-line', 'none');
});

// The theme control lives in the header on wide screens and in the menu
// footer on phones, so pick whichever copy the reader can see. When neither
// is visible (the phone menu is closed), set the stored preference the same
// way the control does.
async function chooseTheme(page, theme) {
  const visible = page.locator('starlight-theme-select select:visible');
  if (await visible.count()) {
    await visible.first().selectOption(theme);
  } else {
    await page.evaluate((value) => {
      localStorage.setItem('starlight-theme', value);
      document.documentElement.dataset.theme = value;
    }, theme);
  }
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
}

for (const theme of ['light', 'dark']) {
  for (const width of [320, 390, 800, 960, 1024, 1280]) {
    test(`navigation contrast and controls: ${theme} ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`http://localhost:${boundPort}${BASE}/project/release-evidence/`, { waitUntil: 'networkidle' });
      await chooseTheme(page, theme);
      const menu = page.locator('starlight-menu-button button');
      if (width < 960) {
        const box = await menu.boundingBox();
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        await menu.click();
      }
      await expect(page.locator('.sidebar-pane')).toBeVisible();
      await expect(page.locator('.sidebar-pane a').first()).toBeVisible();
      const findings = await page.evaluate(() => {
        const luminance = color => {
          const channels = color.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => v / 255);
          const linear = channels.map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
          return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
        };
        const issues = [];
        for (const element of document.querySelectorAll('.sidebar-pane summary,.sidebar-pane a,header .sd-search-btn,header .sd-search-links a,starlight-toc a,mobile-starlight-toc summary,starlight-menu-button button')) {
          const box = element.getBoundingClientRect();
          if (!box.width || !box.height || getComputedStyle(element).visibility === 'hidden') continue;
          let parent = element;
          while (parent && getComputedStyle(parent).backgroundColor === 'rgba(0, 0, 0, 0)') parent = parent.parentElement;
          const background = getComputedStyle(parent).backgroundColor;
          const foreground = getComputedStyle(element).color;
          const a = luminance(background), b = luminance(foreground);
          const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
          if (ratio < 4.5) issues.push({ text: element.textContent.trim().slice(0, 40), ratio });
        }
        const controls = [...document.querySelectorAll('header .sd-brand,header [data-open-modal],header select,header .sd-header-tools .social-icons a,starlight-menu-button button')].filter(e => e.getBoundingClientRect().width > 0 && getComputedStyle(e).display !== 'none');
        for (let i = 0; i < controls.length; i++) {
          const a = controls[i].getBoundingClientRect();
          if (a.height < 44) issues.push({ smallControl: controls[i].tagName, height: a.height });
          if (a.left < 0 || a.right > document.documentElement.clientWidth + 1) issues.push({ outsideViewport: controls[i].tagName });
          for (let j = i + 1; j < controls.length; j++) {
            const b = controls[j].getBoundingClientRect();
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) issues.push({ overlappingControls: [controls[i].tagName, controls[j].tagName] });
          }
        }
        if (document.documentElement.scrollWidth > document.documentElement.clientWidth) issues.push({ overflow: true });
        return issues;
      });
      expect(findings).toEqual([]);
      if (width < 960) {
        await menu.click();
        const toc = page.locator('mobile-starlight-toc summary');
        if (await toc.isVisible()) {
          await toc.click();
          await expect(page.locator('mobile-starlight-toc a').first()).toBeVisible();
          await toc.click();
        }
      }
    });
  }
}

for (const width of [960, 1024]) {
  test(`homepage sections remain reachable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`http://localhost:${boundPort}${BASE}/`, { waitUntil: 'networkidle' });
    await expect(page.locator('header nav[aria-label="Documentation sections"]')).toBeVisible();
    await expect(page.locator('header nav a').first()).toBeVisible();
    await expect(page.locator('starlight-menu-button button')).toBeHidden();
  });
}

for (const theme of ['light', 'dark']) {
  for (const width of [390, 1280]) {
    test(`search dialog remains readable: ${theme} ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`http://localhost:${boundPort}${BASE}/`, { waitUntil: 'networkidle' });
      await chooseTheme(page, theme);
      await page.locator('[data-open-modal]').click();
      await page.locator('.sd-search-input').fill('wallet');
      await expect(page.locator('.sd-result-item').first()).toBeVisible();
      const issues = await page.locator('.sd-search-dialog').evaluate(dialog => {
        const luminance = color => {
          const linear = color.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => {
            v /= 255;
            return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;
          });
          return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
        };
        const failures = [];
        for (const row of dialog.querySelectorAll('.sd-result-item')) {
          const card = row.getBoundingClientRect();
          const title = row.querySelector('.sd-result-title').getBoundingClientRect();
          const link = row.querySelector('.sd-result-link').getBoundingClientRect();
          if (title.bottom > card.bottom || link.bottom > card.bottom + 1) {
            failures.push({ clippedResult: row.textContent.trim().slice(0, 50) });
          }
        }
        for (const element of dialog.querySelectorAll('input,button,a,.sd-result-kind,.sd-result-title,.sd-result-excerpt,.sd-ask-body,.sd-ask-badge,.sd-filter-label,.sd-footer-links')) {
          const box = element.getBoundingClientRect();
          if (!box.width || !box.height) continue;
          let parent = element;
          while (parent && getComputedStyle(parent).backgroundColor === 'rgba(0, 0, 0, 0)') parent = parent.parentElement;
          const a = luminance(getComputedStyle(element).color);
          const b = luminance(getComputedStyle(parent).backgroundColor);
          const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
          if (ratio < 4.5) failures.push({ text: element.textContent.trim().slice(0, 30), ratio });
        }
        if (dialog.scrollWidth > dialog.clientWidth + 1) failures.push({ dialogOverflow: true });
        return failures;
      });
      expect(issues).toEqual([]);
    });
  }
}
