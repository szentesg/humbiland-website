// Képernyőképek ellenőrzéshez: node scripts/shots.mjs <célmappa> [alap URL]
import { chromium } from 'playwright-core';
const [out, base = 'http://localhost:8799'] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.BROWSER_BIN ?? '/usr/bin/brave' });
const views = { wide: { width: 1440, height: 860 }, phone: { width: 390, height: 844 } };
await Promise.all(Object.entries(views).map(async ([name, viewport]) => {
  const page = await browser.newPage({ viewport, locale: name === 'wide' ? 'hu-HU' : 'en-GB' });
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(name, m.text()));
  page.on('pageerror', (e) => console.log(name, 'HIBA', e.message));
  await page.goto(base, { waitUntil: 'networkidle' });
  console.log(name, page.url(), 'vízszintes túllógás:', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  const run = await page.evaluate(() => document.querySelector('.descent').offsetHeight - innerHeight);
  for (const p of [0, .22, .42, .61, .8, 1]) {
    await page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), run * p);
    await page.waitForTimeout(250);
    await page.screenshot({ path: `${out}/${name}-d${Math.round(p * 100)}.png` });
  }
  await page.evaluate(() => document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }));
  await page.waitForLoadState('networkidle');
  for (const s of ['meadow', 'cast', 'story', 'game']) await page.locator(`.${s}`).screenshot({ path: `${out}/${name}-${s}.png` });
  await page.locator('.group [data-pick=padlee]').click();
  await page.locator('#padlee [data-mood=special]').click();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${out}/${name}-padlee.png` });
}));
const calm = await browser.newPage({ viewport: views.phone, reducedMotion: 'reduce' });
await calm.goto(`${base}/hu/`, { waitUntil: 'networkidle' });
await calm.locator('.descent').screenshot({ path: `${out}/calm.png` });
await browser.close();
