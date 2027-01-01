import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getClientIp, isBoundedJsonObject, readFirstPartyJson } from '@/lib/api-security';
import { isPlainEmailAddress } from '@/lib/email/address';
import { renderEmailShell } from '@/lib/email/transactional';
import { BROWSER_ANALYTICS_EVENT_NAMES } from '@/lib/analytics';

function request(
  body: string,
  headers: Record<string, string> = {},
): Request {
  return new Request('https://www.smlouvahned.cz/api/test', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      host: 'www.smlouvahned.cz',
      ...headers,
    },
    body,
  });
}

async function main() {
  const valid = await readFirstPartyJson(
    request('{"event":"page_view"}', { origin: 'https://www.smlouvahned.cz' }),
    1024,
  );
  assert.equal(valid.ok, true);

  const crossOrigin = await readFirstPartyJson(
    request('{}', { origin: 'https://example.com' }),
    1024,
  );
  assert.deepEqual(crossOrigin, { ok: false, error: 'invalid_origin' });

  const crossSite = await readFirstPartyJson(
    request('{}', { 'sec-fetch-site': 'cross-site' }),
    1024,
  );
  assert.deepEqual(crossSite, { ok: false, error: 'invalid_origin' });

  const wrongContentType = await readFirstPartyJson(
    request('{}', { 'content-type': 'text/plain' }),
    1024,
  );
  assert.deepEqual(wrongContentType, { ok: false, error: 'invalid_content_type' });

  const oversized = await readFirstPartyJson(request('{"value":"12345"}'), 8);
  assert.deepEqual(oversized, { ok: false, error: 'payload_too_large' });

  const arrayBody = await readFirstPartyJson(request('[]'), 1024);
  assert.deepEqual(arrayBody, { ok: false, error: 'invalid_json' });

  const limits = {
    maxDepth: 2,
    maxNodes: 10,
    maxArrayLength: 2,
    maxStringLength: 5,
  };
  assert.equal(isBoundedJsonObject({ name: 'Karel', flags: [true, false] }, limits), true);
  assert.equal(isBoundedJsonObject({ name: 'Příliš dlouhé' }, limits), false);
  assert.equal(isBoundedJsonObject({ nested: { too: { deep: true } } }, limits), false);
  assert.equal(isBoundedJsonObject({ values: [1, 2, 3] }, limits), false);

  const browserEvents = new Set<string>(BROWSER_ANALYTICS_EVENT_NAMES);
  for (const serverOwned of [
    'builder_completed',
    'checkout_rejected',
    'stripe_checkout_started',
    'checkout_addon_purchased',
    'checkout_completed',
    'newsletter_subscribed',
    'document_downloaded',
    'free_document_generated',
    'free_document_downloaded',
    'partner_conversion_recorded',
  ]) {
    assert.equal(
      browserEvents.has(serverOwned),
      false,
      `${serverOwned} is server-owned and must not be accepted by the public analytics endpoint`,
    );
  }
  const analyticsRoute = readFileSync(join(process.cwd(), 'app/api/analytics/route.ts'), 'utf8');
  assert.match(analyticsRoute, /event:\s*z\.enum\(BROWSER_ANALYTICS_EVENT_NAMES\)/);
  assert.doesNotMatch(
    analyticsRoute,
    /\brevenue_czk:|\btotal_price_czk:|\badd_on_price_czk:/,
    'the public analytics schema must strip server-owned financial values',
  );

  const statusRoute = readFileSync(join(process.cwd(), 'app/api/contracts/status/route.ts'), 'utf8');
  assert.match(statusRoute, /isPlausibleCheckoutSessionId/,
    'contract status must reject malformed Stripe session ids before calling Stripe');
  assert.match(statusRoute, /isMissingStripeCheckoutSession/);
  assert.match(readFileSync(join(process.cwd(), 'lib/stripe.ts'), 'utf8'), /StripeInvalidRequestError/,
    'missing Stripe checkout sessions must be classified as client/not-found responses');
  assert.match(statusRoute, /Checkout session not found[^\n]*404/,
    'missing Stripe checkout sessions must not become generic 500 responses');

  const clientIp = (ip: string) => getClientIp(request('{}', { 'x-vercel-forwarded-for': ip }));
  assert.equal(clientIp('203.0.113.7'), '203.0.113.7');
  assert.equal(clientIp('::ffff:203.0.113.7'), '203.0.113.7', 'IPv4 written as IPv6 is the same sender');
  assert.equal(clientIp('2001:db8:1:2:aaaa::1'), clientIp('2001:0DB8:0001:0002:ffff:1:2:3'), 'rotating addresses inside one /64 must not bypass a limit');
  assert.equal(clientIp('2001:db8::1'), clientIp('2001:db8:0:0:9::2'));
  assert.notEqual(clientIp('2001:db8:1:2::1'), clientIp('2001:db8:1:3::1'));

  for (const address of ['jan.novak+test@email.cz', "o'neil@example.co.uk", 'jan@háčky.cz']) assert.ok(isPlainEmailAddress(address), address);
  for (const address of ['x<jan@email.cz>', 'a@b.cz,c@d.cz', 'jan@email', 'jan@@email.cz', 'jan\u202e@email.cz', `${'a'.repeat(200)}@email.cz`]) {
    assert.ok(!isPlainEmailAddress(address), `must be rejected: ${address}`);
  }

  for (const locale of ['en', 'ua'] as const) {
    const html = renderEmailShell({ heading: 'X', intro: 'X', ctaLabel: 'X', ctaUrl: 'https://example.invalid', footerNote: 'X', locale });
    assert.match(html, locale === 'en' ? /<html lang="en">/ : /<html lang="uk">/);
    assert.doesNotMatch(html, /[ěščřžýůďťň]/i, `${locale}: Czech text leaked into the e-mail shell`);
  }

  console.log('API security tests passed.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
