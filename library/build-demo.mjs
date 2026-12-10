/**
 * Copies the standalone module into the demo so browsers can run it over file://.
 *
 * @file
 */
import { readFileSync, writeFileSync } from 'node:fs';

const demoFile = new URL('./index.html', import.meta.url);
const libraryFile = new URL('./pixel-snow.js', import.meta.url);
const begin = '// BEGIN EMBEDDED PIXEL SNOW';
const end = '// END EMBEDDED PIXEL SNOW';
const html = readFileSync(demoFile, 'utf8');
const source = readFileSync(libraryFile, 'utf8').trimEnd();
const start = html.indexOf(begin);
const finish = html.indexOf(end);

if (start < 0 || finish < start || /<\/script/i.test(source)) {
    throw new Error('The snow module cannot be embedded in the demo.');
}

const updated = `${html.slice(0, start)}${begin}\n${source}\n${html.slice(finish)}`;
if (process.argv.includes('--check')) {
    if (updated !== html) throw new Error('The embedded demo is out of date. Run npm run build:demo.');
} else if (updated !== html) {
    writeFileSync(demoFile, updated);
}
