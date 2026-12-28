const root = document.documentElement;
root.classList.add('js');
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Nyelvváltás: a választást megjegyezzük, a gyökércím ezt követi.
$$('[data-lang]').forEach((a) => a.addEventListener('click', () => {
  document.cookie = `lang=${a.dataset.lang}; path=/; max-age=31536000; SameSite=Lax`;
}));

// Szereplők
const profiles = $$('.profile');
const picks = $$('.picker [data-pick]');
function show(id, { scroll = false } = {}) {
  const target = profiles.find((p) => p.id === id);
  if (!target) return false;
  profiles.forEach((p) => { p.hidden = p !== target; });
  picks.forEach((a) => {
    const on = a.dataset.pick === id;
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    if (on) a.parentElement.scrollTo({ left: a.offsetLeft - (a.parentElement.clientWidth - a.offsetWidth) / 2, behavior: scroll ? 'auto' : 'smooth' });
  });
  document.querySelector('.cast').style.setProperty('--tint', target.style.getPropertyValue('--tint'));
  if (scroll) { document.querySelector('.picker').scrollIntoView(); target.focus({ preventScroll: true }); }
  return true;
}
$$('[data-pick]').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const id = a.dataset.pick;
  show(id, { scroll: !a.closest('.picker') });
  history.replaceState(null, '', `#${id}`);
}));
function setMood(profile, mood) {
  const img = profile.querySelector('.figure');
  img.src = `/img/${profile.id}/${mood}.webp`;
  img.classList.remove('hop'); void img.offsetWidth; img.classList.add('hop');
  $$('[data-mood]', profile).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mood === mood)));
}
profiles.forEach((p) => {
  const moods = $$('[data-mood]', p);
  moods.forEach((b) => b.addEventListener('click', () => setMood(p, b.dataset.mood)));
  // A figurára koppintva a következő hangulat jön.
  p.querySelector('.figure').addEventListener('click', () => {
    const i = moods.findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    setMood(p, moods[(i + 1) % moods.length].dataset.mood);
  });
});
const fromHash = () => show(location.hash.slice(1), { scroll: true });
if (!fromHash()) show('pucli');
addEventListener('hashchange', fromHash);

// Zene: csak kérésre indul.
const music = document.getElementById('music');
if (music) {
  const theme = document.getElementById('theme');
  theme.volume = 0.4;
  music.addEventListener('click', () => { if (theme.paused) theme.play(); else theme.pause(); });
  const sync = () => {
    music.classList.toggle('on', !theme.paused);
    music.querySelector('span').textContent = theme.paused ? music.dataset.on : music.dataset.off;
  };
  theme.addEventListener('play', sync);
  theme.addEventListener('pause', sync);
}

// Leszállás: a görgetés vezeti az űrhajót az űrből Ági ablakáig.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const descent = document.querySelector('.descent');
const el = (s) => descent.querySelector(s);
const ship = el('.ship'), earth = el('.earth'), hill = el('.hill'), night = el('.night'), dawn = el('.dawn'),
  stars = el('.stars'), intro = el('.intro'), strips = $$('.strip', descent);
const clamp = (v) => Math.min(1, Math.max(0, v));
const ease = (v) => v * v * (3 - 2 * v);
const span = (p, a, b) => ease(clamp((p - a) / (b - a)));
//            p    x    y    méret dőlés   (x: a szélesség, y: a magasság százaléka a középponttól)
const WIDE = [[0, 22, -9, 1, -4], [.25, 10, -8, .88, 4], [.5, -12, -10, .62, -5], [.74, 12, -12, .42, 5], [.9, 16, 16, .32, 0], [1, 16, 16, .32, 0]];
const TALL = [[0, 0, 4, 1, -4], [.25, 6, -8, .92, 4], [.5, -12, -14, .72, -5], [.74, 14, -12, .56, 5], [.9, 29, 22, .32, 0], [1, 29, 22, .32, 0]];
function at(frames, p) {
  const i = Math.max(1, frames.findIndex((f) => f[0] >= p));
  const a = frames[i - 1], b = frames[i], k = ease(clamp((p - a[0]) / (b[0] - a[0])));
  return a.map((v, n) => v + (b[n] - v) * k);
}
let queued = false;
function draw() {
  queued = false;
  const p = clamp(-descent.getBoundingClientRect().top / (descent.offsetHeight - innerHeight));
  const [, x, y, s, r] = at(innerWidth > innerHeight ? WIDE : TALL, p);
  ship.style.transform = `translate(${x}vw, ${y}vh) rotate(${r}deg) scale(${s})`;
  ship.style.setProperty('--burn', 1 - span(p, .82, .9));
  earth.style.transform = `translateY(${span(p, .28, .5) * 125}%) scale(${1 + span(p, 0, .5) * .5})`;
  hill.style.transform = `translateY(${(1 - span(p, .4, .56)) * 100}%)`;
  night.style.opacity = 1 - span(p, .84, .94);
  dawn.style.opacity = 1 - span(p, .92, 1);
  stars.style.opacity = 1 - span(p, .8, .92);
  hill.style.setProperty('--day', `${span(p, .84, 1) * 100}%`);
  intro.style.opacity = 1 - span(p, .05, .13);
  intro.style.visibility = p > .13 ? 'hidden' : 'visible';
  strips.forEach((strip, i) => {
    const a = .14 + i * .19;
    const v = span(p, a, a + .03) * (i === 3 ? 1 : 1 - span(p, a + .16, a + .19));
    strip.style.opacity = v;
    strip.style.transform = `translateY(${(1 - v) * 14}px)`;
  });
}
const queue = () => { if (!queued && !calm.matches) { queued = true; requestAnimationFrame(draw); } };
function setMotion() {
  root.classList.toggle('flying', !calm.matches);
  if (calm.matches) [ship, earth, hill, night, dawn, stars, intro, ...strips].forEach((n) => n.removeAttribute('style'));
  else draw();
}
calm.addEventListener('change', setMotion);
addEventListener('scroll', queue, { passive: true });
addEventListener('resize', queue);
setMotion();
// A repülés bekapcsolása megváltoztatja az oldal magasságát, ezért a horgonyra újra odaugrunk.
if (location.hash.length > 1 && !fromHash()) document.getElementById(location.hash.slice(1))?.scrollIntoView();
