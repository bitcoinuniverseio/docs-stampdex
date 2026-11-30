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
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');

const SITE_URL = (process.env.SITE_URL ?? 'https://bitcoinuniverseio.github.io').replace(/\/+$/, '');
const RAW_BASE = (process.env.BASE_PATH ?? '/docs-stampdex').replace(/\/+$/, '');
const BASE_PATH = RAW_BASE && !RAW_BASE.startsWith('/') ? `/${RAW_BASE}` : RAW_BASE;
const SITE_ORIGIN_PREFIX = `${SITE_URL}${BASE_PATH}`;

const RENDERER_VERSION = 'bu-docs-stampdex-v1';
const SITE_NAME = 'StampDEX Docs - Bitcoin Universe';
const DEFAULT_DESCRIPTION =
  'Documentation for StampDEX, the non-custodial Bitcoin Stamps and SRC-20 marketplace: order lifecycle, PSBT settlement, custody, fees, and public read API.';
const DEFAULT_DESCRIPTION_ZH =
  'StampDEX 非托管 Bitcoin Stamps 与 SRC-20 交易市场官方文档：订单生命周期、PSBT 结算、托管与手续费、公共只读 API。';
const SANS =
  'Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Liberation Sans, DejaVu Sans, Noto Sans, PingFang SC, Noto Sans CJK SC, sans-serif';
const MONO =
  'JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, Liberation Mono, DejaVu Sans Mono, PingFang SC, Noto Sans CJK SC, monospace';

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

function charUnits(ch) {
  const code = ch.codePointAt(0) ?? 0;
  if (
    (code >= 0x2e80 && code <= 0x9fff) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xff00 && code <= 0xffef)
  ) {
    return 1.85;
  }
  if ('WM@#%&'.includes(ch)) return 1.25;
  if ('ilIjtfr1.,:;!| '.includes(ch)) return 0.55;
  if (ch >= 'A' && ch <= 'Z') return 1.1;
  return 0.92;
}

function measureUnits(str) {
  let w = 0;
  for (const ch of str) w += charUnits(ch);
  return w;
}

function wrapLines(text, maxUnits, maxLines) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const hasCjk = /[\u3000-\u9fff]/.test(clean);
  const tokens = hasCjk
    ? (clean.match(/[A-Za-z0-9._:/-]+|\s+|./gu) ?? Array.from(clean))
    : clean.split(' ');

  const lines = [];
  let cur = '';
  let truncated = false;

  for (const rawTok of tokens) {
    if (hasCjk && /^\s+$/.test(rawTok)) {
      if (cur && !cur.endsWith(' ')) cur += ' ';
      continue;
    }
    const sep = !cur ? '' : hasCjk ? '' : ' ';
    const candidate = `${cur}${sep}${rawTok}`.replace(/\s+/g, ' ').trim();
    if (measureUnits(candidate) <= maxUnits || !cur) {
      cur = candidate;
    } else {
      if (lines.length === maxLines - 1) {
        truncated = true;
        break;
      }
      lines.push(cur.trim());
      cur = rawTok.trim();
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur.trim());
  if (truncated && lines.length > 0) {
    let last = lines[lines.length - 1];
    while (last.length > 3 && measureUnits(`${last}...`) > maxUnits) {
      last = last.slice(0, -1).trimEnd();
    }
    lines[lines.length - 1] = `${last}...`;
  }
  return lines.slice(0, maxLines);
}

function renderUniverseMark(x, y, size, cellFill, litFill) {
  const gap = Math.round(size * 0.14);
  const cell = (size - gap * 2) / 3;
  const r = Math.max(1.5, cell * 0.22);
  let out = `<g transform="translate(${x} ${y})">`;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const lit = row === 1 && col === 1;
      const cx = (col * (cell + gap)).toFixed(1);
      const cy = (row * (cell + gap)).toFixed(1);
      out += `<rect x="${cx}" y="${cy}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="${r.toFixed(1)}" fill="${lit ? litFill : cellFill}"/>`;
    }
  }
  out += '</g>';
  return out;
}

function renderStampPerforations(x, y, h, bg, border) {
  let out = '';
  for (let cy = y + 26; cy <= y + h - 26; cy += 28) {
    out += `<circle cx="${x}" cy="${cy}" r="6.5" fill="${bg}" stroke="${border}" stroke-width="1"/>`;
    out += `<rect x="${x}" y="${cy - 7.5}" width="8" height="15" fill="${bg}"/>`;
  }
  return out;
}

function classifyRoute(route, title, description, isZh) {
  const cleanRoute = route === '' ? '/' : route;
  const normalized = cleanRoute.replace(/^\/zh-cn(?=\/|$)/, '') || '/';
  const host = SITE_URL.replace(/^https?:\/\//, '') + BASE_PATH;

  if (isZh) {
    const isApi = normalized.startsWith('/api');
    return {
      isZh: true,
      brandSub: 'BITCOIN UNIVERSE DOCS · 中文',
      eyebrow: normalized === '/' ? '官方文档' : isApi ? '公共只读 API' : '交易与托管',
      headline: normalized === '/' ? 'StampDEX 非托管交易市场文档' : title,
      description: description || DEFAULT_DESCRIPTION_ZH,
      accent: isApi ? '#38BDF8' : '#F59E0B',
      accentSoft: isApi ? '#0D2233' : '#261C0B',
      accentBorder: isApi ? '#1E4E73' : '#5E4315',
      panelHeader: isApi ? '接口规范' : '结算与托管',
      rows: isApi
        ? [
            { label: '接口类型', value: '公共只读 OpenAPI 接口' },
            { label: '覆盖范围', value: 'Stamps、SRC-20 与挂单' },
            { label: '认证方式', value: '无需账号，开放查询' },
            { label: '文档版本', value: '简体中文官方参考', highlight: true },
          ]
        : [
            { label: '市场', value: 'Bitcoin Stamps 与 SRC-20' },
            { label: '托管方式', value: '全程非托管 PSBT 签名' },
            { label: '结算', value: '比特币主网原子结算' },
            { label: '文档版本', value: '简体中文官方文档', highlight: true },
          ],
      footerHost: host,
      footerPath: cleanRoute,
    };
  }

  if (normalized === '/') {
    return {
      isZh: false,
      brandSub: 'BITCOIN UNIVERSE DOCS',
      eyebrow: 'StampDEX Documentation',
      headline: 'Bitcoin Stamps & SRC-20 DEX',
      description: description || DEFAULT_DESCRIPTION,
      accent: '#F59E0B',
      accentSoft: '#261C0B',
      accentBorder: '#5E4315',
      panelHeader: 'Settlement Ledger',
      rows: [
        { label: 'Markets', value: 'Bitcoin Stamps & SRC-20' },
        { label: 'Custody', value: 'Zero exchange custody' },
        { label: 'Execution', value: 'Atomic PSBT settlement' },
        { label: 'Verification', value: 'On-chain Bitcoin finality', highlight: true },
      ],
      footerHost: host,
      footerPath: '/',
    };
  }

  if (normalized.startsWith('/api')) {
    return {
      isZh: false,
      brandSub: 'BITCOIN UNIVERSE DOCS',
      eyebrow: 'Public Read API',
      headline: title,
      description,
      accent: '#38BDF8',
      accentSoft: '#0D2233',
      accentBorder: '#1E4E73',
      panelHeader: 'API Contract',
      rows: [
        { label: 'Access', value: 'Public Read-Only REST' },
        { label: 'Coverage', value: 'Orderbooks, Stamps & SRC-20' },
        { label: 'Schema', value: 'Generated OpenAPI Spec' },
        { label: 'Surface', value: 'StampDEX Developer Docs', highlight: true },
      ],
      footerHost: host,
      footerPath: cleanRoute,
    };
  }

  if (normalized.startsWith('/custody') || normalized.startsWith('/safety') || normalized.startsWith('/fees')) {
    return {
      isZh: false,
      brandSub: 'BITCOIN UNIVERSE DOCS',
      eyebrow: 'Custody & Fees',
      headline: title,
      description,
      accent: '#34D399',
      accentSoft: '#0C241B',
      accentBorder: '#1B5E43',
      panelHeader: 'Custody Model',
      rows: [
        { label: 'Control', value: 'Your keys stay on device' },
        { label: 'Orders', value: 'Signed PSBT commitments' },
        { label: 'Fees', value: 'Itemized before signing' },
        { label: 'Settlement', value: 'Direct Bitcoin L1 finality', highlight: true },
      ],
      footerHost: host,
      footerPath: cleanRoute,
    };
  }

  return {
    isZh: false,
    brandSub: 'BITCOIN UNIVERSE DOCS',
    eyebrow: normalized.startsWith('/trading')
      ? 'Order Lifecycle'
      : normalized.startsWith('/product-atlas')
        ? 'Product Atlas'
        : normalized.startsWith('/agents')
          ? 'Agent Reference'
          : 'StampDEX Guide',
    headline: title,
    description,
    accent: '#F59E0B',
    accentSoft: '#261C0B',
    accentBorder: '#5E4315',
    panelHeader: 'Settlement Ledger',
    rows: [
      { label: 'Markets', value: 'Bitcoin Stamps & SRC-20' },
      { label: 'Custody', value: 'Non-custodial PSBT flow' },
      { label: 'Application', value: 'stampdex.fun' },
      { label: 'Documentation', value: 'Verified Official Guide', highlight: true },
    ],
    footerHost: host,
    footerPath: cleanRoute,
  };
}

function buildCardSvg(spec) {
  const bg = '#090C11';
  const surface = '#111620';
  const surfaceAlt = '#171E2B';
  const border = '#253042';
  const gridColor = '#131924';
  const ink = '#F4F6FA';
  const muted = '#9AA7B8';
  const subtle = '#6F7C8F';
  const cellFill = '#2B3447';
  const { accent, accentSoft, accentBorder } = spec;

  const titleLen = measureUnits(spec.headline);
  const titleSize = titleLen > 36 ? 40 : titleLen > 24 ? 46 : 52;
  const titleMaxUnits = titleLen > 36 ? 25 : titleLen > 24 ? 21.5 : 19;
  const titleLines = wrapLines(spec.headline, titleMaxUnits, 3);
  const titleLineHeight = Math.round(titleSize * 1.2);
  const descLines = wrapLines(spec.description, 44, 3);

  const eyebrowText = spec.isZh ? spec.eyebrow : String(spec.eyebrow || 'STAMPDEX DOCS').toUpperCase();
  const pillW = Math.min(340, Math.max(136, Math.round(measureUnits(eyebrowText) * 9.8 + 44)));

  const panelX = 768;
  const panelY = 128;
  const panelW = 368;
  const panelH = 384;
  const titleStartY = 236;
  const descStartY = titleStartY + titleLines.length * titleLineHeight + 22;

  let gridLines = '';
  for (let gx = 720; gx <= 1200; gx += 48) {
    gridLines += `<line x1="${gx}" y1="0" x2="${gx}" y2="630" stroke="${gridColor}" stroke-width="1"/>`;
  }
  for (let gy = 0; gy <= 630; gy += 48) {
    gridLines += `<line x1="720" y1="${gy}" x2="1200" y2="${gy}" stroke="${gridColor}" stroke-width="1"/>`;
  }

  const rowsSvg = spec.rows
    .slice(0, 4)
    .map((row, idx) => {
      const ry = panelY + 96 + idx * 68;
      const valLines = wrapLines(row.value, 30, 1);
      return `
      <text x="${panelX + 28}" y="${ry}" fill="${subtle}" font-family="${MONO}" font-size="13" font-weight="600" letter-spacing="1.2">${escXml(spec.isZh ? row.label : row.label.toUpperCase())}</text>
      <text x="${panelX + 28}" y="${ry + 25}" fill="${row.highlight ? accent : ink}" font-family="${SANS}" font-size="17.5" font-weight="600">${escXml(valLines[0] ?? row.value)}</text>
      ${idx < spec.rows.length - 1 ? `<line x1="${panelX + 28}" y1="${ry + 43}" x2="${panelX + panelW - 28}" y2="${ry + 43}" stroke="${border}" stroke-width="1"/>` : ''}`;
    })
    .join('');

  const footerPathDisplay =
    spec.footerPath.length > 34 ? `${spec.footerPath.slice(0, 31)}...` : spec.footerPath;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${bg}"/>
  <g opacity="0.7">${gridLines}</g>
  <rect x="0" y="0" width="1200" height="6" fill="${accent}"/>
  <rect x="28" y="28" width="1144" height="574" rx="18" fill="none" stroke="${border}" stroke-width="1.2"/>

  ${renderUniverseMark(64, 62, 38, cellFill, accent)}
  <text x="118" y="80" fill="${ink}" font-family="${SANS}" font-size="21" font-weight="700" letter-spacing="-0.2">StampDEX</text>
  <text x="118" y="102" fill="${muted}" font-family="${MONO}" font-size="13" font-weight="500" letter-spacing="1.2">${escXml(spec.brandSub)}</text>

  <rect x="64" y="142" width="${pillW}" height="34" rx="17" fill="${accentSoft}" stroke="${accentBorder}" stroke-width="1.2"/>
  <circle cx="84" cy="159" r="4.5" fill="${accent}"/>
  <text x="98" y="164" fill="${accent}" font-family="${MONO}" font-size="13" font-weight="700" letter-spacing="1.2">${escXml(eyebrowText)}</text>

  ${titleLines.map((line, i) => `<text x="64" y="${titleStartY + i * titleLineHeight}" fill="${ink}" font-family="${SANS}" font-size="${titleSize}" font-weight="800" letter-spacing="-1.0">${escXml(line)}</text>`).join('\n  ')}
  ${descLines.map((line, i) => `<text x="64" y="${descStartY + i * 31}" fill="${muted}" font-family="${SANS}" font-size="20" font-weight="400">${escXml(line)}</text>`).join('\n  ')}

  <rect x="${panelX}" y="${panelY}" width="${panelW}" height="${panelH}" rx="16" fill="${surface}" stroke="${border}" stroke-width="1.5"/>
  <path d="M ${panelX + 16} ${panelY} H ${panelX + panelW - 16} Q ${panelX + panelW} ${panelY} ${panelX + panelW} ${panelY + 16} V ${panelY + 58} H ${panelX} V ${panelY + 16} Q ${panelX} ${panelY} ${panelX + 16} ${panelY} Z" fill="${surfaceAlt}"/>
  <line x1="${panelX}" y1="${panelY + 58}" x2="${panelX + panelW}" y2="${panelY + 58}" stroke="${border}" stroke-width="1.2"/>
  <circle cx="${panelX + 26}" cy="${panelY + 29}" r="5" fill="${accent}"/>
  <text x="${panelX + 42}" y="${panelY + 34}" fill="${ink}" font-family="${MONO}" font-size="14" font-weight="700" letter-spacing="1.2">${escXml(spec.isZh ? spec.panelHeader : spec.panelHeader.toUpperCase())}</text>
  ${rowsSvg}
  ${renderStampPerforations(panelX + panelW, panelY, panelH, bg, border)}

  <line x1="64" y1="540" x2="1136" y2="540" stroke="${border}" stroke-width="1.2"/>
  <text x="64" y="574" fill="${ink}" font-family="${MONO}" font-size="15.5" font-weight="600">${escXml(spec.footerHost)}</text>
  <text x="1136" y="574" text-anchor="end" fill="${subtle}" font-family="${MONO}" font-size="15" font-weight="500">${escXml(footerPathDisplay)}</text>
</svg>`;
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
      .replace(/\s*\|\s*StampDEX\s*$/i, '')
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

async function renderSpec(spec) {
  const svg = buildCardSvg(spec);
  const buf = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer();
  verifyPngBuffer(buf, spec.footerPath);
  return buf;
}

if (process.argv.includes('--write-public')) {
  const homeSpec = classifyRoute('/', 'StampDEX', DEFAULT_DESCRIPTION, false);
  const buf = await renderSpec(homeSpec);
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
  const spec = classifyRoute(is404 ? '/' : route, is404 ? 'StampDEX' : pageTitle, description, isZh);
  const hash = createHash('sha256')
    .update(RENDERER_VERSION)
    .update(JSON.stringify(spec))
    .digest('hex')
    .slice(0, 12);

  const slug = slugFromRoute(is404 ? '/' : route);
  const filename = `${slug}.${hash}.png`;
  const diskPath = path.join(outCardsDir, filename);

  let buf = renderedCache.get(filename);
  if (!buf) {
    buf = await renderSpec(spec);
    writeFileSync(diskPath, buf);
    renderedCache.set(filename, buf);
  }
  if (route === '/') homeBuffer = buf;

  const imageUrl = `${SITE_ORIGIN_PREFIX}/social-cards/${filename}`;
  const ogTitle = route === '/' ? SITE_NAME : rawTitle;
  const imageAlt = `${spec.headline} - ${SITE_NAME}`;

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
