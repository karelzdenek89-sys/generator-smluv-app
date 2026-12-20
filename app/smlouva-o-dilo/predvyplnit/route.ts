import { randomBytes } from 'node:crypto';
import { parseWorkPrefill, PREFILL_KEY, PREFILL_TTL_MS } from '@/lib/work-prefill';

const headers = {
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Frame-Options': 'DENY',
  'Content-Type': 'text/html; charset=utf-8',
};

const fallback = '<h1>Údaje se nepodařilo přenést</h1><p>Vraťte se do Majitel365 a zkuste to znovu nebo <a href="/smlouva-o-dilo">vyplňte smlouvu ručně</a>.</p>';
const page = '<!doctype html><html lang="cs"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer"><title>Předvyplnění smlouvy o dílo | SmlouvaHned</title>';

async function readForm(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let body = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return body;
      if (body.length + value.byteLength > 256) {
        await reader.cancel();
        return null;
      }
      body += Buffer.from(value).toString('latin1');
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  const local = process.env.WINDOW_LOCAL === '1' && !process.env.VERCEL && origin === 'http://localhost:4782';
  const fail = (status: number) => new Response(page + '<body>' + fallback, { status, headers });

  if (origin !== 'https://www.majitel365.cz' && !local) return fail(403);
  if (new URL(request.url).search) return fail(400);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/x-www-form-urlencoded') {
    return fail(415);
  }
  const body = await readForm(request);
  if (!body || !parseWorkPrefill(body)) return fail(400);

  // Cross-site form navigation. Keep the hand-off in this tab only, outside URLs,
  // account state, cookies, payment data and the existing draft until confirmation.
  const nonce = randomBytes(18).toString('base64');
  const encoded = new URLSearchParams(body).toString().replaceAll('&', '&amp;');
  // Next's global CSP can take precedence over a handler header. Apply this
  // document's stricter policy in its head too, before its one inline script.
  const policy = `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'`;
  return new Response(`${page}
    <meta http-equiv="Content-Security-Policy" content="${policy}">
    <body>
    <noscript>${fallback}</noscript>
    <main hidden>${fallback}</main>
    <script nonce="${nonce}" data-fields="${encoded}">
      try {
        if (window.top !== window) throw new Error();
        sessionStorage.setItem('${PREFILL_KEY}', JSON.stringify({
          fields: document.currentScript.dataset.fields,
          expiresAt: Date.now() + ${PREFILL_TTL_MS}
        }));
        location.replace('/smlouva-o-dilo');
      } catch {
        document.querySelector('main').hidden = false;
      }
    </script>
  </body></html>`, {
    headers: {
      ...headers,
      'Content-Security-Policy': `${policy}; frame-ancestors 'none'`,
    },
  });
}
