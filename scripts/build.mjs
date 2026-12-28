// A content mappából statikus oldalt készít a dist mappába.
import { cp, mkdir, rm, writeFile, readFile, readdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { characters } from '../content/characters.mjs';
import { strings } from '../content/strings.mjs';
import { privacy } from '../content/privacy.mjs';

const SITE = 'https://humbiland.com';
// Látogatottságmérés (Umami). Csak az éles címeken mér; a #szereplő váltás nem új oldalmegtekintés.
const STATS = 'https://stats.procoder.hu';
const STATS_ID = 'afb82ffc-77f1-4c28-a59c-530115ea6d30';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const size = async (path) => { const m = await sharp(`public${path}`).metadata(); return `width="${m.width}" height="${m.height}"`; };

await rm('dist', { recursive: true, force: true });
await cp('public', 'dist', { recursive: true });
await mkdir('dist/fonts', { recursive: true });
for (const [font, weights] of [['corben', [700]], ['andika', [400, 700]]]) for (const w of weights) for (const set of ['latin', 'latin-ext']) {
  const file = `${font}-${set}-${w}-normal.woff2`;
  await cp(`node_modules/@fontsource/${font}/files/${file}`, `dist/fonts/${file}`);
}
// A tartalomból képzett verzió, hogy a kicserélt képet a visszatérő látogató is rögtön megkapja.
const stamp = (html) => html.replace(/\/(?:img\/scenes\/[\w-]+\.webp|img\/logo\.webp|audio\/theme\.mp3)/g,
  (path) => `${path}?v=${createHash('sha256').update(readFileSync(`public${path}`)).digest('hex').slice(0, 10)}`);
const versioned = async (file) => {
  const body = await readFile(`src/${file}`);
  await writeFile(`dist/${file}`, body);
  return `/${file}?v=${createHash('sha256').update(body).digest('hex').slice(0, 10)}`;
};
const css = await versioned('site.css');
const js = await versioned('site.js');

// Bejelentkezik magától, ha elkészülnek: public/audio/theme.mp3, public/img/logo.webp, public/img/scenes/picnic-*.webp
const hasMusic = existsSync('public/audio/theme.mp3');
const hasLogo = existsSync('public/img/logo.webp');
const hasPicnic = existsSync('public/img/scenes/picnic-1800.webp');

const moodsOf = {};
for (const c of characters) {
  const files = await readdir(`public/img/${c.id}`);
  moodsOf[c.id] = ['base', 'happy', 'sad', 'angry', 'special'].filter((m) => files.includes(`${m}.webp`) && (m !== 'special' || c.special));
}

const scene = async (name, alt, sizes) => `<img src="/img/scenes/${name}-1800.webp" srcset="/img/scenes/${name}-900.webp 900w, /img/scenes/${name}-1800.webp 1800w" sizes="${sizes}" ${await size(`/img/scenes/${name}-1800.webp`)} alt="${esc(alt)}" loading="lazy">`;

const head = (lang, t, extra = '') => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#14123a">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${css}">
${extra}<script src="${STATS}/script.js" data-website-id="${STATS_ID}" data-domains="humbiland.com,www.humbiland.com" data-exclude-hash="true" defer></script>
</head>`;

async function page(lang) {
  const t = strings[lang], other = lang === 'hu' ? 'en' : 'hu';
  const humbis = characters.filter((c) => c.at);
  const extra = `<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${SITE}/${lang}/">
<link rel="alternate" hreflang="hu" href="${SITE}/hu/">
<link rel="alternate" hreflang="en" href="${SITE}/en/">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t.title)}">
<meta property="og:description" content="${esc(t.description)}">
<meta property="og:url" content="${SITE}/${lang}/">
<meta property="og:locale" content="${lang === 'hu' ? 'hu_HU' : 'en_GB'}">
<meta property="og:image" content="${SITE}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/corben-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/img/scenes/ship.webp" as="image">
<script src="${js}" defer></script>
`;
  const profile = async (c) => {
    const name = c.name[lang];
    const moods = moodsOf[c.id].map((m) => `<button type="button" data-mood="${m}" aria-pressed="${m === 'base'}">${m === 'special' ? c.special[lang] : t.moods[m]}</button>`).join('');
    return `<article class="profile" id="${c.id}" tabindex="-1" style="--tint:${c.tint}">
<div class="profile-in">
<img class="figure" src="/img/${c.id}/base.webp" ${await size(`/img/${c.id}/base.webp`)} alt="${name}" loading="lazy">
<div class="about">
<h3>${name}</h3>
<p class="quote">${lang === 'hu' ? `„${c.quote.hu}”` : `“${c.quote.en}”`}</p>
<p>${c.text[lang]}</p>
<div class="moods" role="group" aria-label="${t.moodLabel}: ${name}">${moods}</div>
</div></div></article>`;
  };
  const S = t.story;
  return `${head(lang, t, extra)}
<body>
<a class="skip" href="#cast">${t.skip}</a>
<header class="top">
<nav aria-label="${t.navLabel}"><a href="#cast">${t.navCast}</a><a href="#story">${t.navStory}</a><a href="#game">${t.navGame}</a></nav>
<div class="tools"><a href="/${other}/" hreflang="${other}" lang="${other}" data-lang="${other}" title="${t.langTitle}">${t.langLabel}</a></div>
</header>
<main>
<section class="descent" aria-label="Humbiland">
<div class="stage">
<div class="sky day"></div><div class="sky dawn"></div><div class="sky night"></div>
<div class="stars" aria-hidden="true"></div>
<img class="earth" src="/img/scenes/earth.webp" ${await size('/img/scenes/earth.webp')} alt="">
<div class="hill" aria-hidden="true"><svg viewBox="0 0 1600 520" preserveAspectRatio="xMidYMax slice">
<path class="h-back" d="M0,250C260,130 520,180 800,240S1330,150 1600,230V520H0Z"/>
<g class="house"><path d="M300,222V150H440V222Z"/><path d="M280,156L370,84L460,156Z"/><path d="M405,130V84H424V130Z"/><circle cx="215" cy="150" r="46"/><path d="M208,150H222V260H208Z"/></g>
<rect class="glow" x="333" y="165" width="42" height="38" rx="5"/><path class="bars" d="M354,165V203M333,184H375"/>
<path class="h-front" d="M0,250C240,190 520,205 820,290S1360,330 1600,270V520H0Z"/></svg></div>
<div class="ship"><div class="bob"><span class="flame" aria-hidden="true"></span><img src="/img/scenes/ship.webp" ${await size('/img/scenes/ship.webp')} alt="${t.shipAlt}" fetchpriority="high"></div></div>
<div class="intro"><h1>${hasLogo ? `<img src="/img/logo.webp" ${await size('/img/logo.webp')} alt="Humbiland">` : 'Humbiland'}</h1><p class="lede">${t.lede}</p><p class="scroll">${t.scroll}</p></div>
<div class="captions">${t.landing.map((l) => `<p class="strip">${l}</p>`).join('')}</div>
</div>
</section>

<section class="meadow">
<h2>${t.meadowTitle}</h2>
<p class="sub">${t.meadowText}</p>
<div class="group">${await scene('group', t.groupAlt, '(min-width: 1200px) 1120px, 100vw')}
${humbis.map((c) => `<a href="#${c.id}" data-pick="${c.id}" style="left:${c.at[0]}%;top:${c.at[1]}%;width:${c.at[2]}%;height:${c.at[3]}%"><span>${c.name[lang]}</span></a>`).join('')}</div>
</section>

<section class="cast" id="cast">
<h2>${t.castTitle}</h2>
<div class="picker" role="group" aria-label="${t.pickerLabel}">
${(await Promise.all(characters.map(async (c) => `<a href="#${c.id}" data-pick="${c.id}"><img src="/img/${c.id}/small.webp" ${await size(`/img/${c.id}/small.webp`)} alt="" loading="lazy"><span>${c.name[lang]}</span></a>`))).join('\n')}
</div>
<div class="profiles">
${(await Promise.all(characters.map(profile))).join('\n')}
</div>
</section>

<section class="story" id="story">
<div class="story-head"><h2>${t.storyTitle}</h2><p class="sub">${t.storyIntro}</p></div>
<figure class="leaf left">${await scene('padlee', S.padlee.alt, '(min-width: 900px) 760px, 94vw')}<figcaption class="strip"><h3>${S.padlee.h}</h3><p>${S.padlee.p}</p></figcaption></figure>
<figure class="leaf right">${await scene('meeting', S.meeting.alt, '(min-width: 900px) 860px, 94vw')}<figcaption class="strip"><h3>${S.meeting.h}</h3><p>${S.meeting.p}</p></figcaption></figure>
${hasPicnic ? `<figure class="leaf left">${await scene('picnic', S.picnic.alt, '(min-width: 900px) 760px, 94vw')}<figcaption class="strip"><h3>${S.picnic.h}</h3><p>${S.picnic.p}</p></figcaption></figure>`
    : `<div class="leaf words"><h3>${S.picnic.h}</h3><p>${S.picnic.p}</p></div>`}
<div class="leaf words"><h3>${S.tyre.h}</h3><p>${S.tyre.p}</p></div>
<figure class="leaf wide">${await scene('tyre', S.tyre.alt, '(min-width: 1300px) 1240px, 100vw')}</figure>
<p class="story-end">${t.storyEnd}</p>
</section>

<section class="game" id="game">
<div class="game-in">
<div class="game-copy"><h2>${t.gameTitle}</h2><p>${t.gameText}</p><ul class="promises">${t.promises.map((p) => `<li>${p}</li>`).join('')}</ul></div>
<div class="games"><h3>${t.gamesTitle}</h3><ul>${t.games.map(([id, n, d]) => `<li><img src="/img/${id}/small.webp" alt="" loading="lazy"><div><strong>${n}</strong><p>${d}</p></div></li>`).join('')}</ul></div>
</div>
<footer><p>${t.footer}</p><p class="legal"><a href="/${lang}/${privacy[lang].path}/">${privacy[lang].link}</a></p></footer>
</section>
</main>
${hasMusic ? `<button type="button" id="music" data-on="${t.musicOn}" data-off="${t.musicOff}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4.5v10.2A3.6 3.6 0 1 0 11 18V8.4l8-1.9v6.2a3.6 3.6 0 1 0 2 3.3V2z"/></svg><span>${t.musicOn}</span></button>` : ''}
${hasMusic ? '<audio id="theme" src="/audio/theme.mp3" loop preload="none"></audio>' : ''}
</body>
</html>`;
}

const rich = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/`(.+?)`/g, '<code>$1</code>')
  .replace(/https:\/\/[\w./-]+/g, (url) => `<a href="${url}">${url}</a>`)
  .replace(/[\w.]+@[\w-]+\.[a-z]+/g, (mail) => `<a href="mailto:${mail}">${mail}</a>`);
const urlOf = (lang) => `${SITE}/${lang}/${privacy[lang].path}/`;

function privacyPage(lang) {
  const p = privacy[lang], other = lang === 'hu' ? 'en' : 'hu';
  const extra = `<title>${esc(p.title)} – Humbiland</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${urlOf(lang)}">
<link rel="alternate" hreflang="hu" href="${urlOf('hu')}">
<link rel="alternate" hreflang="en" href="${urlOf('en')}">
`;
  const text = (list) => list.map((s) => `<p>${rich(s)}</p>`).join('\n');
  return `${head(lang, null, extra)}
<body class="paper">
<header class="top"><nav><a href="/${lang}/">Humbiland</a></nav>
<div class="tools"><a href="/${other}/${privacy[other].path}/" hreflang="${other}" lang="${other}">${strings[lang].langLabel}</a></div></header>
<main>
<h1>${esc(p.title)}</h1>
${text(p.intro)}
${p.sections.map(([h, list]) => `<h2>${esc(h)}</h2>\n${text(list)}`).join('\n')}
</main>
</body>
</html>`;
}

for (const lang of ['hu', 'en']) {
  await mkdir(`dist/${lang}/${privacy[lang].path}`, { recursive: true });
  await writeFile(`dist/${lang}/${privacy[lang].path}/index.html`, privacyPage(lang));
  await mkdir(`dist/${lang}`, { recursive: true });
  await writeFile(`dist/${lang}/index.html`, stamp(await page(lang)));
}
await writeFile('dist/404.html', `${head('hu', null, '<title>404 – Humbiland</title>\n<meta name="robots" content="noindex">\n')}
<body class="lost"><main><img src="/img/stinky/special.webp" alt="Stinky">
${['hu', 'en'].map((l) => `<div lang="${l}"><h1>${strings[l].notFound}</h1><p>${strings[l].notFoundText}</p><p><a href="/${l}/">${strings[l].home}</a></p></div>`).join('')}</main></body></html>`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE}/hu/</loc></url><url><loc>${SITE}/en/</loc></url><url><loc>${urlOf('hu')}</loc></url><url><loc>${urlOf('en')}</loc></url></urlset>\n`);
await writeFile('dist/_headers', `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Content-Security-Policy: default-src 'self'; script-src 'self' ${STATS}; connect-src 'self' ${STATS}; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/img/*
  Cache-Control: public, max-age=86400, stale-while-revalidate=604800
`);
console.log('dist kész');
