import Stripe from 'stripe';

export function isPlausibleCheckoutSessionId(value: string): boolean {
  return /^cs_(?:test|live)_[A-Za-z0-9_-]+$/.test(value) && value.length <= 255;
}

export function isMissingStripeCheckoutSession(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { type?: unknown; code?: unknown; statusCode?: unknown };
  return candidate.type === 'StripeInvalidRequestError'
    && (candidate.code === 'resource_missing' || candidate.statusCode === 404 || candidate.statusCode === 400);
}

// Lazy initialization — client se vytvoří až při prvním volání,
// ne při importu modulu (buildu). Jinak Next.js build selže
// když env proměnné nejsou dostupné v build fázi.
function createStripe(): Stripe {
  const stripeSecret = process.env.STRIPE_SECRET_KEY;

  if (!stripeSecret) {
    throw new Error('Missing STRIPE_SECRET_KEY in environment.');
  }

  return new Stripe(stripeSecret, {
    apiVersion: '2026-02-25.clover',
  });
}

let _stripe: Stripe | null = null;

export const stripe = new Proxy({} as Stripe, {
  get(_target, prop: string | symbol) {
    if (!_stripe) _stripe = createStripe();
    return (_stripe as unknown as Record<string | symbol, unknown>)[prop];
  },
});
