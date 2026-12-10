// Makes dist/index.en.html: the same page with the English title, description and link preview.
// Usage: node build-en-page.mjs dist/index.html dist/index.en.html
import { readFileSync, writeFileSync } from 'node:fs';
import { meta } from './site/meta.js';

const [from, to] = process.argv.slice(2);
const { ru, en } = meta;
let html = readFileSync(from, 'utf8');

const swap = (before, after) => {
  const count = html.split(before).length - 1;
  if (count < 1) throw new Error(`index.html no longer has: ${before}`);
  html = html.replaceAll(before, after);
};

swap(`<html lang="${ru.lang}">`, `<html lang="${en.lang}">`);
swap(`<title>${ru.title}</title>`, `<title>${en.title}</title>`);
swap(`content="${ru.title}"`, `content="${en.title}"`);
swap(`content="${ru.description}"`, `content="${en.description}"`);
swap(`content="${ru.previewDescription}"`, `content="${en.previewDescription}"`);
swap(`content="${ru.imageAlt}"`, `content="${en.imageAlt}"`);
swap(`<link rel="canonical" href="${ru.url}">`, `<link rel="canonical" href="${en.url}">`);
swap(`<meta property="og:url" content="${ru.url}">`, `<meta property="og:url" content="${en.url}">`);
swap(`<meta property="og:locale" content="${ru.locale}">`, `<meta property="og:locale" content="${en.locale}">`);
swap(`<meta property="og:locale:alternate" content="${en.locale}">`, `<meta property="og:locale:alternate" content="${ru.locale}">`);

writeFileSync(to, html);
