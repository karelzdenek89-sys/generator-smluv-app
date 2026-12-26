'use client';

import { useState, useEffect, useRef } from 'react';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import { PRICE_REVEAL_VARIANT } from '@/lib/price-reveal-copy';
import { usePathname } from 'next/navigation';
import { Check, X } from 'lucide-react';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { builderCheckboxClass } from '@/app/components/BuilderFormParts';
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
  paidDescription: string;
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
  priceFinal: string;
  seller: string;
  companyHint: string;
}> = {
  cs: {
    close: 'Zavřít',
    readyTitle: 'Váš dokument je připraven',
    readySubtitle: 'Odemkněte přístup k plnému PDF dokumentu',
    paidDescription: 'Zadejte doručovací e-mail, zkontrolujte objednávku a před platbou potvrďte podmínky.',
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
    consentRequired: 'Zaškrtněte prosím souhlas, bez něj nelze objednávku odeslat.',
    processing: 'Přesměrování na platbu…',
    // § 1826a odst. 2 OZ: tlačítko musí jednoznačně říkat, že objednávka zavazuje k platbě.
    payCta: 'Objednávka zavazující k platbě',
    priceFinal: 'Cena je konečná. Prodávající není plátcem DPH.',
    seller: 'Prodávající',
    companyHint: 'Nakupujete na firmu? IČO a název firmy vyplníte na platební stránce Stripe.',
  },
  en: {
    close: 'Close',
    readyTitle: 'Your document is ready',
    readySubtitle: 'Unlock access to the full PDF document',
    paidDescription: 'Enter the delivery email, review the order and confirm the terms before payment.',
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
    consentRequired: 'Please tick the consent box. The order cannot be sent without it.',
    processing: 'Redirecting to payment…',
    payCta: 'Order with obligation to pay',
    priceFinal: 'The price is final. The seller is not registered for VAT.',
    seller: 'Seller',
    companyHint: 'Buying for a company? Enter the company ID (IČO) and name on the Stripe payment page.',
  },
  ua: {
    close: 'Закрити',
    readyTitle: 'Ваш документ готовий',
    readySubtitle: 'Відкрийте доступ до повного PDF-документа',
    paidDescription: 'Введіть email для доставки, перевірте замовлення та підтвердьте умови перед оплатою.',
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
    consentRequired: 'Позначте згоду: без неї замовлення не можна надіслати.',
    processing: 'Перенаправляємо до оплати…',
    payCta: 'Замовлення з обов’язком оплати',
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
  /** Vyplněný formulář: podle něj okno upozorní, co základní dokument neobsahuje. */
  contractData: object;
  /** Chyba při zakládání platby. */
  error?: string | null;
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
  contractData,
  error,
  isProcessing,
  onClose,
}: PaymentModalProps) {
  const pathname = usePathname();
  const [gdprConsent, setGdprConsent] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const consentInputRef = useRef<HTMLInputElement>(null);
  const payButtonRef = useRef<HTMLButtonElement>(null);
  const closeModalRef = useRef<(reason: 'escape' | 'back') => boolean>(() => false);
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
  const closeModal = (reason: 'button' | 'backdrop' | 'escape' | 'back') => {
    // Odeslaná objednávka už míří na platební bránu, okno proto drží otevřené.
    if (isProcessing) return false;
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
    return true;
  };

  // Klávesnice: Escape + uzamčení fokusu uvnitř modalu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && modalRef.current) {
        const focusable = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), summary, input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        // Safari při Tab přeskakuje odkazy a vypnuté tlačítko fokus ztratí,
        // proto se po prvcích chodí výslovně a fokus okno nikdy neopustí.
        e.preventDefault();
        if (focusable.length === 0) return;
        const step = e.shiftKey ? -1 : 1;
        let index = focusable.indexOf(document.activeElement as HTMLElement);
        if (index < 0 && e.shiftKey) index = 0;
        // Prvky ve sbalených doplňcích fokus nepřijmou; jde se dál, dokud ho některý nevezme.
        for (let tries = 0; tries < focusable.length; tries += 1) {
          index = (index + step + focusable.length) % focusable.length;
          focusable[index].focus();
          if (document.activeElement === focusable[index]) break;
        }
        return;
      }

      if (e.key === 'Escape') closeModalRef.current('escape');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    previousActiveElementRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(
      () => modalRef.current?.focus({ preventScroll: true }),
      0,
    );
    return () => {
      window.clearTimeout(focusTimer);
      // Safari po klepnutí tlačítko nezaostří, proto se fokus vrací na něj výslovně.
      const previous = previousActiveElementRef.current;
      const target = previous?.matches('button, a[href], input, select, textarea')
        ? previous
        : document.querySelector<HTMLElement>('[data-builder-generate]');
      target?.focus({ preventScroll: true });
    };
  }, []);

  // Odesílání tlačítko vypne a fokus z něj spadne; po chybě se na něj vrátí.
  useEffect(() => {
    if (error) payButtonRef.current?.focus({ preventScroll: true });
  }, [error]);

  useEffect(() => {
    closeModalRef.current = closeModal;
  });

  // Tlačítko Zpět v prohlížeči zavře okno, místo aby opustilo rozepsaný formulář.
  useEffect(() => {
    let closedByBack = false;
    const holdHistory = () => {
      if (!window.history.state?.shCheckoutOpen) {
        window.history.pushState({ ...window.history.state, shCheckoutOpen: true }, '');
      }
    };
    const onPopState = () => {
      closedByBack = closeModalRef.current('back');
      if (!closedByBack) holdHistory();
    };
    // Návrat z brány může obnovit stránku i s otevřeným oknem, ale bez jeho záznamu.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) holdHistory();
    };
    const timer = window.setTimeout(() => {
      holdHistory();
      window.addEventListener('popstate', onPopState);
      window.addEventListener('pageshow', onPageShow);
    }, 0);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pageshow', onPageShow);
      if (!closedByBack && window.history.state?.shCheckoutOpen) window.history.back();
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
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-navy-deep/90 p-3 sm:p-6"
      onClick={(e) => { if (e.target === e.currentTarget) closeModal('backdrop'); }}
    >
      <div className="lg-panel relative flex max-h-[94dvh] w-full max-w-5xl overflow-hidden rounded-2xl">

        {/* Zavřít */}
        <button
          type="button"
          onClick={() => closeModal('button')}
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-navy-raised text-sand transition-colors hover:bg-navy-high hover:text-cream"
          aria-label={copy?.close ?? genericCopy.close}
        >
          <X size={20} aria-hidden="true" />
        </button>

        {/* Levá strana — ukázka dokumentu na papíře */}
        <div className="hidden w-[46%] flex-col overflow-hidden border-r border-[var(--line)] bg-navy-deep p-8 pb-0 md:flex">
          <p className="text-lg font-semibold text-cream">{copy?.readyTitle ?? genericCopy.readyTitle}</p>
          <p className="mt-1 text-sm leading-6 text-sand-dim">{copy?.readySubtitle ?? genericCopy.readySubtitle}</p>
          <div className="mt-6 min-h-0 flex-1 overflow-hidden rounded-t-lg bg-cream p-8 text-navy-ink">
            <div className="flex items-baseline justify-between gap-4 text-xs">
              <span>SmlouvaHned.cz</span>
              <span className="tabular-nums">{today}</span>
            </div>
            <p className="mt-4 font-[family-name:var(--font-display-stack)] text-2xl leading-tight">{title}</p>
            <div className="mt-6 space-y-6">
              {hasSections ? (
                sections.slice(0, 8).map((section, sectionIdx) => (
                  <div key={section.title}>
                    <p className="border-b border-navy-ink/20 pb-2 text-sm font-semibold">{section.title}</p>
                    {sectionIdx === 0 ? (
                      <div className="mt-3 space-y-2">
                        {section.body.slice(0, 2).map((line, i) => {
                          const text = String(line ?? '').trim();
                          if (!text) return null;
                          return <p key={i} className="break-words text-sm leading-6">{text}</p>;
                        })}
                      </div>
                    ) : (
                      <PaperLines />
                    )}
                  </div>
                ))
              ) : (
                Array.from({ length: 6 }).map((_, i) => <PaperLines key={i} />)
              )}
            </div>
          </div>
        </div>

        {/* Pravá strana — platební panel */}
        <div className="flex w-full min-w-0 flex-col pt-14 md:w-[54%]">
          <div className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-5 pb-5 sm:px-8 sm:pb-8">

            {/* Hlavička */}
            <div className="mb-6">
              <h2 id="checkout-modal-title" className="text-[1.75rem] leading-tight">{title}</h2>
              <p id="checkout-modal-description" className="mt-2 text-sm leading-6 text-sand">
                {isFreeBasic
                  ? freeCopy.modalDescription
                  : genericCopy.paidDescription}
              </p>
              {isFreeBasic || !hasSections ? (
                <p className="mt-2 text-sm leading-6 text-sand-dim">
                  {isFreeBasic
                    ? freeCopy.modalSubtitle
                    : (copy?.unlockSubtitleEmpty ?? genericCopy.unlockEmpty)}
                </p>
              ) : null}
            </div>

            {/* Výběr varianty — pouze pokud není package */}
            {!packageConfig && (
              <div className="mb-6">
                <h3 className="mb-2 text-base">{copy?.tierHeading ?? genericCopy.tierHeading}</h3>
                <div className="rows">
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
                      aria-pressed={isSelected}
                      className="group flex w-full items-start gap-3 py-4 text-left"
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${isSelected ? 'border-gold' : 'border-sand-dim'}`}
                      >
                        {isSelected ? <span className="h-2.5 w-2.5 rounded-full bg-gold" /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-4 text-base font-semibold text-cream">
                          <span className="transition-colors group-hover:text-gold-light">
                            {copy
                              ? t === 'basic'
                                ? copy.tierBasicTitle
                                : copy.tierCompleteTitle
                              : getLocalizedPricingTier(t, locale).title}
                          </span>
                          <span className="shrink-0 tabular-nums">
                            {t === 'basic' && monetizationPolicy?.mode === 'free_experiment'
                              ? freeCopy.priceLabel
                              : cfg.priceLabel}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-sm leading-6 text-sand-dim">
                          {copy
                            ? t === 'basic'
                              ? copy.tierBasicDesc
                              : copy.tierCompleteDesc
                            : getLocalizedPricingTier(t, locale).shortDescription}
                        </span>
                      </span>
                    </button>
                  );
                })}
                </div>
              </div>
            )}

            {/* Package info */}
            {packageConfig && (
              <div className="mb-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-base font-semibold text-cream">
                  <span>{localizedPackage?.title ?? packageConfig.title}</span>
                  <span className="shrink-0 tabular-nums">{packageConfig.priceLabel}</span>
                </div>
                <p className="mt-1 text-sm leading-6 text-sand-dim">
                  {localizedPackage?.checkoutDescription ?? packageConfig.checkoutDescription}
                </p>
                {packageAppendixNotice ? (
                  <p className="mt-2 text-sm leading-6 text-sand-dim">
                    {packageAppendixNotice}
                  </p>
                ) : null}
              </div>
            )}

            <BasicTierNotice
              contractType={contractType}
              tier={tier}
              packageKey={packageConfig?.key}
              data={contractData}
              locale={locale}
              className="mb-6"
            />

            {/* Co je součástí */}
            <div className="mb-6">
              <h3 className="mb-2 text-base">{copy?.includedHeading ?? genericCopy.includedHeading}</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-sand marker:text-sand-dim">
                {[...includedItems, ...selectedAddonItems].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            {availableAddOns.length > 0 && (
              <details className="fold mb-6">
                <summary>
                  <span>
                    <span className="fold__title">{genericCopy.addonsHeading} ({availableAddOns.length})</span>
                    {validSelectedAddOns.length > 0 ? (
                      <span className="fold__hint">
                        {genericCopy.selectedAddons}: {validSelectedAddOns.length}, +{addonsTotalCzk.toLocaleString('cs-CZ')} Kč
                      </span>
                    ) : null}
                  </span>
                </summary>
                <div className="pb-6">
                <div className="rows">
                {availableAddOns.map((addon) => {
                  const isSelected = selectedAddOns.includes(addon.key);
                  return (
                    <button
                      key={addon.key}
                      type="button"
                      onClick={() => toggleAddOn(addon.key)}
                      aria-pressed={isSelected}
                      className="group flex w-full items-start gap-3 py-4 text-left"
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border ${
                          isSelected ? 'border-gold bg-gold text-navy-ink' : 'border-sand-dim text-transparent'
                        }`}
                      >
                        <Check size={14} strokeWidth={3} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-4 text-base font-semibold text-cream">
                          <span className="min-w-0 transition-colors group-hover:text-gold-light">{addon.title}</span>
                          <span className="shrink-0 tabular-nums">{CHECKOUT_ADDON_CONFIG[addon.key].priceLabel}</span>
                        </span>
                        <span className="mt-0.5 block text-sm leading-6 text-sand-dim">{addon.description}</span>
                      </span>
                    </button>
                  );
                })}
                </div>
                {validSelectedAddOns.includes('bilingual_annex') ? (
                  <label className="mt-4 block">
                    <span className="site-form-label">{genericCopy.annexLanguage}</span>
                    <select
                      data-testid="checkout-annex-language"
                      value={annexLanguage}
                      onChange={(event) => setCheckoutDraft((current) => ({ ...current, annexLanguage: event.target.value as 'en' | 'ua' }))}
                      className="site-input"
                    >
                      <option value="en">{genericCopy.annexEnglish}</option>
                      <option value="ua">{genericCopy.annexUkrainian}</option>
                    </select>
                    <span className="mt-1.5 block text-sm leading-6 text-sand-dim">{genericCopy.annexNotice}</span>
                  </label>
                ) : null}
                </div>
              </details>
            )}

            <div className="mb-6 border-t border-[var(--line-strong)] pt-4">
              {addonsTotalCzk > 0 ? (
                <div className="mb-3 space-y-1 text-sm leading-6 text-sand">
                  <div className="flex items-baseline justify-between gap-4">
                    <span>{genericCopy.document}</span>
                    <span className="tabular-nums">{basePriceCzk.toLocaleString('cs-CZ')} Kč</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <span>{genericCopy.selectedAddons}</span>
                    <span className="tabular-nums">+{addonsTotalCzk.toLocaleString('cs-CZ')} Kč</span>
                  </div>
                </div>
              ) : null}
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 font-semibold text-cream">
                <span className="text-base">{genericCopy.total}</span>
                <span className="text-2xl tabular-nums">{checkoutPrice}</span>
              </div>
              <div className="mt-2 text-xs leading-5 text-sand-dim">
                {!isFreeBasic ? (
                  <p data-testid="checkout-price-final">{genericCopy.priceFinal}</p>
                ) : null}
                <p data-testid="checkout-seller">{genericCopy.seller}: {SELLER_IDENTIFICATION}</p>
              </div>
            </div>

            <div className="mb-6 space-y-2 text-sm leading-6 text-sand-dim">
              <p>
                {isFreeBasic
                  ? freeCopy.modalSecure
                  : (copy?.secureNote ?? genericCopy.secureNote)}{' '}
                {isFreeBasic ? freeCopy.modalPremium : instantDownloadNote}
              </p>
              {locale !== 'cs' ? <p>{LEGAL_NOTICE[locale]}</p> : null}
            </div>

            <div className="mt-auto space-y-5">
              {!isFreeBasic ? <div>
                <label htmlFor="checkout-delivery-email" className="site-form-label">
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
                  onChange={(event) => {
                    setEmailError(false);
                    setCheckoutDraft((current) => ({ ...current, deliveryEmail: event.target.value }));
                  }}
                  aria-invalid={emailError ? true : undefined}
                  aria-describedby={emailError ? 'checkout-email-error checkout-email-hint' : 'checkout-email-hint'}
                  className="site-input"
                  placeholder={locale === 'cs' ? 'vas@email.cz' : 'you@email.com'}
                />
                {emailError ? (
                  <p id="checkout-email-error" role="alert" className="mt-1.5 text-sm leading-6 text-red-400">{genericCopy.emailInvalid}</p>
                ) : null}
                <p id="checkout-email-hint" className="mt-1.5 text-sm leading-6 text-sand-dim">
                  {locale === 'en'
                    ? 'The download link and customer-zone access will be sent only to this address.'
                    : locale === 'ua'
                      ? 'Посилання для завантаження та доступ до кабінету буде надіслано лише на цю адресу.'
                      : 'Odkaz ke stažení a přístup do zákaznické zóny odešleme pouze na tuto adresu.'}
                </p>
              </div> : null}

              {/* Souhlas s OP + vzdání se odstoupení */}
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  ref={consentInputRef}
                  type="checkbox"
                  data-testid="lease-checkout-consent"
                  checked={gdprConsent}
                  onChange={(e) => {
                    setConsentError(false);
                    setGdprConsent(e.target.checked);
                  }}
                  aria-invalid={consentError ? true : undefined}
                  aria-describedby={consentError ? 'checkout-consent-error' : undefined}
                  className={`${builderCheckboxClass} mt-0.5`}
                />
                <span className="min-w-0 text-sm leading-6 text-sand [overflow-wrap:anywhere]">
                  {copy?.consentLabel ? (
                    <>
                      {copy.consentLabel}{' '}
                      <a href={termsHref(locale)} target="_blank" rel="noopener noreferrer" className="link-gold-elegant">
                        {locale === 'en' ? 'Terms' : locale === 'ua' ? 'Умови' : 'Obchodní podmínky'}
                      </a>
                      {', '}
                      <a href={privacyHref(locale)} target="_blank" rel="noopener noreferrer" className="link-gold-elegant">
                        {locale === 'en' ? 'Privacy Policy' : locale === 'ua' ? 'Політика конфіденційності' : 'Ochrana osobních údajů'}
                      </a>
                    </>
                  ) : (
                    <>
                      {genericCopy.consentStart}{' '}
                      <a href={termsHref(locale)} target="_blank" rel="noopener noreferrer" className="link-gold-elegant">{genericCopy.terms}</a>
                      {' '}{genericCopy.consentMiddle}{' '}
                      <a href={privacyHref(locale)} target="_blank" rel="noopener noreferrer" className="link-gold-elegant">{genericCopy.privacy}</a>.{' '}
                      {genericCopy.consentDelivery}{' '}
                      <strong className="font-semibold text-cream">{genericCopy.consentLoss}</strong>{' '}
                      {genericCopy.consentLegal}
                    </>
                  )}
                </span>
              </label>

              {consentError ? (
                <p id="checkout-consent-error" role="alert" className="text-sm leading-6 text-red-400">
                  {copy?.gdprRequired ?? genericCopy.consentRequired}
                </p>
              ) : null}
              {error ? (
                <p role="alert" data-testid="checkout-payment-error" className="text-sm leading-6 text-red-400">{error}</p>
              ) : null}

              {/* Platební tlačítko */}
              <button
                ref={payButtonRef}
                type="button"
                data-testid="lease-checkout-pay"
                onClick={() => {
                  const normalizedEmail = deliveryEmail.trim().toLowerCase();
                  if (!isFreeBasic && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
                    setEmailError(true);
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
                    setConsentError(true);
                    consentInputRef.current?.focus();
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
                aria-busy={isProcessing}
                className="site-button-primary w-full"
              >
                {isProcessing ? (
                  <>
                    <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-navy-ink/30 border-t-navy-ink" />
                    {isFreeBasic ? freeCopy.processing : (copy?.processing ?? genericCopy.processing)}
                  </>
                ) : (
                  isFreeBasic
                    ? freeCopy.generateCta.replace(/\s*→$/, '')
                    : `${copy?.payCtaWithPrice ?? genericCopy.payCta} — ${checkoutPrice}`
                )}
              </button>

              {!isFreeBasic ? (
                <p className="text-sm leading-6 text-sand-dim">{genericCopy.companyHint}</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Zbytek textu na ukázce je jen naznačený. */
function PaperLines() {
  return (
    <div className="mt-3 space-y-2.5" aria-hidden="true">
      <div className="h-2 w-full rounded-[2px] bg-navy-ink/15" />
      <div className="h-2 w-5/6 rounded-[2px] bg-navy-ink/15" />
      <div className="h-2 w-4/6 rounded-[2px] bg-navy-ink/15" />
    </div>
  );
}
