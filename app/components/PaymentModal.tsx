'use client';

import { useState, useEffect, useRef } from 'react';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import { PRICE_REVEAL_VARIANT } from '@/lib/price-reveal-copy';
import { usePathname } from 'next/navigation';
import { PRICING_TIER_CONFIG } from '@/lib/pricing';
import {
  getEffectiveIncludedItems,
  getEffectivePriceBand,
  getThematicPackageConfig,
} from '@/lib/packages';
import { getLocalizedPackagePresentation, getLocalizedPricingTier } from '@/lib/i18n/pricing-locale';
import { getPackageAppendixNotice } from '@/lib/i18n/package-upsell';
import { LEGAL_NOTICE, normalizeLocale, type AppLocale } from '@/lib/locale';
import { privacyHref, termsHref } from '@/lib/legal/links';
import { SELLER_IDENTIFICATION } from '@/lib/legal/seller';
import type { LeaseFormUi } from '@/lib/i18n/lease-form';
import { getAnalyticsDefaultsForPathname, trackEvent } from '@/lib/analytics';
import {
  CHECKOUT_ADDON_CONFIG,
  getAvailableCheckoutAddons,
  getCheckoutAddonIncludedItems,
  getCheckoutAddonsTotalCzk,
  type CheckoutAddonKey,
} from '@/lib/checkout-addons';
import {
  createCheckoutAuthorization,
  type CheckoutAuthorization,
} from '@/lib/checkout-authorization';
import type { PublicMonetizationPolicy } from '@/lib/monetization-policy';
import { getFreeBasicPdfCopy } from '@/lib/monetization-copy';
import { subscribeToProductAnalyticsConsent } from '@/lib/analytics-attribution';

interface Section {
  title: string;
  body: string[];
}

const GENERIC_PAYMENT_COPY: Record<AppLocale, {
  close: string;
  readyTitle: string;
  readySubtitle: string;
  unlockHeading: string;
  paidDescription: string;
  unlockReady: string;
  unlockEmpty: string;
  tierHeading: string;
  includedHeading: string;
  addonsHeading: string;
  annexLanguage: string;
  annexEnglish: string;
  annexUkrainian: string;
  annexNotice: string;
  document: string;
  selectedAddons: string;
  total: string;
  secureNote: string;
  consentStart: string;
  terms: string;
  consentMiddle: string;
  privacy: string;
  consentDelivery: string;
  consentLoss: string;
  consentLegal: string;
  emailInvalid: string;
  consentRequired: string;
  processing: string;
  payCta: string;
  footerSecure: string;
  priceFinal: string;
  seller: string;
  companyHint: string;
}> = {
  cs: {
    close: 'Zavřít',
    readyTitle: 'Váš dokument je připraven',
    readySubtitle: 'Odemkněte přístup k plnému PDF dokumentu',
    unlockHeading: 'Odemknout dokument',
    paidDescription: 'Zadejte doručovací e-mail, zkontrolujte objednávku a před platbou potvrďte podmínky.',
    unlockReady: 'Váš dokument je sestavený a připravený ke stažení. Vyberte variantu a dokončete platbu.',
    unlockEmpty: 'Doplňte zbývající údaje ve formuláři a vyberte variantu dokumentu.',
    tierHeading: 'Varianta dokumentu',
    includedHeading: 'Součástí je',
    addonsHeading: 'Doplňky k hotovému dokumentu',
    annexLanguage: 'Jazyk vysvětlující přílohy',
    annexEnglish: 'Angličtina / English',
    annexUkrainian: 'Ukrajinština / Українська',
    annexNotice: 'Český text zůstává rozhodující. Příloha je vysvětlující, nikoli úřední překlad.',
    document: 'Dokument',
    selectedAddons: 'Vybrané doplňky',
    total: 'Celkem',
    secureNote: 'Platba probíhá bezpečně přes Stripe. Údaje karty se na naše servery nedostávají.',
    consentStart: 'Přijímám',
    terms: 'obchodní podmínky',
    consentMiddle: 'a beru na vědomí',
    privacy: 'zásady ochrany osobních údajů',
    consentDelivery: 'Výslovně souhlasím s okamžitým dodáním digitálního obsahu před uplynutím lhůty pro odstoupení a beru na vědomí, že jeho úplným dodáním',
    consentLoss: 'ztrácím právo na odstoupení od smlouvy',
    consentLegal: 'dle § 1837 písm. l) OZ.',
    emailInvalid: 'Zadejte platný e-mail pro doručení dokumentu.',
    consentRequired: 'Potvrďte prosím souhlas se zpracováním osobních údajů.',
    processing: 'Přesměrování na platbu…',
    // § 1826a odst. 2 OZ: tlačítko musí jednoznačně říkat, že objednávka zavazuje k platbě.
    payCta: 'Objednávka zavazující k platbě',
    footerSecure: '🔒 Zabezpečená platba přes Stripe · PDF ke stažení ihned',
    priceFinal: 'Cena je konečná. Prodávající není plátcem DPH.',
    seller: 'Prodávající',
    companyHint: 'Nakupujete na firmu? IČO a název firmy vyplníte na platební stránce Stripe.',
  },
  en: {
    close: 'Close',
    readyTitle: 'Your document is ready',
    readySubtitle: 'Unlock access to the full PDF document',
    unlockHeading: 'Unlock document',
    paidDescription: 'Enter the delivery email, review the order and confirm the terms before payment.',
    unlockReady: 'Your document is assembled and ready to download. Choose a version and complete payment.',
    unlockEmpty: 'Complete the remaining form details and choose a document version.',
    tierHeading: 'Document version',
    includedHeading: 'Included',
    addonsHeading: 'Add-ons for your completed document',
    annexLanguage: 'Language of the explanatory annex',
    annexEnglish: 'English',
    annexUkrainian: 'Ukrainian / Українська',
    annexNotice: 'The Czech text remains authoritative. The annex is explanatory, not an official translation.',
    document: 'Document',
    selectedAddons: 'Selected add-ons',
    total: 'Total',
    secureNote: 'Payment is processed securely by Stripe. Card details never reach our servers.',
    consentStart: 'I accept the',
    terms: 'Terms',
    consentMiddle: 'and acknowledge the',
    privacy: 'Privacy Policy',
    consentDelivery: 'I expressly consent to immediate delivery of digital content before the withdrawal period expires and acknowledge that, once fully delivered, I',
    consentLoss: 'lose my right of withdrawal',
    consentLegal: 'under Section 1837(l) of the Czech Civil Code.',
    emailInvalid: 'Enter a valid delivery email.',
    consentRequired: 'Please confirm your consent to the processing of personal data.',
    processing: 'Redirecting to payment…',
    payCta: 'Order with obligation to pay',
    footerSecure: '🔒 Secure payment via Stripe · PDF available immediately',
    priceFinal: 'The price is final. The seller is not registered for VAT.',
    seller: 'Seller',
    companyHint: 'Buying for a company? Enter the company ID (IČO) and name on the Stripe payment page.',
  },
  ua: {
    close: 'Закрити',
    readyTitle: 'Ваш документ готовий',
    readySubtitle: 'Відкрийте доступ до повного PDF-документа',
    unlockHeading: 'Відкрити документ',
    paidDescription: 'Введіть email для доставки, перевірте замовлення та підтвердьте умови перед оплатою.',
    unlockReady: 'Ваш документ сформовано й підготовлено до завантаження. Виберіть версію та завершіть оплату.',
    unlockEmpty: 'Заповніть решту даних у формі та виберіть версію документа.',
    tierHeading: 'Версія документа',
    includedHeading: 'Включено',
    addonsHeading: 'Доповнення до готового документа',
    annexLanguage: 'Мова пояснювального додатка',
    annexEnglish: 'Англійська / English',
    annexUkrainian: 'Українська',
    annexNotice: 'Чеський текст залишається визначальним. Додаток є пояснювальним, а не офіційним перекладом.',
    document: 'Документ',
    selectedAddons: 'Вибрані доповнення',
    total: 'Разом',
    secureNote: 'Платіж безпечно обробляє Stripe. Дані картки не надходять на наші сервери.',
    consentStart: 'Я приймаю',
    terms: 'Умови',
    consentMiddle: 'і ознайомився(-лася) з',
    privacy: 'Політикою конфіденційності',
    consentDelivery: 'Я прямо погоджуюся на негайне надання цифрового вмісту до закінчення строку на відмову та підтверджую, що після повного надання',
    consentLoss: 'втрачаю право на відмову від договору',
    consentLegal: 'відповідно до § 1837 літ. l) Цивільного кодексу Чехії.',
    emailInvalid: 'Введіть дійсну email-адресу для доставки.',
    consentRequired: 'Підтвердьте згоду на обробку персональних даних.',
    processing: 'Перенаправляємо до оплати…',
    payCta: 'Замовлення з обов’язком оплати',
    footerSecure: '🔒 Безпечна оплата через Stripe · PDF доступний одразу',
    priceFinal: 'Ціна остаточна. Продавець не є платником ПДВ.',
    seller: 'Продавець',
    companyHint: 'Купуєте для компанії? IČO та назву компанії введете на платіжній сторінці Stripe.',
  },
};

interface PaymentModalProps {
  sections: Section[];
  title: string;
  tier: 'basic' | 'complete';
  onTierChange: (tier: 'basic' | 'complete') => void;
  packageKey?: string | null;
  contractType: string;
  lang?: string;
  paymentCopy?: LeaseFormUi['paymentModal'];
  onPay: (addOns: CheckoutAddonKey[], authorization: CheckoutAuthorization) => void;
  monetizationPolicy?: PublicMonetizationPolicy | null;
  onFreeGenerate?: (authorization: CheckoutAuthorization) => void;
  isProcessing: boolean;
  onClose: () => void;
}

export default function PaymentModal({
  sections,
  title,
  tier,
  onTierChange,
  packageKey,
  contractType,
  lang,
  paymentCopy,
  onPay,
  monetizationPolicy,
  onFreeGenerate,
  isProcessing,
  onClose,
}: PaymentModalProps) {
  const pathname = usePathname();
  const [gdprConsent, setGdprConsent] = useState(false);
  const [checkoutDraft, setCheckoutDraft, checkoutDraftReady] = useBuilderDraft({
    deliveryEmail: '',
    selectedAddOns: [] as CheckoutAddonKey[],
    annexLanguage: (normalizeLocale(lang) === 'ua' ? 'ua' : 'en') as 'en' | 'ua',
  }, 'checkout');
  const { deliveryEmail, selectedAddOns, annexLanguage } = checkoutDraft;
  const modalOpenTrackedRef = useRef(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const packageConfig = getThematicPackageConfig(packageKey);
  const locale = normalizeLocale(lang);
  const genericCopy = GENERIC_PAYMENT_COPY[locale];
  const freeCopy = getFreeBasicPdfCopy(locale);
  const isFreeBasic = !packageConfig
    && tier === 'basic'
    && monetizationPolicy?.mode === 'free_experiment'
    && Boolean(onFreeGenerate);
  const copy = paymentCopy;
  const includedItems = isFreeBasic
    ? freeCopy.includedItems
    : getEffectiveIncludedItems(contractType, tier, packageKey, locale);
  const availableAddOns = isFreeBasic
    ? []
    : getAvailableCheckoutAddons(contractType, tier, packageKey, locale);
  const availableAddonKeys = new Set(availableAddOns.map((addon) => addon.key));
  const validSelectedAddOns = selectedAddOns.filter((key) => availableAddonKeys.has(key));
  const selectedAddonItems = getCheckoutAddonIncludedItems(validSelectedAddOns, locale);
  const localizedPackage = packageConfig
    ? getLocalizedPackagePresentation(packageConfig.key, locale)
    : null;
  const basePriceCzk = isFreeBasic
    ? 0
    : packageConfig
    ? packageConfig.priceCzk
    : PRICING_TIER_CONFIG[tier].priceCzk;
  const addonsTotalCzk = getCheckoutAddonsTotalCzk(validSelectedAddOns);
  const totalPriceCzk = basePriceCzk + addonsTotalCzk;
  const checkoutPrice = isFreeBasic ? freeCopy.priceLabel : `${totalPriceCzk.toLocaleString('cs-CZ')} Kč`;
  const validAddOnKeys = validSelectedAddOns.join(',');
  const analyticsDefaults = getAnalyticsDefaultsForPathname(pathname ?? '/');
  const priceBand = isFreeBasic ? undefined : getEffectivePriceBand(tier, packageConfig?.key);
  // Přílohy balíčků nejsou přeložené; u cizojazyčného nákupu to musí zaznít
  // přímo u balíčku, ne jen v obecném právním upozornění pod formulářem.
  const packageAppendixNotice = getPackageAppendixNotice(locale);
  const closeModal = (reason: 'button' | 'backdrop' | 'escape') => {
    trackEvent('builder_checkout_modal_closed', {
      ...analyticsDefaults,
      source: 'checkout_modal',
      surface: 'checkout_modal',
      contract_type: analyticsDefaults.contract_type,
      tier,
      package_key: packageConfig?.key,
      price_band: priceBand,
      add_on_keys: validAddOnKeys,
      addons_total_czk: addonsTotalCzk,
      base_price_czk: basePriceCzk,
      total_price_czk: totalPriceCzk,
      selected_addons_count: validSelectedAddOns.length,
      cta_type: reason,
    });
    onClose();
  };

  // Klávesnice: Escape + uzamčení fokusu uvnitř modalu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length > 0) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        return;
      }

      if (e.key !== 'Escape') return;

      trackEvent('builder_checkout_modal_closed', {
        ...analyticsDefaults,
        source: 'checkout_modal',
        surface: 'checkout_modal',
        contract_type: analyticsDefaults.contract_type,
        tier,
        package_key: packageConfig?.key,
        price_band: priceBand,
        add_on_keys: validAddOnKeys,
        addons_total_czk: addonsTotalCzk,
        base_price_czk: basePriceCzk,
        total_price_czk: totalPriceCzk,
        selected_addons_count: validSelectedAddOns.length,
        cta_type: 'escape',
      });
      onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    addonsTotalCzk,
    analyticsDefaults,
    basePriceCzk,
    onClose,
    packageConfig?.key,
    priceBand,
    tier,
    totalPriceCzk,
    validAddOnKeys,
    validSelectedAddOns.length,
  ]);

  useEffect(() => {
    previousActiveElementRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(
      () => modalRef.current?.focus({ preventScroll: true }),
      0,
    );
    return () => {
      window.clearTimeout(focusTimer);
      previousActiveElementRef.current?.focus();
    };
  }, []);

  // Zamezit scrollu pod modalem
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  useEffect(() => {
    const recordOpen = () => {
      if (modalOpenTrackedRef.current || !checkoutDraftReady) return;
      modalOpenTrackedRef.current = trackEvent('builder_checkout_modal_open', {
        ...analyticsDefaults,
        source: 'builder',
        surface: 'checkout_modal',
        contract_type: analyticsDefaults.contract_type,
        tier,
        package_key: packageConfig?.key,
        price_band: priceBand,
        add_on_keys: validAddOnKeys,
        addons_total_czk: addonsTotalCzk,
        base_price_czk: basePriceCzk,
        total_price_czk: totalPriceCzk,
        selected_addons_count: validSelectedAddOns.length,
        monetization_mode: isFreeBasic ? 'free_experiment' : 'paid',
        experiment_id: monetizationPolicy?.experimentId ?? undefined,
        variant: monetizationPolicy?.variant ?? PRICE_REVEAL_VARIANT,
      });
      if (modalOpenTrackedRef.current && monetizationPolicy?.mode === 'free_experiment') {
        trackEvent('premium_offer_viewed', {
          ...analyticsDefaults,
          source: 'checkout_modal',
          surface: 'tier_selector',
          contract_type: analyticsDefaults.contract_type,
          tier: 'complete',
          previous_tier: 'basic',
          monetization_mode: 'free_experiment',
          experiment_id: monetizationPolicy.experimentId ?? undefined,
          variant: monetizationPolicy.variant ?? undefined,
        });
      }
    };
    recordOpen();
    return subscribeToProductAnalyticsConsent(recordOpen);
  }, [
    addonsTotalCzk,
    analyticsDefaults,
    basePriceCzk,
    isFreeBasic,
    checkoutDraftReady,
    monetizationPolicy?.experimentId,
    monetizationPolicy?.mode,
    monetizationPolicy?.variant,
    packageConfig?.key,
    priceBand,
    tier,
    totalPriceCzk,
    validAddOnKeys,
    validSelectedAddOns.length,
  ]);

  const instantDownloadNote =
    locale === 'en'
      ? 'PDF will be available immediately after payment. No registration and no subscription.'
      : locale === 'ua'
        ? 'PDF буде доступний одразу після оплати. Без реєстрації та без підписки.'
        : 'PDF bude dostupné ihned po zaplacení. Bez registrace a bez předplatného.';

  const toggleAddOn = (key: CheckoutAddonKey) => {
    const wasSelected = selectedAddOns.includes(key);
    const next = wasSelected
      ? selectedAddOns.filter((item) => item !== key)
      : [...selectedAddOns, key];
    const nextValid = next.filter((item) => availableAddonKeys.has(item));
    const nextAddonsTotalCzk = getCheckoutAddonsTotalCzk(nextValid);

    trackEvent(wasSelected ? 'checkout_addon_removed' : 'checkout_addon_selected', {
      ...analyticsDefaults,
      source: 'checkout_modal',
      surface: 'checkout_modal',
      contract_type: analyticsDefaults.contract_type,
      tier,
      package_key: packageConfig?.key,
      price_band: priceBand,
      add_on_key: key,
      add_on_price_czk: CHECKOUT_ADDON_CONFIG[key].priceCzk,
      add_on_keys: nextValid.join(','),
      addons_total_czk: nextAddonsTotalCzk,
      base_price_czk: basePriceCzk,
      total_price_czk: basePriceCzk + nextAddonsTotalCzk,
      selected_addons_count: nextValid.length,
    });

    setCheckoutDraft((current) => ({ ...current, selectedAddOns: next }));
  };

  const today = new Date().toLocaleDateString(
    locale === 'en' ? 'en-GB' : locale === 'ua' ? 'uk-UA' : 'cs-CZ',
    { day: '2-digit', month: '2-digit', year: 'numeric' },
  );
  const hasSections = sections.length > 0;

  return (
    <div
      ref={modalRef}
      data-testid="lease-checkout-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
      aria-describedby="checkout-modal-description"
      tabIndex={-1}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ background: 'rgba(5, 8, 15, 0.92)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) closeModal('backdrop'); }}
    >
      <div className="relative flex w-full max-w-5xl rounded-[2rem] overflow-hidden ring-1 ring-white/10 shadow-[0_40px_120px_rgba(0,0,0,0.8)] max-h-[92vh]">

        {/* Zavřít */}
        <button
          onClick={() => closeModal('button')}
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-slate-300 hover:bg-white/[0.12] hover:text-white transition"
          aria-label={copy?.close ?? genericCopy.close}
        >
          ✕
        </button>

        {/* Levá strana — rozmazaný náhled */}
        <div className="relative hidden w-[55%] overflow-hidden md:block" style={{ background: '#0a0f1e' }}>
          {/* Náhled smlouvy */}
          <div
            className="h-full overflow-hidden"
            style={{ filter: 'blur(3px)', transform: 'scale(1.02)', opacity: 0.6 }}
          >
            <div className="p-6 h-full overflow-hidden">
              <div className="rounded-2xl overflow-hidden border border-[rgba(166,134,91,0.18)] bg-[#f5efe3]">
                <div className="border-b border-[#dccdae] px-6 py-5">
                  <div className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#9f7a40]">SmlouvaHned.cz</div>
                  <div className="mt-2 text-xl font-semibold tracking-[-0.03em] text-[#5e4827]">{title}</div>
                  <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[#8f7a59]">{today}</div>
                </div>
                <div className="space-y-5 px-6 py-6">
                  {hasSections ? (
                    sections.slice(0, 8).map((section, sectionIdx) => (
                      <div key={section.title}>
                        <div className="border-b border-[#e5d8bf] pb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#9f7a40]">
                          {section.title}
                        </div>
                        {sectionIdx === 0 ? (
                          <div className="mt-3 space-y-2">
                            {section.body.slice(0, 2).map((line, i) => {
                              const text = String(line ?? '').trim();
                              if (!text) return null;
                              return <p key={i} className="text-[12px] leading-6 text-[#4a3d2c]">{text}</p>;
                            })}
                          </div>
                        ) : (
                          <div className="mt-3 space-y-2" aria-hidden="true">
                            <div className="h-2.5 w-full rounded bg-[#dccdae]" />
                            <div className="h-2.5 w-5/6 rounded bg-[#e5d8bf]" />
                            <div className="h-2.5 w-4/6 rounded bg-[#e5d8bf]" />
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    // Placeholder pokud formulář prázdný
                    Array.from({ length: 6 }).map((_, i) => (
                      <div key={i}>
                        <div className="border-b border-[#e5d8bf] pb-2">
                          <div className="h-3 w-32 rounded bg-[#d4c4a0]" />
                        </div>
                        <div className="mt-3 space-y-2">
                          {Array.from({ length: 4 }).map((_, j) => (
                            <div key={j} className="h-3 rounded bg-[#e8dfc8]" style={{ width: `${70 + (j * 7) % 25}%` }} />
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Zamčený overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ background: 'linear-gradient(180deg, rgba(5,8,15,0.3) 0%, rgba(5,8,15,0.7) 60%, rgba(5,8,15,0.95) 100%)' }}>
            <div className="flex flex-col items-center gap-4 px-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#c9a852]/35 bg-[#c9a852]/10">
                <svg className="h-8 w-8 text-[#e8d092]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                </svg>
              </div>
              <div>
                <div className="text-lg font-black text-white">{copy?.readyTitle ?? genericCopy.readyTitle}</div>
                <div className="mt-1 text-sm text-slate-400">{copy?.readySubtitle ?? genericCopy.readySubtitle}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Pravá strana — platební panel */}
        <div className="flex w-full flex-col overflow-y-auto md:w-[45%]" style={{ background: '#0c1426', borderLeft: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex flex-1 flex-col p-7">

            {/* Hlavička */}
            <div className="mb-6">
              <div className="text-[11px] font-black uppercase tracking-[0.2em] text-[#e8d092]/85">{copy?.unlockHeading ?? genericCopy.unlockHeading}</div>
              <h2 id="checkout-modal-title" className="mt-2 text-2xl font-black leading-tight text-white">{title}</h2>
              <p id="checkout-modal-description" className="mt-2 text-sm leading-6 text-slate-400">
                {isFreeBasic
                  ? freeCopy.modalDescription
                  : genericCopy.paidDescription}
              </p>
              <p className="mt-2 text-sm text-slate-400">
                {isFreeBasic
                  ? freeCopy.modalSubtitle
                  : hasSections
                  ? (copy?.unlockSubtitleReady ?? genericCopy.unlockReady)
                  : (copy?.unlockSubtitleEmpty ?? genericCopy.unlockEmpty)}
              </p>
            </div>

            {/* Výběr varianty — pouze pokud není package */}
            {!packageConfig && (
              <div className="mb-5 space-y-2">
                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{copy?.tierHeading ?? genericCopy.tierHeading}</div>
                {(['basic', 'complete'] as const).map((t) => {
                  const cfg = PRICING_TIER_CONFIG[t];
                  const isSelected = tier === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        if (t === 'complete' && monetizationPolicy?.mode === 'free_experiment') {
                          trackEvent('premium_upgrade_clicked', {
                            ...analyticsDefaults,
                            source: 'checkout_modal',
                            surface: 'tier_selector',
                            contract_type: analyticsDefaults.contract_type,
                            tier: 'complete',
                            previous_tier: 'basic',
                            monetization_mode: 'free_experiment',
                            experiment_id: monetizationPolicy.experimentId ?? undefined,
                            variant: monetizationPolicy.variant ?? undefined,
                          });
                        }
                        onTierChange(t);
                      }}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? 'border-[#c9a852]/60 bg-[#c9a852]/[0.08] ring-1 ring-[#c9a852]/30'
                          : 'lg-card border-white/[0.1] hover:border-[#e8d092]/35'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${isSelected ? 'border-[#e8d092]' : 'border-slate-500'}`}>
                            {isSelected && <div className="h-2 w-2 rounded-full bg-[#e8d092]" />}
                          </div>
                          <span className="font-bold text-white text-sm">
                            {copy
                              ? t === 'basic'
                                ? copy.tierBasicTitle
                                : copy.tierCompleteTitle
                              : getLocalizedPricingTier(t, locale).title}
                          </span>
                          {getLocalizedPricingTier(t, locale).badge && (
                            <span className="rounded-full bg-[#c9a852]/15 px-2 py-0.5 text-[10px] font-bold text-[#e8d092]">
                              {getLocalizedPricingTier(t, locale).badge}
                            </span>
                          )}
                        </div>
                        <span className={`font-black text-base ${isSelected ? 'text-[#e8d092]' : 'text-slate-400'}`}>
                          {t === 'basic' && monetizationPolicy?.mode === 'free_experiment'
                            ? freeCopy.priceLabel
                            : cfg.priceLabel}
                        </span>
                      </div>
                      <p className="mt-1.5 pl-6 text-xs text-slate-400">
                        {copy
                          ? t === 'basic'
                            ? copy.tierBasicDesc
                            : copy.tierCompleteDesc
                          : getLocalizedPricingTier(t, locale).shortDescription}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Package info */}
            {packageConfig && (
              <div className="mb-5 rounded-2xl border border-[#c9a852]/25 bg-[#c9a852]/[0.06] p-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{localizedPackage?.title ?? packageConfig.title}</span>
                  <span className="font-black tabular-nums text-[#e8d092] text-xl">{packageConfig.priceLabel}</span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {localizedPackage?.checkoutDescription ?? packageConfig.checkoutDescription}
                </p>
                {packageAppendixNotice ? (
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    {packageAppendixNotice}
                  </p>
                ) : null}
              </div>
            )}

            {/* Co je součástí */}
            <div className="mb-5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
              <div className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">{copy?.includedHeading ?? genericCopy.includedHeading}</div>
              <ul className="space-y-1.5">
                {[...includedItems, ...selectedAddonItems].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-slate-300">
                    <span className="mt-0.5 text-[#c9a852] flex-shrink-0">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {availableAddOns.length > 0 && (
              <details className="group mb-5 lg-card rounded-2xl border border-white/[0.1] p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60">
                  <span>{genericCopy.addonsHeading} ({availableAddOns.length})</span>
                  <span className="text-xs text-slate-400 group-open:hidden" aria-hidden="true">+</span>
                  <span className="hidden text-xs text-slate-400 group-open:inline" aria-hidden="true">−</span>
                </summary>
                {validSelectedAddOns.length > 0 ? (
                  <p className="mt-2 text-xs text-amber-200">
                    {genericCopy.selectedAddons}: {validSelectedAddOns.length} · +{addonsTotalCzk.toLocaleString('cs-CZ')} Kč
                  </p>
                ) : null}
                <div className="mt-4 space-y-2">
                {availableAddOns.map((addon) => {
                  const isSelected = selectedAddOns.includes(addon.key);
                  return (
                    <button
                      key={addon.key}
                      type="button"
                      onClick={() => toggleAddOn(addon.key)}
                      className={`w-full rounded-2xl border p-4 text-left transition ${
                        isSelected
                          ? 'border-[#c9a852]/60 bg-[#c9a852]/[0.08] ring-1 ring-[#c9a852]/30'
                          : 'lg-card border-white/[0.1] hover:border-[#e8d092]/35'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md border ${
                              isSelected ? 'border-[#e8d092] bg-[#e8d092] text-[#0a0c12]' : 'border-slate-500 text-transparent'
                            }`}
                            aria-hidden="true"
                          >
                            ✓
                          </span>
                          <span>
                            <span className="block text-sm font-bold text-white">
                              {addon.title}
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-slate-400">
                              {addon.description}
                            </span>
                          </span>
                        </div>
                        <span className={`flex-shrink-0 text-sm font-black ${isSelected ? 'text-[#e8d092]' : 'text-slate-400'}`}>
                          {CHECKOUT_ADDON_CONFIG[addon.key].priceLabel}
                        </span>
                      </div>
                    </button>
                  );
                })}
                {validSelectedAddOns.includes('bilingual_annex') ? (
                  <label className="block rounded-2xl border border-sky-400/20 bg-sky-400/8 p-4">
                    <span className="block text-[10px] font-black uppercase tracking-widest text-sky-200/80">
                      {genericCopy.annexLanguage}
                    </span>
                    <select
                      data-testid="checkout-annex-language"
                      value={annexLanguage}
                      onChange={(event) => setCheckoutDraft((current) => ({ ...current, annexLanguage: event.target.value as 'en' | 'ua' }))}
                      className="mt-2 w-full rounded-xl border border-sky-300/20 lg-field px-3 py-2.5 text-sm text-white outline-none focus:border-sky-300/60"
                    >
                      <option value="en">{genericCopy.annexEnglish}</option>
                      <option value="ua">{genericCopy.annexUkrainian}</option>
                    </select>
                    <span className="mt-2 block text-xs leading-relaxed text-sky-100/70">
                      {genericCopy.annexNotice}
                    </span>
                  </label>
                ) : null}
                </div>
              </details>
            )}

            <div className="mb-5 lg-card rounded-xl border border-white/[0.1] px-4 py-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">{genericCopy.document}</span>
                <span className="font-semibold text-white">{basePriceCzk.toLocaleString('cs-CZ')} Kč</span>
              </div>
              {addonsTotalCzk > 0 ? (
                <div className="mt-1 flex items-center justify-between text-sm">
                  <span className="text-slate-400">{genericCopy.selectedAddons}</span>
                  <span className="font-semibold text-white">+{addonsTotalCzk.toLocaleString('cs-CZ')} Kč</span>
                </div>
              ) : null}
              <div className="mt-3 flex items-center justify-between border-t border-white/8 pt-3">
                <span className="text-xs font-black uppercase tracking-widest text-slate-400">{genericCopy.total}</span>
                <span className="text-xl font-black tabular-nums text-[#e8d092]">{checkoutPrice}</span>
              </div>
              {!isFreeBasic ? (
                <p data-testid="checkout-price-final" className="mt-2 text-[11px] leading-5 text-slate-400">
                  {genericCopy.priceFinal}
                </p>
              ) : null}
              <p data-testid="checkout-seller" className="mt-1 text-[11px] leading-5 text-slate-400">
                {genericCopy.seller}: {SELLER_IDENTIFICATION}
              </p>
            </div>

            {locale !== 'cs' && (
              <div className="mb-5 rounded-xl border border-sky-400/20 bg-sky-400/10 px-4 py-3 text-xs leading-6 text-sky-100">
                {LEGAL_NOTICE[locale]}
              </div>
            )}

            <div className="mb-5 rounded-xl border border-emerald-400/15 bg-emerald-400/8 px-4 py-3 text-xs leading-6 text-emerald-100">
              {isFreeBasic
                ? freeCopy.modalSecure
                : (copy?.secureNote ?? genericCopy.secureNote)}
              <span className="block text-emerald-100/80">
                {isFreeBasic ? freeCopy.modalPremium : instantDownloadNote}
              </span>
            </div>

            <div className="mt-auto space-y-4">
              {!isFreeBasic ? <div>
                <label htmlFor="checkout-delivery-email" className="mb-2 block text-xs font-bold text-slate-300">
                  {locale === 'en'
                    ? 'Email for document delivery'
                    : locale === 'ua'
                      ? 'Email для доставки документа'
                      : 'E-mail pro doručení dokumentu'}
                </label>
                <input
                  ref={emailInputRef}
                  id="checkout-delivery-email"
                  data-testid="checkout-delivery-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={deliveryEmail}
                  onChange={(event) => setCheckoutDraft((current) => ({ ...current, deliveryEmail: event.target.value }))}
                  className="w-full rounded-xl border border-white/10 lg-field px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-[#e8d092]/70 focus:ring-2 focus:ring-[#e8d092]/20"
                  placeholder={locale === 'cs' ? 'vas@email.cz' : 'you@email.com'}
                />
                <p className="mt-1.5 text-[11px] leading-5 text-slate-400">
                  {locale === 'en'
                    ? 'The download link and customer-zone access will be sent only to this address.'
                    : locale === 'ua'
                      ? 'Посилання для завантаження та доступ до кабінету буде надіслано лише на цю адресу.'
                      : 'Odkaz ke stažení a přístup do zákaznické zóny odešleme pouze na tuto adresu.'}
                </p>
              </div> : null}

              {/* Souhlas s OP + vzdání se odstoupení */}
              <label className="flex cursor-pointer items-start gap-3 group">
                <input
                  type="checkbox"
                  data-testid="lease-checkout-consent"
                  checked={gdprConsent}
                  onChange={(e) => setGdprConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 flex-shrink-0 accent-[#c9a852]"
                />
                <span className="text-xs leading-relaxed text-slate-400 group-hover:text-slate-300 transition">
                  {copy?.consentLabel ? (
                    <>
                      {copy.consentLabel}{' '}
                      <a href={termsHref(locale)} target="_blank" rel="noopener noreferrer" className="text-[#e8d092] underline hover:text-[#f4e4b8]">
                        {locale === 'en' ? 'Terms' : locale === 'ua' ? 'Умови' : 'Obchodní podmínky'}
                      </a>
                      {' · '}
                      <a href={privacyHref(locale)} target="_blank" rel="noopener noreferrer" className="text-[#e8d092] underline hover:text-[#f4e4b8]">
                        {locale === 'en' ? 'Privacy Policy' : locale === 'ua' ? 'Політика конфіденційності' : 'Ochrana osobních údajů'}
                      </a>
                    </>
                  ) : (
                    <>
                      {genericCopy.consentStart}{' '}
                      <a href={termsHref(locale)} target="_blank" rel="noopener noreferrer" className="text-[#e8d092] underline hover:text-[#f4e4b8]">{genericCopy.terms}</a>
                      {' '}{genericCopy.consentMiddle}{' '}
                      <a href={privacyHref(locale)} target="_blank" rel="noopener noreferrer" className="text-[#e8d092] underline hover:text-[#f4e4b8]">{genericCopy.privacy}</a>.{' '}
                      {genericCopy.consentDelivery}{' '}
                      <strong className="text-slate-300">{genericCopy.consentLoss}</strong>{' '}
                      {genericCopy.consentLegal}
                    </>
                  )}
                </span>
              </label>

              {/* Platební tlačítko */}
              <button
                type="button"
                data-testid="lease-checkout-pay"
                onClick={() => {
                  const normalizedEmail = deliveryEmail.trim().toLowerCase();
                  if (!isFreeBasic && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
                    alert(
                      genericCopy.emailInvalid,
                    );
                    emailInputRef.current?.focus();
                    return;
                  }
                  if (!gdprConsent) {
                    trackEvent('builder_checkout_consent_missing', {
                      ...analyticsDefaults,
                      source: 'checkout_modal',
                      surface: 'checkout_modal',
                      contract_type: analyticsDefaults.contract_type,
                      tier,
                      package_key: packageConfig?.key,
                      price_band: priceBand,
                      add_on_keys: validAddOnKeys,
                      addons_total_czk: addonsTotalCzk,
                      base_price_czk: basePriceCzk,
                      total_price_czk: totalPriceCzk,
                      selected_addons_count: validSelectedAddOns.length,
                      cta_type: isFreeBasic ? 'free_without_consent' : 'pay_without_consent',
                      monetization_mode: isFreeBasic ? 'free_experiment' : 'paid',
                      experiment_id: monetizationPolicy?.experimentId ?? undefined,
                      variant: monetizationPolicy?.variant ?? undefined,
                    });
                    alert(copy?.gdprRequired ?? genericCopy.consentRequired);
                    return;
                  }
                  const authorization = createCheckoutAuthorization(
                    normalizedEmail,
                    validSelectedAddOns.includes('bilingual_annex') ? annexLanguage : undefined,
                  );
                  if (isFreeBasic && onFreeGenerate) {
                    onFreeGenerate(authorization);
                    return;
                  }
                  trackEvent('builder_checkout_clicked', {
                    variant: PRICE_REVEAL_VARIANT,
                    ...analyticsDefaults,
                    source: 'checkout_modal',
                    surface: 'checkout_modal',
                    contract_type: analyticsDefaults.contract_type,
                    tier,
                    package_key: packageConfig?.key,
                    price_band: priceBand,
                    add_on_keys: validAddOnKeys,
                    addons_total_czk: addonsTotalCzk,
                    base_price_czk: basePriceCzk,
                    total_price_czk: totalPriceCzk,
                    selected_addons_count: validSelectedAddOns.length,
                    monetization_mode: 'paid',
                  });
                  onPay(
                    validSelectedAddOns,
                    authorization,
                  );
                }}
                disabled={isProcessing}
                className="w-full py-5 bg-gradient-to-r from-[#b38d44] via-[#c9a852] to-[#e8d092] text-[#0a0c12] font-black text-base rounded-full hover:brightness-[1.06] transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_14px_36px_-12px_rgba(201,168,82,0.55)] active:scale-[0.98] uppercase tracking-tight disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5 border-2 border-black/40 border-t-black rounded-full animate-spin" />
                    {isFreeBasic ? freeCopy.processing : (copy?.processing ?? genericCopy.processing)}
                  </span>
                ) : (
                  isFreeBasic
                    ? freeCopy.generateCta
                    : `${copy?.payCtaWithPrice ?? genericCopy.payCta} — ${checkoutPrice} →`
                )}
              </button>

              <p className="text-center text-[11px] text-slate-400">
                {isFreeBasic
                  ? freeCopy.footerSecure
                  : (copy?.footerSecure ?? genericCopy.footerSecure)}
              </p>
              {!isFreeBasic ? (
                <p className="text-center text-[11px] leading-5 text-slate-400">
                  {genericCopy.companyHint}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
