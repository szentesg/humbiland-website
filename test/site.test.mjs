import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import worker, { pickLanguage } from '../src/worker.js';
import { strings } from '../content/strings.mjs';
import { privacy } from '../content/privacy.mjs';

const req = (headers = {}, path = '/') => new Request(`https://humbiland.com${path}`, { headers });

test('nyelvválasztás', () => {
  const lang = (al, cookie) => pickLanguage(req({ ...(al && { 'Accept-Language': al }), ...(cookie && { Cookie: cookie }) }));
  assert.equal(lang('hu-HU,hu;q=0.9,en;q=0.8'), 'hu');
  assert.equal(lang('en-US,en;q=0.9,hu;q=0.8'), 'en');
  assert.equal(lang('de-DE,de;q=0.9'), 'en');
  assert.equal(lang('de,hu;q=0.7,en;q=0.3'), 'hu');
  assert.equal(lang('hu;q=0,en;q=0.1'), 'en');
  assert.equal(lang(''), 'en');
  assert.equal(lang('en-US', 'a=1; lang=hu'), 'hu');
  assert.equal(lang('hu', 'xlang=en'), 'hu');
});

test('a gyökércím átirányít, a többi statikus', async () => {
  const env = { ASSETS: { fetch: async () => new Response('asset') } };
  const res = await worker.fetch(req({ 'Accept-Language': 'hu' }), env);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('Location'), '/hu/');
  const www = await worker.fetch(new Request('https://www.humbiland.com/', { headers: { 'Accept-Language': 'hu' } }), env);
  assert.equal(www.headers.get('Location'), 'https://humbiland.com/hu/');
  assert.equal(await (await worker.fetch(req({}, '/hu/'), env)).text(), 'asset');
});

test('a két nyelv szövegkulcsai egyeznek', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, `${p}${k}.`) : `${p}${k}`));
  assert.deepEqual(keys(strings.hu), keys(strings.en));
});

for (const lang of ['hu', 'en']) test(`minden hivatkozott fájl és horgony megvan (${lang})`, () => {
  const html = readFileSync(`dist/${lang}/index.html`, 'utf8');
  assert.doesNotMatch(html, /undefined|\[object/);
  const files = [...html.matchAll(/(?:src|href)="(\/[^"]*)"|(\/img\/[^\s",]+) \d+w/g)].map((m) => (m[1] ?? m[2]).split('?')[0]);
  for (const f of files) assert.ok(existsSync(`dist${f}`), f);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), id);
  for (const [, id, body] of html.matchAll(/<article class="profile" id="(\w+)"(.*?)<\/article>/gs))
    for (const [, mood] of body.matchAll(/data-mood="(\w+)"/g)) assert.ok(existsSync(`dist/img/${id}/${mood}.webp`), `${id}/${mood}`);
});

test('a mérőkód minden oldalon ott van, és a CSP átengedi', () => {
  const headers = readFileSync('dist/_headers', 'utf8');
  for (const file of ['hu/index.html', 'en/index.html', `hu/${privacy.hu.path}/index.html`, `en/${privacy.en.path}/index.html`, '404.html']) {
    const [, origin] = /<script src="(https:\/\/[^/"]+)\/script\.js" data-website-id="[\da-f-]{36}"/.exec(readFileSync(`dist/${file}`, 'utf8')) ?? [];
    assert.ok(origin, file);
    for (const rule of ['script-src', 'connect-src']) assert.ok(headers.includes(`${rule} 'self' ${origin};`), rule);
  }
});

test('az adatvédelmi oldalak elérhetők és teljesek', () => {
  assert.equal(privacy.hu.sections.length, privacy.en.sections.length);
  for (const lang of ['hu', 'en']) {
    const path = `/${lang}/${privacy[lang].path}/`;
    const html = readFileSync(`dist${path}index.html`, 'utf8');
    assert.ok(readFileSync(`dist/${lang}/index.html`, 'utf8').includes(`href="${path}"`), 'a láblécből elérhető');
    assert.match(html, /com\.secondcoffeegames\.humbiland/);
    assert.match(html, /mailto:hello@secondcoffeegames\.com"/);
    assert.doesNotMatch(html, /undefined|\[object|\*\*|`/);
    for (const [, file] of html.matchAll(/(?:src|href)="(\/[^"?]*)/g)) assert.ok(existsSync(`dist${file}`), file);
  }
});
