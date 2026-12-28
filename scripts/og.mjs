// A megosztási kép (public/og.jpg) a futó oldal nyitóképéből: npm run dev, majd node scripts/og.mjs
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ executablePath: process.env.BROWSER_BIN ?? '/usr/bin/brave' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto('http://localhost:8787/en/'.replace('8787', process.env.PORT ?? '8787'), { waitUntil: 'networkidle' });
await page.addStyleTag({ content: '.top,.lede,.scroll{display:none!important}' });
await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 });
await browser.close();
