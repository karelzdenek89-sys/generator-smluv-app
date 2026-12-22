import {
  getCheckoutAnalyticsAttribution,
  isProductAnalyticsConsentGranted,
  type CheckoutAnalyticsAttribution,
} from './analytics-attribution';

/**
 * Datum znění podmínek a zásad soukromí. Stránky (cs/en/ua) ho odsud zobrazují
 * a objednávka ho odsud ukládá — při změně textu se mění jen tady.
 */
export const CHECKOUT_TERMS_VERSION = '2026-12-22';
export const CHECKOUT_PRIVACY_VERSION = '2026-12-20';
export const CHECKOUT_CONSENT_TEXT_VERSION = 'digital-content-v1';

export type CheckoutConsent = {
  accepted: true;
  acceptedAt: string;
  termsVersion: typeof CHECKOUT_TERMS_VERSION;
  privacyVersion: typeof CHECKOUT_PRIVACY_VERSION;
  textVersion: typeof CHECKOUT_CONSENT_TEXT_VERSION;
};

export type CheckoutAuthorization = {
  deliveryEmail: string;
  consent: CheckoutConsent;
  annexLanguage?: 'en' | 'ua';
  analyticsConsentGranted: boolean;
  analyticsAttribution?: CheckoutAnalyticsAttribution;
};

export function createCheckoutAuthorization(
  deliveryEmail: string,
  annexLanguage?: 'en' | 'ua',
): CheckoutAuthorization {
  const analyticsAttribution = getCheckoutAnalyticsAttribution();
  return {
    deliveryEmail: deliveryEmail.trim().toLowerCase(),
    analyticsConsentGranted: isProductAnalyticsConsentGranted(),
    ...(annexLanguage ? { annexLanguage } : {}),
    ...(analyticsAttribution ? { analyticsAttribution } : {}),
    consent: {
      accepted: true,
      acceptedAt: new Date().toISOString(),
      termsVersion: CHECKOUT_TERMS_VERSION,
      privacyVersion: CHECKOUT_PRIVACY_VERSION,
      textVersion: CHECKOUT_CONSENT_TEXT_VERSION,
    },
  };
}
