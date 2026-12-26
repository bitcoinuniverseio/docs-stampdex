// A Chinese page must be Chinese, and must say what the English page says.
//
//   node scripts/check-chinese-prose.mjs [page ...]
//
// For each page without the "not fully translated" note it compares numbers,
// code, links, components and headings with the English page, and finds
// paragraphs that were left in English.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const DOCS = resolve('src/content/docs');
const ZH = join(DOCS, 'zh-cn');
const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : /\.mdx?$/.test(name) ? [path] : [];
});
const wanted = process.argv.slice(2);
const pages = walk(ZH).map((path) => relative(ZH, path)).filter((path) => !wanted.length || wanted.includes(path));

const body = (text) => text.replace(/\r/g, '').replace(/^---\n[\s\S]*?\n---\n/, '');
const count = (items) => items.reduce((map, item) => map.set(item, (map.get(item) ?? 0) + 1), new Map());
const fences = (text) => text.match(/^```[\s\S]*?^```/gm) ?? [];
const plain = (text) => text.replace(/^```[\s\S]*?^```/gm, '');
const facts = {
  'code block': (text) => fences(text),
  'inline code': (text) => plain(text).match(/`[^`\n]+`/g) ?? [],
  link: (text) => (plain(text).match(/\]\([^)\s]+\)/g) ?? []).map((link) => link.replace('/docs-stampdex/zh-cn/', '/docs-stampdex/').replace(/#[^)]*/, '')),
  component: (text) => (plain(text).match(/<[A-Z][A-Za-z]+/g) ?? []),
  import: (text) => (text.match(/^import .*$/gm) ?? []).map((line) => line.replace(/(\.\.\/)+/, '')),
  number: (text) => plain(text).replace(/\]\([^)]*\)|^import .*$/gm, '').match(/\d[\d,.]*\d|\d/g) ?? [],
  'heading level': (text) => plain(text).match(/^#{2,6} /gm) ?? [],
};

// Same fact, written the Chinese way, and tables that hold only names or raw values.
const accepted = [
  'guides/browse-the-market.mdx: number "200"',
  'guides/browse-the-market.mdx: number "2"',
  'reference/wallets.mdx: number "4"',
  'reference/wallets.mdx: still English: | ',
  'reference/capability-matrix.mdx: still English: | ',
];

let checked = 0;
const problems = [];
for (const page of pages) {
  const zhText = readFileSync(join(ZH, page), 'utf8');
  if (/尚未完整翻译/.test(zhText)) continue;
  if (!existsSync(join(DOCS, page))) continue;
  checked += 1;
  const english = body(readFileSync(join(DOCS, page), 'utf8'));
  const chinese = body(zhText);
  for (const [name, find] of Object.entries(facts)) {
    const a = count(find(english));
    const b = count(find(chinese));
    for (const key of new Set([...a.keys(), ...b.keys()])) {
      const [have, want] = [b.get(key) ?? 0, a.get(key) ?? 0];
      if (have !== want) problems.push(`${page}: ${name} ${JSON.stringify(key.slice(0, 80))} appears ${have} times, ${want} in English`);
    }
  }
  const prose = plain(chinese).replace(/^import .*$/gm, '').replace(/`[^`]*`|\]\([^)]*\)|<[^>]+>/g, ' ');
  for (const paragraph of prose.split(/\n\s*\n/)) {
    const words = paragraph.match(/[A-Za-z]{2,}/g)?.length ?? 0;
    const characters = paragraph.match(/[\u4e00-\u9fff]/g)?.length ?? 0;
    if (words > 8 && words * 2 > characters) problems.push(`${page}: still English: ${paragraph.trim().slice(0, 90)}`);
  }
}
const open = problems.filter((problem) => !accepted.some((start) => problem.startsWith(start)));
if (open.length) {
  console.error(open.join('\n'));
  process.exit(1);
}
console.log(`Checked ${checked} Chinese pages against the English ones.`);
