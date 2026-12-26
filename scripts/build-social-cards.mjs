#!/usr/bin/env node
// Generates deterministic 1200x630 per-page social share cards (EN and zh-CN)
// for every HTML page built into dist/ and injects complete Open Graph and X
// (Twitter) summary_large_image metadata into each page head.
//
// Usage:
//   node scripts/build-social-cards.mjs
//   node scripts/build-social-cards.mjs --write-public
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawCard } from './social-card.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');

const SITE_URL = (process.env.SITE_URL ?? process.env.DOCS_SITE ?? 'https://docs.stampdex.fun').replace(/\/+$/, '');
const RAW_BASE = (process.env.BASE_PATH ?? '/docs-stampdex').replace(/\/+$/, '');
const BASE_PATH = RAW_BASE && !RAW_BASE.startsWith('/') ? `/${RAW_BASE}` : RAW_BASE;
const SITE_ORIGIN_PREFIX = `${SITE_URL}${BASE_PATH}`;

const SITE_NAME = 'StampDEX Docs - Bitcoin Universe';
const HOME_TITLE = 'Trade Bitcoin Stamps and SRC-20';
const HOME_TITLE_ZH = '交易 Bitcoin Stamps 与 SRC-20';
const DEFAULT_DESCRIPTION =
  'Guides for StampDEX, the Bitcoin Stamps and SRC-20 marketplace: how orders work, where funds are held at each step, fees, and the public read API.';
const DEFAULT_DESCRIPTION_ZH =
  'StampDEX 是 Bitcoin Stamps 与 SRC-20 交易市场。本文档说明订单流程、每一步资金的保管位置、手续费与公共只读 API。';
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_PNG_BYTES = 195 * 1024;

function escXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeHtml(str) {
  return String(str ?? '')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\u2014/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();
}

function walkHtml(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (name === 'pagefind' || name === 'social-cards' || name === '_astro') continue;
      walkHtml(full, out);
    } else if (name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
}

function routeFromHtmlFile(file) {
  const rel = path.relative(DIST_DIR, file).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'/index.html'.length)}/`;
  return `/${rel}`;
}

function slugFromRoute(route) {
  if (route === '/' || route === '') return 'home';
  const cleaned = route
    .replace(/^\/+|\/+$/g, '')
    .replace(/\.html$/i, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  return (cleaned || 'page').slice(0, 64);
}

function extractMeta(html, route) {
  const isZh = route.startsWith('/zh-cn') || /<html[^>]+lang=["']zh/i.test(html);
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const rawTitle = titleMatch ? decodeHtml(titleMatch[1]) : 'StampDEX';
  const pageTitle =
    rawTitle
      .replace(/\s*\|\s*StampDEX(?:\s+docs)?\s*$/i, '')
      .trim() || 'StampDEX';

  const descMatch =
    html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ??
    html.match(/<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
  const description = (descMatch ? decodeHtml(descMatch[1]) : '') || (isZh ? DEFAULT_DESCRIPTION_ZH : DEFAULT_DESCRIPTION);

  const linkMatch = html.match(/<link\s+[^>]*rel=["']canon[a-z]+["'][^>]*href=["']([^"']+)["']/i);
  const pageUrl = linkMatch ? linkMatch[1] : `${SITE_ORIGIN_PREFIX}${route === '/404.html' ? '/' : route}`;

  return { isZh, rawTitle, pageTitle, description, pageUrl };
}

function injectSocialMeta(html, meta) {
  const stripped = html
    .replace(/<meta\s+[^>]*(?:property=["']og:[^"']*["']|name=["']twitter:[^"']*["'])[^>]*>\s*/gi, '');

  const block = [
    `<meta property="og:site_name" content="${escXml(SITE_NAME)}">`,
    `<meta property="og:type" content="${meta.isHome ? 'website' : 'article'}">`,
    `<meta property="og:url" content="${escXml(meta.pageUrl)}">`,
    `<meta property="og:title" content="${escXml(meta.ogTitle)}">`,
    `<meta property="og:description" content="${escXml(meta.description)}">`,
    `<meta property="og:image" content="${escXml(meta.imageUrl)}">`,
    `<meta property="og:image:secure_url" content="${escXml(meta.imageUrl)}">`,
    '<meta property="og:image:type" content="image/png">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${escXml(meta.imageAlt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:site" content="@bitcoinunified">',
    `<meta name="twitter:title" content="${escXml(meta.ogTitle)}">`,
    `<meta name="twitter:description" content="${escXml(meta.description)}">`,
    `<meta name="twitter:image" content="${escXml(meta.imageUrl)}">`,
    `<meta name="twitter:image:alt" content="${escXml(meta.imageAlt)}">`,
  ].join('\n');

  if (!/<\/head>/i.test(stripped)) {
    throw new Error(`Missing </head> closing tag in ${meta.file}`);
  }
  return stripped.replace(/<\/head>/i, `${block}\n</head>`);
}

function verifyPngBuffer(buf, label) {
  if (buf.length < 24 || !buf.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error(`Invalid PNG signature for ${label}`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  if (width !== 1200 || height !== 630) {
    throw new Error(`Expected 1200x630 PNG for ${label}, got ${width}x${height}`);
  }
  if (buf.length > MAX_PNG_BYTES) {
    throw new Error(`PNG ${label} is ${(buf.length / 1024).toFixed(1)} KB, exceeding 195 KB limit`);
  }
}

async function render(card) {
  const buf = await drawCard({ ...card, address: SITE_URL.replace(/^https?:\/\//, '') });
  verifyPngBuffer(buf, card.route);
  return buf;
}

if (process.argv.includes('--write-public')) {
  const buf = await render({ route: '/', title: HOME_TITLE });
  mkdirSync(PUBLIC_DIR, { recursive: true });
  const out = path.join(PUBLIC_DIR, 'og.png');
  writeFileSync(out, buf);
  console.log(`Wrote ${out} (1200x630, ${(buf.length / 1024).toFixed(1)} KB)`);
  process.exit(0);
}

const outCardsDir = path.join(DIST_DIR, 'social-cards');
mkdirSync(outCardsDir, { recursive: true });

const htmlFiles = walkHtml(DIST_DIR);
const renderedCache = new Map();
let processed = 0;
let skippedRedirects = 0;
let homeBuffer = null;

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  if (/<meta\s+http-equiv=["']refresh["']/i.test(html)) {
    skippedRedirects += 1;
    continue;
  }

  const route = routeFromHtmlFile(file);
  const { isZh, rawTitle, pageTitle, description, pageUrl } = extractMeta(html, route);
  const is404 = route === '/404.html';
  const isHome = is404 || route === '/' || route === '/zh-cn/';
  const card = {
    route: is404 ? '/' : route,
    title: isHome ? (isZh ? HOME_TITLE_ZH : HOME_TITLE) : pageTitle,
  };
  const slug = slugFromRoute(is404 ? '/' : route);
  let buf = renderedCache.get(slug);
  if (!buf) {
    buf = await render(card);
    renderedCache.set(slug, buf);
  }
  // Named after its content, so a changed card is never hidden by a cached one.
  const filename = `${slug}.${createHash('sha256').update(buf).digest('hex').slice(0, 12)}.png`;
  writeFileSync(path.join(outCardsDir, filename), buf);
  if (route === '/') homeBuffer = buf;

  const imageUrl = `${SITE_ORIGIN_PREFIX}/social-cards/${filename}`;
  const ogTitle = route === '/' ? SITE_NAME : rawTitle;
  const imageAlt = `${card.title} - ${SITE_NAME}`;

  const updated = injectSocialMeta(html, {
    file,
    isHome: route === '/' || route === '/zh-cn/',
    pageUrl,
    ogTitle,
    description,
    imageUrl,
    imageAlt,
  });

  const ogImages = updated.match(/property="og:image"/g) ?? [];
  if (ogImages.length !== 1) {
    throw new Error(`Expected 1 og:image in ${file}, found ${ogImages.length}`);
  }
  if (!updated.includes('name="twitter:card" content="summary_large_image"')) {
    throw new Error(`Missing twitter:card summary_large_image in ${file}`);
  }
  writeFileSync(file, updated, 'utf8');
  processed += 1;
}

if (homeBuffer) {
  writeFileSync(path.join(DIST_DIR, 'og.png'), homeBuffer);
}

console.log(
  `docs-stampdex social cards: generated ${renderedCache.size} PNGs for ${processed} pages (skipped ${skippedRedirects} redirects).`,
);
