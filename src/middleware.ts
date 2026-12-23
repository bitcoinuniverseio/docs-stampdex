import { defineMiddleware } from 'astro:middleware';
import phrases from './data/zh-phrases.json';

/**
 * Puts the interface of the Chinese pages in Chinese.
 *
 * The menus, explorers and tables are shared by both languages and hold short
 * English phrases. On a Chinese page this swaps each phrase that has an entry
 * in data/zh-phrases.json, as whole pieces of text only. Page prose is
 * translated in the pages themselves. Code, scripts and styles are left alone.
 */
const known = phrases as Record<string, string>;
const decode = (text: string) =>
  text.replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const encode = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** "SRC-20 purchase: Filled" and "Example: 548 sats" are two phrases joined. */
function pair(key: string): string | undefined {
  const [first, second, more] = key.split(': ');
  if (more !== undefined || !second || !Object.hasOwn(known, first)) return undefined;
  if (!Object.hasOwn(known, second) && !/^[\d,.]+ sats?$/.test(second)) return undefined;
  return `${known[first]}：${known[second] ?? second}`;
}

function chinese(text: string): string {
  const key = decode(text).replace(/\s+/g, ' ').trim();
  if (!key) return text;
  const anchor = key.match(/^Section titled “(.+)”$/);
  const release = key.match(/^Documentation describes StampDEX release (\S+)\. Open release evidence\.$/);
  const value = anchor
    ? `“${known[anchor[1]] ?? anchor[1]}”小节`
    : release
      ? `文档对应 StampDEX 版本 ${release[1]}。打开发布证据。`
      : Object.hasOwn(known, key)
        ? known[key]
        : pair(key);
  if (value === undefined) return text;
  return `${text.match(/^\s*/)![0]}${encode(value)}${text.match(/\s*$/)![0]}`;
}

export const toChinese = (html: string): string =>
  html
    .split(/(<(?:script|style|pre|code|textarea)\b[\s\S]*?<\/(?:script|style|pre|code|textarea)>)/)
    .map((part, index) =>
      index % 2
        ? part
        : part
            .replace(/>([^<>]+)(?=<)/g, (_, text) => `>${chinese(text)}`)
            .replace(/\b(aria-label|title|placeholder|alt|data-alt)="([^"]+)"/g, (_, name, text) => `${name}="${chinese(text)}"`),
    )
    .join('');

export const onRequest = defineMiddleware(async ({ url }, next) => {
  const response = await next();
  if (!url.pathname.includes('/zh-cn/') || !response.headers.get('content-type')?.includes('text/html')) return response;
  return new Response(toChinese(await response.text()), response);
});
