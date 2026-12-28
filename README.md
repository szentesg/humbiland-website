# humbiland.com

Kétnyelvű (magyar, angol) statikus oldal, Cloudflare Worker szolgálja ki. A `/` cím a mentett választás, annak híján a böngésző nyelve szerint a `/hu/` vagy `/en/` oldalra visz; más nyelvnél angolra.

| Parancs | Mit csinál |
| --- | --- |
| `npm run dev` | Helyi futtatás: http://localhost:8787 |
| `npm test` | Build és tesztek |
| `npm run images` | Képek újragenerálása a `~/development/design/Humbiland` mappából (vagy `HUMBILAND_DESIGN`) |
| `npm run deploy` | Tesztek, majd élesítés (`npx wrangler login` után) |

- `content/` – minden szöveg és a szereplők
- `src/` – worker, stílus, böngészős kód
- `scripts/` – build, képfeldolgozás, képernyőképek
- `public/audio/theme.mp3` – a főtéma ismételhető változata; az eredetije a design mappában van
