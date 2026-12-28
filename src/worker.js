// A statikus oldalt a Cloudflare szolgálja ki; a worker csak a gyökércímen választ nyelvet.
const LANGS = ['hu', 'en'];

export function pickLanguage(request) {
  const saved = /(?:^|;\s*)lang=(hu|en)(?:;|$)/.exec(request.headers.get('Cookie') ?? '');
  if (saved) return saved[1];
  const preferred = (request.headers.get('Accept-Language') ?? '')
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().toLowerCase().split(';');
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
      return { lang: tag.split('-')[0], q: q ? Number(q.slice(2)) || 0 : 1 };
    })
    .filter(({ lang, q }) => q > 0 && LANGS.includes(lang))
    .sort((a, b) => b.q - a.q);
  return preferred[0]?.lang ?? 'en';
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/') return env.ASSETS.fetch(request);
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${url.hostname === 'www.humbiland.com' ? 'https://humbiland.com' : ''}/${pickLanguage(request)}/${url.search}`,
        Vary: 'Accept-Language, Cookie',
        'Cache-Control': 'private, no-store',
      },
    });
  },
};
