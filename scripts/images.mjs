// Az eredeti rajzokból webes képeket készít a public/img mappába.
// Csak akkor kell futtatni, ha a design mappa változott: npm run images
import { readdir, mkdir } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const SRC = process.env.HUMBILAND_DESIGN ?? join(homedir(), 'development/design/Humbiland');
const GAME = process.env.HUMBILAND_GAME ?? join(homedir(), 'development/godot/humbiland/game');
const OUT = 'public/img';
const MOODS = {
  base: /alap|base/i,
  happy: /vidam|happy/i,
  sad: /szomoru|sad/i,
  angry: /merges|angry/i,
};
const CHARACTERS = ['agi', 'tesabacsi', 'pucli', 'egon', 'csacsi', 'melroy', 'padlee', 'szepi',
  'saci', 'csipi', 'sanya', 'berti', 'gudi', 'stinky', 'pipiropi'];

function moodOf(file) {
  if (!/\.png$/i.test(file) || /referenc|alapkep|feher/i.test(file)) return null;
  return Object.keys(MOODS).find((m) => MOODS[m].test(file)) ?? 'special';
}

// A nem átlátszó terület határai (a halvány szélzajt kihagyva).
async function bounds(path) {
  const { data, info } = await sharp(path).ensureAlpha().extractChannel(3).raw()
    .toBuffer({ resolveWithObject: true });
  let [l, t, r, b] = [info.width, info.height, 0, 0];
  for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
    if (data[y * info.width + x] > 40) {
      if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y;
    }
  }
  return { l, t, r, b };
}

async function characters() {
  const dirs = await readdir(SRC);
  await Promise.all(CHARACTERS.map(async (id) => {
    const dir = join(SRC, dirs.find((d) => d.toLowerCase() === id));
    const files = {};
    for (const f of await readdir(dir)) { const m = moodOf(f); if (m) files[m] = join(dir, f); }
    if (!files.base) throw new Error(`Nincs alapkép: ${id}`);
    // Közös kivágás minden hangulatra, hogy a figura ne ugráljon váltáskor.
    const all = await Promise.all(Object.values(files).map(bounds));
    const l = Math.min(...all.map((b) => b.l)), t = Math.min(...all.map((b) => b.t));
    const width = Math.max(...all.map((b) => b.r)) - l + 1;
    const height = Math.max(...all.map((b) => b.b)) - t + 1;
    await mkdir(join(OUT, id), { recursive: true });
    for (const [mood, path] of Object.entries(files)) {
      await sharp(path).extract({ left: l, top: t, width, height })
        .resize({ width: 900, height: 900, fit: 'inside' })
        .webp({ quality: 82, alphaQuality: 90 }).toFile(join(OUT, id, `${mood}.webp`));
    }
    const b = await bounds(files.base);
    await sharp(files.base).extract({ left: b.l, top: b.t, width: b.r - b.l + 1, height: b.b - b.t + 1 })
      .resize({ height: 260 }).webp({ quality: 80 }).toFile(join(OUT, id, 'small.webp'));
    console.log(id, Object.keys(files).join(' '));
  }));
}

async function scenes() {
  const s = join(SRC, 'scenes');
  const list = {
    'group': 'humbiland-csoportkep.png',
    'padlee': 'padlee-meets-agi-neon-hall.png',
    'meeting': 'tesabacsi_agi_talalkoznak.jpeg',
    'tyre': 'tesabacsi_kereket_cserel.jpeg',
    'picnic': 'csomagtartos-piknik.png',
  };
  await mkdir(join(OUT, 'scenes'), { recursive: true });
  for (const [name, file] of Object.entries(list)) for (const w of [900, 1800]) {
    await sharp(join(s, file)).resize({ width: w }).webp({ quality: 80 })
      .toFile(join(OUT, 'scenes', `${name}-${w}.webp`));
  }
  // Átlátszó hátterű képek, a szélük levágva.
  const trimmed = async (path, width, out) => {
    const { l, t, r, b } = await bounds(path);
    await sharp(path).extract({ left: l, top: t, width: r - l + 1, height: b - t + 1 })
      .resize({ width }).webp({ quality: 86, alphaQuality: 95 }).toFile(join(OUT, out));
  };
  // Az űrhajó ugyanaz, mint a játék Landolás részében.
  await trimmed(join(GAME, 'minigames/landing/ship.webp'), 1010, 'scenes/ship.webp');
  await trimmed(join(SRC, 'logo/humbiland-logo.png'), 1500, 'logo.webp');
  // A Föld kivágása a kész űrjelenetből.
  const earth = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 1050">
    <defs><radialGradient id="g" gradientUnits="userSpaceOnUse" cx="1370" cy="1175" r="560">
    <stop offset=".945" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <rect width="1400" height="1050" fill="url(#g)"/></svg>`);
  const mask = await sharp(earth).resize(2336, 1752, { fit: 'fill' }).ensureAlpha().png().toBuffer();
  const globe = await sharp(join(s, 'first-four-spaceship-sphere.png')).ensureAlpha()
    .composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  await sharp(globe).extract({ left: 1340, top: 1000, width: 996, height: 752 })
    .webp({ quality: 84 }).toFile(join(OUT, 'scenes/earth.webp'));
}

await mkdir(OUT, { recursive: true });
// npm run images            minden
// npm run images -- scenes  csak a jelenetek (vagy: characters)
const only = process.argv[2];
await Promise.all([
  only !== 'scenes' && characters(),
  only !== 'characters' && scenes(),
]);
