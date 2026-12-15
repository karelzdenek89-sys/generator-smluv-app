export const CASE_CONSENT_WORDING_V1 = 'Výslovně souhlasím s okamžitým dodáním digitálního obsahu před uplynutím lhůty pro odstoupení a beru na vědomí, že jeho úplným dodáním ztrácím právo na odstoupení od smlouvy dle § 1837 písm. l) OZ.';

export function readCaseConsent(metadata: Record<string, string | undefined> | null | undefined) {
  const { consentAcceptedAt, consentTermsVersion, consentPrivacyVersion, consentTextVersion, consentWording } = metadata ?? {};
  if (!consentAcceptedAt || !Number.isFinite(Date.parse(consentAcceptedAt)) ||
      !consentTermsVersion || !consentPrivacyVersion || !consentTextVersion || !consentWording) return null;
  return { acceptedAt: consentAcceptedAt, termsVersion: consentTermsVersion, privacyVersion: consentPrivacyVersion,
    textVersion: consentTextVersion, wording: consentWording };
}

export type CaseConsentEvidence = NonNullable<ReturnType<typeof readCaseConsent>>;
