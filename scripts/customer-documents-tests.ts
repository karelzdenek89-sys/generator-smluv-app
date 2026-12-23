import assert from 'node:assert/strict';
import { NextRequest } from 'next/server';
import { memoryRedis } from '@/lib/redis-memory';
import { ensurePortalAccessToken } from '@/lib/orders-portal';
import { POST } from '@/app/api/orders/route';
import { getFulfilmentContractName } from '@/lib/i18n/fulfilment-email';
import { withLocale } from '@/lib/locale';
import { stripe } from '@/lib/stripe';
import { POST as createCheckout } from '@/app/api/checkout/route';
import { POST as receiveWebhook } from '@/app/api/stripe/webhook/route';
import { CHECKOUT_CONSENT_TEXT_VERSION, CHECKOUT_PRIVACY_VERSION, CHECKOUT_TERMS_VERSION } from '@/lib/checkout-authorization';
import type Stripe from 'stripe';
import { getLocalizedIncludedItems, getLocalizedPackagePresentation } from '@/lib/i18n/pricing-locale';

async function testFulfilment() {
  process.env.STRIPE_SECRET_KEY = 'sk_test_local_review_disabled';
  process.env.STRIPE_WEBHOOK_SECRET = 'whsec_local_review';
  process.env.STRIPE_PRICE_ID_BASIC = 'price_local_basic';
  process.env.RESEND_API_KEY = 'local_review_disabled';
  process.env.NEXT_PUBLIC_BASE_URL = 'http://localhost';
  const originalCreate = stripe.checkout.sessions.create;
  const originalFetch = globalThis.fetch;
  const emails: { html: string }[] = [];
  let checkout: Stripe.Checkout.SessionCreateParams | undefined;
  stripe.checkout.sessions.create = (async (params: Stripe.Checkout.SessionCreateParams) => {
    checkout = params;
    return { id: 'cs_test_review', url: 'https://example.invalid/pay' };
  }) as typeof originalCreate;
  globalThis.fetch = async (input, init) => {
    assert.equal(input, 'https://api.resend.com/emails', 'unexpected network access');
    emails.push(JSON.parse(String(init?.body)));
    return new Response(JSON.stringify({ id: 'email_test' }), { status: 200 });
  };
  try {
    for (const locale of ['en', 'ua'] as const) {
      memoryRedis.reset();
      emails.length = 0;
      const response = await createCheckout(new Request('http://localhost/api/checkout', {
        method: 'POST', headers: { Origin: 'http://localhost', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractType: 'lease', tier: 'basic', lang: locale, deliveryEmail: 'review@example.invalid', addOns: ['docx'],
          consent: { accepted: true, acceptedAt: new Date().toISOString(), termsVersion: CHECKOUT_TERMS_VERSION, privacyVersion: CHECKOUT_PRIVACY_VERSION, textVersion: CHECKOUT_CONSENT_TEXT_VERSION },
          payload: { landlordName: 'A', tenantName: 'B', flatAddress: 'Praha 1', rentAmount: '10000', startDate: '2026-08-01', duration: 'indefinite' },
        }),
      }));
      assert.equal(response.status, 200, JSON.stringify(await response.json()));
      assert.ok(checkout);
      const addon = checkout.line_items?.[1]?.price_data;
      assert.equal(addon?.unit_amount, 4900);
      assert.equal(addon?.currency, 'czk');
      assert.equal(addon?.product_data?.name, locale === 'en' ? 'Editable DOCX version' : 'Редагована версія DOCX');
      const draftId = String(checkout.metadata?.draftId);
      const send = (type: string, paid: boolean) => {
        const payload = JSON.stringify({ id: `evt_test_${locale}_${paid}`, type, data: { object: {
          id: `cs_test_${locale}`, payment_status: paid ? 'paid' : 'unpaid', metadata: checkout!.metadata,
        } } });
        const signature = stripe.webhooks.generateTestHeaderString({ payload, secret: process.env.STRIPE_WEBHOOK_SECRET! });
        return receiveWebhook(new Request('http://localhost/api/stripe/webhook', {
          method: 'POST', headers: { 'stripe-signature': signature }, body: payload,
        }));
      };
      assert.equal((await send('checkout.session.completed', false)).status, 200);
      assert.equal(emails.length, 0, 'pending payments must not be fulfilled');
      assert.equal((await send('checkout.session.async_payment_succeeded', true)).status, 200);
      const draft = await memoryRedis.get(`contract:draft:${draftId}`) as { paid: boolean };
      assert.equal(draft.paid, true);
      assert.equal(emails.length, 1);
      assert.ok(emails[0].html.includes(`/zakaznicka-zona?lang=${locale}#access=`));
      assert.ok(emails[0].html.includes(`<span>cs_test_${locale}</span>`), 'recovery ID must be readable in the receipt');
      assert.equal((await send('checkout.session.completed', true)).status, 200);
      assert.equal(emails.length, 1, 'duplicate Stripe events must not send another receipt');
    }
  } finally {
    stripe.checkout.sessions.create = originalCreate;
    globalThis.fetch = originalFetch;
  }
}

async function main() {
  for (const key of ['landlord', 'vehicle_sale', 'employer_start', 'work_order'] as const) {
    const ua = getLocalizedPackagePresentation(key, 'ua')!;
    assert.match(ua.title, /[А-Яа-яІіЇїЄє]/u, 'Ukrainian package titles must be translated');
    assert.notEqual(ua.checkoutDescription, getLocalizedPackagePresentation(key, 'en')!.checkoutDescription);
    for (const item of getLocalizedIncludedItems('lease', 'complete', key, 'ua')) {
      assert.match(item, /[А-Яа-яІіЇїЄє]/u, 'Ukrainian package contents must not fall back to English');
    }
  }
  process.env.SMLOUVAHNED_FAKE_REDIS = '1';
  memoryRedis.reset();
  const email = 'review@example.invalid';
  const access = await ensurePortalAccessToken(email, 600);
  await memoryRedis.sadd(`orders:email:${email}`, 'cs_test_valid', 'cs_test_expired');
  await memoryRedis.set('session:draft:cs_test_valid', 'valid');
  await memoryRedis.set('contract:draft:valid', {
    paid: true, customerEmail: email, contractType: 'lease', tier: 'basic',
    lang: 'en', paidAt: '2026-09-17T10:00:00Z', addOns: ['docx'], downloadToken: 'test-download',
  });
  for (const locale of ['cs', 'en', 'ua'] as const) {
    const response = await POST(new NextRequest('http://localhost/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost' },
      body: JSON.stringify({ access, locale }),
    }));
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.orders.length, 1, 'expired order must not have a download button');
    assert.equal(body.orders[0].contractName, getFulfilmentContractName('lease', locale));
    assert.equal(body.orders[0].downloadToken, 'test-download');
    const stored = await memoryRedis.get<Record<string, unknown>>('contract:draft:valid');
    await memoryRedis.set('contract:draft:valid', { ...stored, tier: 'complete', packageKey: 'landlord' });
    const packaged = await (await POST(new NextRequest('http://localhost/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost' },
      body: JSON.stringify({ access, locale }),
    }))).json();
    await memoryRedis.set('contract:draft:valid', stored);
    if (locale === 'cs') assert.ok(packaged.orders[0].packageLabel);
    else assert.equal(packaged.orders[0].packageLabel, getLocalizedPackagePresentation('landlord', locale)!.title, 'package name follows the page language');

    if (locale !== 'cs') {
      assert.ok(!body.orders[0].includedItems.join(' ').includes('Editovatelná'));
      assert.equal(withLocale('/zakaznicka-zona', locale), `/zakaznicka-zona?lang=${locale}`);
    }
  }
  const unauthorized = await POST(new NextRequest('http://localhost/api/orders', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost' },
    body: JSON.stringify({ access: 'wrong', locale: 'en' }),
  }));
  assert.equal(unauthorized.status, 401, 'translation must never change access control');
  await testFulfilment();
  console.log('Customer documents: locale, expiry and authorization regressions passed.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
