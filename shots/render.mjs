import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const [name, query, warmSeconds, seconds, curve] = process.argv.slice(2);
const exe = `${process.env.HOME}/Library/Caches/ms-playwright/chromium-1255/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing`;
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, reducedMotion: 'no-preference' });
await page.clock.install();
await page.goto(`http://localhost:8765/${process.env.PAGE ?? "shot.html"}?${query}`);
await page.waitForFunction(() => window.ready === true);
await page.clock.pauseAt(Date.now() + 1000);
const fps = 60;
const storm = curve ? (t) => eval(curve) : null;
let elapsed = 0;
const advance = async (ms) => {
  const target = Math.round(elapsed + ms) - Math.round(elapsed);
  elapsed += ms;
  await page.clock.runFor(target);
};
for (let i = 0; i < warmSeconds * fps; i++) {
  if (storm) await page.evaluate((s) => window.snow.configure({ storm: s }), storm(0));
  await advance(1000 / fps);
}
mkdirSync('out', { recursive: true });
const ffmpeg = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `out/${name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] });
const total = seconds * fps;
for (let i = 0; i < total; i++) {
  if (storm) await page.evaluate((s) => window.snow.configure({ storm: s }), Math.max(0, Math.min(1, storm(i / total))));
  await advance(1000 / fps);
  const png = await page.screenshot({ type: 'png' });
  if (!ffmpeg.stdin.write(png)) await new Promise((r) => ffmpeg.stdin.once('drain', r));
  if (i === Math.floor(total / 2)) await page.screenshot({ path: `out/${name}.png` });
}
ffmpeg.stdin.end();
await new Promise((r) => ffmpeg.on('close', r));
await browser.close();
console.log('done', name);
