'use client';

import { use, useEffect, useMemo, useRef, useState } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import Link from 'next/link';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import LeaseBuilderSeoSection from '@/app/components/seo/LeaseBuilderSeoSection';
import ContractPreview from '@/app/components/ContractPreview';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import PaymentModal from '@/app/components/LazyPaymentModal';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import { useBuilderLocale, useBuilderDocumentTitle } from '@/app/components/BuilderLocaleNotice';
import LocalizedBuilderShell from '@/app/components/LocalizedBuilderShell';
import {
  getBuilderLocaleFromSearchParams,
  type BuilderSearchParams,
} from '@/lib/locale';
import { getLeaseFormUi } from '@/lib/i18n/lease-form';
import {
  buildLeaseHandoverPreview,
  buildLeasePlainPreview,
  getContractPreviewLabels,
  isExpatLeaseLocale,
} from '@/lib/i18n/lease-preview';
import { getThematicPackageConfig } from '@/lib/packages';
import { getPackageAppendixNotice } from '@/lib/i18n/package-upsell';
import { isValidMoney } from '@/lib/money';
import BuilderUserRoleField from '@/app/components/partners/BuilderUserRoleField';
import type { PartnerUserRole } from '@/lib/partners/types';
import BuilderHeader from '@/app/components/BuilderHeader';
import { trackEvent } from '@/lib/analytics';
import type { buildLeasePreviewSections } from '@/lib/i18n/lease-preview-sections';

type LeaseFormData = {
  partnerUserRole: PartnerUserRole;
  landlordName: string;
  landlordId: string;
  landlordAddress: string;
  landlordOP: string;
  landlordEmail: string;
  landlordPhone: string;

  tenantName: string;
  tenantId: string;
  tenantAddress: string;
  tenantOP: string;
  tenantEmail: string;
  tenantPhone: string;

  flatAddress: string;
  flatLayout: string;
  flatArea: string;
  flatUnitNumber: string;
  ownershipSheet: string;
  cadastralArea: string;
  parcelNumber: string;
  floor: string;

  startDate: string;
  handoverDate: string;
  duration: 'fixed' | 'indefinite';
  endDate: string;

  rentAmount: string;
  utilityAmount: string;
  depositAmount: string;
  paymentDay: string;
  bankAccount: string;
  variableSymbol: string;
  utilitiesIncludedText: string;

  keysCount: string;
  electricityMeter: string;
  electricityMeterSerial: string;
  gasMeter: string;
  gasMeterSerial: string;
  waterMeter: string;
  waterMeterSerial: string;
  hotWaterMeter: string;
  hotWaterMeterSerial: string;
  equipmentList: string;
  knownDefects: string;

  allowPets: boolean;
  allowSmoking: boolean;
  allowAirbnb: boolean;
  strictPenalties: boolean;
  inspectionAllowed: boolean;
  maxOccupants: string;
  businessUseAllowed: boolean;
  includeInflationIndexation: boolean;
  lateVacatePenalty: string;

  notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

type RiskLevel = 'low' | 'medium' | 'high';

const inputClass = 'site-input';

const textareaClass = 'site-textarea';

const cardClass = 'builder-card p-6';

function RequiredLeaseLabel({ htmlFor, children }: { htmlFor: string; children: string }) {
  return (
    <label htmlFor={htmlFor} className="site-form-label">
      {children}<span aria-hidden="true" className="ml-1 text-amber-200">*</span>
    </label>
  );
}

function LeaseBuilderContent() {
  const [packageKeyFromUrl, setPackageKeyFromUrl] = useState<string | null>(null);
  const builderLocale = useBuilderLocale();
  const ui = useMemo(() => getLeaseFormUi(builderLocale), [builderLocale]);
  const packageConfig = getThematicPackageConfig(packageKeyFromUrl);
  // Přílohy balíčku jsou dnes pouze české — cizojazyčný zákazník to musí
  // vědět dřív, než vstoupí do placeného toku.
  const packageAppendixNotice = getPackageAppendixNotice(builderLocale);
  const isLandlordPackage = packageConfig?.key === 'landlord';

  useEffect(() => {
    setPackageKeyFromUrl(new URLSearchParams(window.location.search).get('package'));
  }, []);

  useBuilderDocumentTitle(builderLocale, {
    en: 'Rental agreement — online form | SmlouvaHned',
    ua: 'Договір оренди — онлайн-форма | SmlouvaHned',
  });

  const [formData, setFormData, draftReady] = useBuilderDraft<LeaseFormData>({
    partnerUserRole: 'unknown',
    landlordName: '',
    landlordId: '',
    landlordAddress: '',
    landlordOP: '',
    landlordEmail: '',
    landlordPhone: '',

    tenantName: '',
    tenantId: '',
    tenantAddress: '',
    tenantOP: '',
    tenantEmail: '',
    tenantPhone: '',

    flatAddress: '',
    flatLayout: '',
    flatArea: '',
    flatUnitNumber: '',
    ownershipSheet: '',
    cadastralArea: '',
    parcelNumber: '',
    floor: '',

    startDate: '',
    handoverDate: '',
    duration: 'fixed',
    endDate: '',

    rentAmount: '',
    utilityAmount: '',
    depositAmount: '',
    paymentDay: '15',
    bankAccount: '',
    variableSymbol: '',
    utilitiesIncludedText: '',

    keysCount: '2',
    electricityMeter: '',
    electricityMeterSerial: '',
    gasMeter: '',
    gasMeterSerial: '',
    waterMeter: '',
    waterMeterSerial: '',
    hotWaterMeter: '',
    hotWaterMeterSerial: '',
    equipmentList: '',
    knownDefects: '',

    allowPets: false,
    allowSmoking: false,
    allowAirbnb: false,
    strictPenalties: true,
    inspectionAllowed: true,
    maxOccupants: '2',
    businessUseAllowed: false,
    includeInflationIndexation: false,
    lateVacatePenalty: 'jednodenního nájemného',

    notaryUpsell: isLandlordPackage,
    tier: isLandlordPackage ? 'complete' : ('basic' as const),
    disputeResolution: 'court' as const,
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [buildPreviewSections, setBuildPreviewSections] = useState<typeof buildLeasePreviewSections>();
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [previewLoadFailed, setPreviewLoadFailed] = useState(false);
  const requiredReadyTracked = useRef(false);
  const [wideDisclosureLayout, setWideDisclosureLayout] = useState(false);
  const [handoverOpen, setHandoverOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 640px)');
    const syncLayout = () => setWideDisclosureLayout(media.matches);
    syncLayout();
    media.addEventListener('change', syncLayout);
    return () => media.removeEventListener('change', syncLayout);
  }, []);

  useEffect(() => {
    if (!isLandlordPackage) return;
    setFormData((prev) => ({
      ...prev,
      tier: 'complete',
      notaryUpsell: true,
    }));
  }, [isLandlordPackage]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: val,
    }));
  };

  const numbers = useMemo(() => {
    const rawRent = Number(formData.rentAmount) || 0;
    const rawUtils = Number(formData.utilityAmount) || 0;
    const rawDeposit = Number(formData.depositAmount) || 0;
    const rent = Math.max(0, rawRent);
    const utils = Math.max(0, rawUtils);
    const deposit = Math.max(0, rawDeposit);

    return {
      rent,
      utils,
      deposit,
      total: rent + utils,
      hasNegative:
        (formData.rentAmount.trim() !== '' && rawRent < 0) ||
        (formData.utilityAmount.trim() !== '' && rawUtils < 0) ||
        (formData.depositAmount.trim() !== '' && rawDeposit < 0),
    };
  }, [formData.rentAmount, formData.utilityAmount, formData.depositAmount]);

  const completion = useMemo(() => {
    const required = [
      Boolean(formData.landlordName.trim()),
      Boolean(formData.tenantName.trim()),
      Boolean(formData.flatAddress.trim()),
      isValidMoney(formData.rentAmount),
      Boolean(formData.startDate),
      ...(formData.duration === 'fixed' ? [Boolean(formData.endDate)] : []),
    ];
    return Math.round((required.filter(Boolean).length / required.length) * 100);
  }, [formData]);

  const requiredFieldsMissing = useMemo(() => {
    const missing: string[] = [];
    if (!formData.landlordName.trim()) missing.push(ui.validation.fields.landlordName);
    if (!formData.tenantName.trim()) missing.push(ui.validation.fields.tenantName);
    if (!formData.flatAddress.trim()) missing.push(ui.validation.fields.flatAddress);
    if (!isValidMoney(formData.rentAmount)) missing.push(ui.validation.fields.rentAmount);
    if (!formData.startDate) missing.push(ui.validation.fields.startDate);
    if (formData.duration === 'fixed' && !formData.endDate) missing.push(ui.validation.fields.endDate);
    return missing;
  }, [formData, ui.validation.fields]);

  const canOpenCheckout = requiredFieldsMissing.length === 0;

  useEffect(() => {
    if (!draftReady || !canOpenCheckout || requiredReadyTracked.current) return;
    requiredReadyTracked.current = trackEvent('builder_required_ready', {
      pathname: '/najem',
      contract_type: 'lease',
      source: 'builder',
      surface: 'builder_form',
    });
  }, [draftReady, canOpenCheckout]);

  const riskAnalysis = useMemo(() => {
    let score = 100;
    const warnings: { text: string; level: RiskLevel }[] = [];

    if (!formData.landlordId || !formData.tenantId || !formData.landlordOP || !formData.tenantOP) {
      score -= 16;
      warnings.push({ text: ui.risk.partyId, level: 'low' });
    }

    if (!formData.flatUnitNumber || !formData.cadastralArea) {
      score -= 10;
      warnings.push({ text: ui.risk.unitId, level: 'medium' });
    }

    if (formData.duration === 'fixed' && !formData.endDate) {
      score -= 10;
      warnings.push({ text: ui.risk.endDate, level: 'high' });
    }

    if (numbers.rent > 0 && numbers.deposit < numbers.rent * 2) {
      score -= 12;
      warnings.push({ text: ui.risk.deposit, level: 'medium' });
    }

    if (formData.allowAirbnb) {
      score -= 28;
      warnings.push({ text: ui.risk.airbnb, level: 'high' });
    }

    if (formData.allowSmoking) {
      score -= 8;
      warnings.push({ text: ui.risk.smoking, level: 'medium' });
    }

    if (!formData.strictPenalties) {
      score -= 10;
      warnings.push({ text: ui.risk.penalties, level: 'medium' });
    }

    if (!formData.inspectionAllowed) {
      score -= 6;
      warnings.push({ text: ui.risk.inspection, level: 'low' });
    }

    if (!formData.keysCount || !formData.equipmentList) {
      score -= 6;
      warnings.push({ text: ui.risk.handover, level: 'medium' });
    }

    if (!formData.utilitiesIncludedText.trim()) {
      score -= 5;
      warnings.push({ text: ui.risk.utilities, level: 'low' });
    }

    const rentNum = Number(formData.rentAmount) || 0;
    const depositNum = Number(formData.depositAmount) || 0;
    if (numbers.hasNegative || (formData.rentAmount.trim() !== '' && rentNum <= 0)) {
      score -= 30;
      warnings.push({
        text:
          builderLocale === 'en'
            ? 'Rent, utilities and security deposit amounts cannot be negative or zero.'
            : builderLocale === 'ua'
              ? 'Суми орендної плати, комунальних послуг та застави не можуть бути від’ємними або нульовими.'
              : 'Částky nájemného, služeb a kauce nesmí být záporné a nájemné musí být větší než 0 Kč.',
        level: 'high',
      });
    }
    if (rentNum > 0 && depositNum > rentNum * 3) {
      score -= 25;
      warnings.push({ text: ui.risk.depositMax, level: 'high' });
    }

    score = Math.max(0, Math.min(100, score));

    const { riskLabels } = ui.sidebar;
    return {
      score,
      warnings,
      label:
        score >= 85 ? riskLabels.good : score >= 70 ? riskLabels.average : riskLabels.improve,
    };
  }, [formData, numbers, ui]);

  const previewContract = useMemo(
    () => buildLeasePlainPreview(builderLocale, formData, numbers.total || 0),
    [builderLocale, formData, numbers.total],
  );

  const handoverProtocol = useMemo(
    () => buildLeaseHandoverPreview(builderLocale, formData),
    [builderLocale, formData],
  );

  const hasPreviewDetails = Boolean(formData.landlordName || formData.tenantName);

  useEffect(() => {
    if (!hasPreviewDetails || buildPreviewSections) return;

    let active = true;
    // The complete builder is only needed once there is something to preview.
    import('@/lib/i18n/lease-preview-sections')
      .then(({ buildLeasePreviewSections }) => {
        if (active) setBuildPreviewSections(() => buildLeasePreviewSections);
      })
      .catch(() => {
        // A failed background load leaves the summary intact and checkout can retry.
      });
    return () => { active = false; };
  }, [hasPreviewDetails, buildPreviewSections]);

  const previewSections = useMemo(() => {
    try {
      if (!hasPreviewDetails || !buildPreviewSections) return [];
      return buildPreviewSections(builderLocale, formData, packageConfig?.key ?? null);
    } catch {
      return [];
    }
  }, [builderLocale, formData, packageConfig?.key, hasPreviewDetails, buildPreviewSections]);

  const contractPreviewLabels = useMemo(
    () => getContractPreviewLabels(builderLocale),
    [builderLocale],
  );

  const previewDateLocale = builderLocale === 'ua' ? 'uk-UA' : builderLocale === 'en' ? 'en-GB' : 'cs-CZ';

  const openCheckout = async () => {
    if (!canOpenCheckout || isLoadingPreview) return;

    setPreviewLoadFailed(false);
    if (!buildPreviewSections) {
      setIsLoadingPreview(true);
      try {
        const { buildLeasePreviewSections } = await import('@/lib/i18n/lease-preview-sections');
        setBuildPreviewSections(() => buildLeasePreviewSections);
      } catch {
        setPreviewLoadFailed(true);
        return;
      } finally {
        setIsLoadingPreview(false);
      }
    }
    setShowPreviewModal(true);
  };

  const handlePayment = async (addOns: string[], authorization: CheckoutAuthorization) => {
    // Validace povinných polí
    const missingFields: string[] = [];
    if (!formData.landlordName.trim()) missingFields.push(ui.validation.fields.landlordName);
    if (!formData.tenantName.trim()) missingFields.push(ui.validation.fields.tenantName);
    if (!formData.flatAddress.trim()) missingFields.push(ui.validation.fields.flatAddress);
    if (!isValidMoney(formData.rentAmount)) missingFields.push(ui.validation.fields.rentAmount);
    if (!formData.startDate) missingFields.push(ui.validation.fields.startDate);
    if (formData.duration === 'fixed' && !formData.endDate) missingFields.push(ui.validation.fields.endDate);

    if (missingFields.length > 0) {
      alert(`${ui.validation.alertPrefix}: ${missingFields.join(', ')}.`);
      return;
    }

    try {
      setIsProcessing(true);

      const payload = {
        ...formData,
        contractType: 'lease' as const,
        lang: builderLocale,
      };

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractType: 'lease',
          deliveryEmail: authorization.deliveryEmail,
          consent: authorization.consent,
          analyticsConsentGranted: authorization.analyticsConsentGranted,
          analyticsAttribution: authorization.analyticsAttribution,
          annexLanguage: authorization.annexLanguage,
          tier: formData.tier,
          packageKey: packageConfig?.key ?? null,
          addOns,
          notaryUpsell: packageConfig ? true : formData.tier !== 'basic',
          lang: builderLocale,
          payload,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result?.url) {
        throw new Error(result?.error || ui.validation.checkoutError);
      }

      window.location.href = result.url;
    } catch (error) {
      console.error('Checkout error:', error);
      alert(ui.validation.paymentError);
      setIsProcessing(false);
    }
  };

  function ToggleCard({
    name,
    checked,
    label,
    hint,
    danger = false,
  }: {
    name: keyof LeaseFormData;
    checked: boolean;
    label: string;
    hint?: string;
    danger?: boolean;
  }) {
    return (
      <label
        className={`block rounded-2xl border p-4 cursor-pointer transition ${
          danger
            ? checked
              ? 'border-red-500/70 bg-red-500/10'
              : 'border-red-900/40 lg-field'
            : checked
              ? 'border-[#c9a852]/70 bg-[#c9a852]/[0.08] ring-1 ring-[#c9a852]/25'
              : 'lg-card border-white/[0.1] hover:border-[#e8d092]/35'
        }`}
      >
        <div className="flex items-start gap-3">
          <input
            type="checkbox"
            name={String(name)}
            checked={checked}
            onChange={handleChange}
            className={`mt-1 h-5 w-5 ${danger ? 'accent-red-500' : 'accent-amber-500'}`}
          />
          <div>
            <div className="text-sm font-semibold text-white">{label}</div>
            {hint ? <div className="mt-1 text-xs leading-relaxed text-slate-400">{hint}</div> : null}
          </div>
        </div>
      </label>
    );
  }

  function SectionTitle({
    index,
    title,
    subtitle,
  }: {
    index: string;
    title: string;
    subtitle?: string;
  }) {
    return (
      <div className="mb-6">
        <div className="text-[11px] font-black uppercase tracking-[0.22em] text-[#e8d092]/90">
          {index}. {title}
        </div>
        {subtitle ? <p className="mt-2 text-sm text-slate-400">{subtitle}</p> : null}
      </div>
    );
  }

  return (
    <>
    <main className="site-page contract-builder pb-24">
      <BuilderHeader docType={ui.header.docType} locale={builderLocale} />

      <ContractLandingSection
        badge={ui.landing.badge}
        h1Main={ui.landing.h1Main}
        h1Accent={ui.landing.h1Accent}
        subtitle={ui.landing.subtitle}
        benefits={ui.landing.benefits}
        contents={ui.landing.contents}
        whenSuitable={ui.landing.whenSuitable}
        whenOther={ui.landing.whenOther}
        faq={ui.landing.faq}
        ctaLabel={ui.landing.ctaLabel}
        formId="formular"
        guideHref={
          builderLocale === 'en'
            ? '/blog/expat/rental-agreement-czech-republic-guide-en'
            : builderLocale === 'ua'
              ? '/blog/expat/rental-agreement-czech-republic-guide-ua'
              : '/blog/najemni-smlouva-vzor-2026'
        }
        guideLabel={ui.landing.guideLabel}
      />

      {builderLocale === 'cs' ? <LeaseBuilderSeoSection /> : null}

      {packageConfig ? (
        <section className="mx-auto max-w-7xl px-4 pb-2 lg:px-8">
          <div className="builder-card border-[rgba(214,172,96,0.22)] p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-3xl">
                <div className="site-kicker">{packageConfig.badge}</div>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#f2e7c8]">
                  {packageConfig.builderTitle}
                </h2>
                <p className="mt-3 text-sm leading-7 text-[#d7d0c3]">{packageConfig.builderDescription}</p>
              </div>
              <div className="min-w-[180px] rounded-2xl border border-[rgba(214,172,96,0.18)] bg-[rgba(255,255,255,0.03)] px-5 py-4 text-left">
                <div className="mt-2 text-xs leading-6 text-[#bba98c]">{ui.package.packageFlowNote}</div>
                <Link
                  href="/najem"
                  className="mt-3 inline-block text-xs leading-6 text-[#cbbba0] transition hover:text-white"
                >
                  {ui.package.backToSingle}
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-7xl px-4 pb-2 lg:px-8">
          <Link
            href="/balicek-pronajimatel"
            className="builder-card group block border-[rgba(214,172,96,0.16)] p-6 transition hover:border-[rgba(214,172,96,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(214,172,96,0.45)]"
          >
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-3xl">
                <div className="site-kicker">{ui.package.thematicBadge}</div>
                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#f2e7c8]">
                  {ui.package.thematicTitle}
                </h2>
                {packageAppendixNotice ? (
                  <p className="mt-3 text-xs leading-6 text-[#bba98c]">{packageAppendixNotice}</p>
                ) : null}
                <p className="mt-3 text-sm leading-7 text-[#d7d0c3]">
                  {ui.package.thematicDesc}
                </p>
                <p className="mt-3 text-xs leading-6 text-[#bba98c]">
                  {ui.package.thematicHint}{' '}
                  <span className="link-gold-elegant underline">{ui.package.landlordBundleGuideLabel}</span>.
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="link-gold-elegant text-sm font-semibold">
                  {ui.package.thematicCta}
                </span>
              </div>
            </div>
          </Link>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div id="formular" className="lg:col-span-7 space-y-6">
            <div className="mb-6 border-t border-white/[0.08] pt-8"><h2 className="text-lg font-black text-white uppercase tracking-wide">{ui.form.title}</h2><p className="text-sm text-slate-400 mt-1">{ui.form.requiredHint}</p></div>
            <BuilderUserRoleField
              contractType="lease"
              locale={builderLocale}
              value={formData.partnerUserRole}
              onChange={(partnerUserRole) => setFormData((current) => ({ ...current, partnerUserRole }))}
            />
            <section className={cardClass}>
              <SectionTitle
                index={ui.form.sections.landlord.index}
                title={ui.form.sections.landlord.title}
                subtitle={ui.form.sections.landlord.subtitle}
              />
              <div className="mb-4">
                <RequiredLeaseLabel htmlFor="f-lease-landlord-name">{ui.form.labels.landlordName}</RequiredLeaseLabel>
                <input
                  id="f-lease-landlord-name"
                  value={formData.landlordName}
                  onChange={handleChange}
                  name="landlordName"
                  data-testid="lease-landlord-name"
                  className={inputClass}
                  required
                />
              </div>
              <details className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                <summary className="cursor-pointer text-sm font-semibold text-slate-200">
                  {builderLocale === 'en' ? 'More landlord details (optional)' : builderLocale === 'ua' ? 'Додаткові дані орендодавця (необов’язково)' : 'Další údaje pronajímatele (nepovinné)'}
                </summary>
                <div className="mt-4 grid sm:grid-cols-2 gap-4 mb-4">
                <input
                  value={formData.landlordId}
                  onChange={handleChange}
                  name="landlordId"
                  placeholder={ui.form.placeholders.birthId}
                  className={inputClass} aria-label={ui.form.placeholders.birthId}
                />
                </div>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <input
                  value={formData.landlordAddress}
                  onChange={handleChange}
                  name="landlordAddress"
                  placeholder={ui.form.placeholders.address}
                  className={inputClass} aria-label={ui.form.placeholders.address}
                />
                <input
                  value={formData.landlordOP}
                  onChange={handleChange}
                  name="landlordOP"
                  placeholder={ui.form.placeholders.idCard}
                  className={inputClass} aria-label={ui.form.placeholders.idCard}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  value={formData.landlordEmail}
                  onChange={handleChange}
                  name="landlordEmail"
                  placeholder={ui.form.placeholders.emailOptional}
                  className={inputClass} aria-label={ui.form.placeholders.emailOptional}
                />
                <input
                  value={formData.landlordPhone}
                  onChange={handleChange}
                  name="landlordPhone"
                  placeholder={ui.form.placeholders.phoneOptional}
                  className={inputClass} aria-label={ui.form.placeholders.phoneOptional}
                />
              </div>
              </details>
            </section>

            <section className={cardClass}>
              <SectionTitle
                index={ui.form.sections.tenant.index}
                title={ui.form.sections.tenant.title}
                subtitle={ui.form.sections.tenant.subtitle}
              />
              <div className="mb-4">
                <RequiredLeaseLabel htmlFor="f-lease-tenant-name">{ui.form.labels.tenantName}</RequiredLeaseLabel>
                <input
                  id="f-lease-tenant-name"
                  value={formData.tenantName}
                  onChange={handleChange}
                  name="tenantName"
                  data-testid="lease-tenant-name"
                  className={inputClass}
                  required
                />
              </div>
              <details className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                <summary className="cursor-pointer text-sm font-semibold text-slate-200">
                  {builderLocale === 'en' ? 'More tenant details (optional)' : builderLocale === 'ua' ? 'Додаткові дані орендаря (необов’язково)' : 'Další údaje nájemce (nepovinné)'}
                </summary>
                <div className="mt-4 grid sm:grid-cols-2 gap-4 mb-4">
                <input
                  value={formData.tenantId}
                  onChange={handleChange}
                  name="tenantId"
                  placeholder={ui.form.placeholders.birthId}
                  className={inputClass} aria-label={ui.form.placeholders.birthId}
                />
                </div>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <input
                  value={formData.tenantAddress}
                  onChange={handleChange}
                  name="tenantAddress"
                  placeholder={ui.form.placeholders.address}
                  className={inputClass} aria-label={ui.form.placeholders.address}
                />
                <input
                  value={formData.tenantOP}
                  onChange={handleChange}
                  name="tenantOP"
                  placeholder={ui.form.placeholders.idCard}
                  className={inputClass} aria-label={ui.form.placeholders.idCard}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  value={formData.tenantEmail}
                  onChange={handleChange}
                  name="tenantEmail"
                  placeholder={ui.form.placeholders.emailOptional}
                  className={inputClass} aria-label={ui.form.placeholders.emailOptional}
                />
                <input
                  value={formData.tenantPhone}
                  onChange={handleChange}
                  name="tenantPhone"
                  placeholder={ui.form.placeholders.phoneOptional}
                  className={inputClass} aria-label={ui.form.placeholders.phoneOptional}
                />
              </div>
              </details>
            </section>

            <section className={cardClass}>
              <SectionTitle
                index={ui.form.sections.property.index}
                title={ui.form.sections.property.title}
                subtitle={ui.form.sections.property.subtitle}
              />
              <div className="grid sm:grid-cols-2 sm:items-end gap-4 mb-4">
                <div>
                  <RequiredLeaseLabel htmlFor="f-lease-flat-address">{ui.form.placeholders.flatAddress}</RequiredLeaseLabel>
                  <input
                    id="f-lease-flat-address"
                    value={formData.flatAddress}
                    onChange={handleChange}
                    name="flatAddress"
                    data-testid="lease-flat-address"
                    className={inputClass}
                    required
                  />
                </div>
                <input
                  value={formData.flatLayout}
                  onChange={handleChange}
                  name="flatLayout"
                  placeholder={ui.form.placeholders.layout}
                  className={inputClass} aria-label={ui.form.placeholders.layout}
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-4 mb-4">
                <input
                  value={formData.flatUnitNumber}
                  onChange={handleChange}
                  name="flatUnitNumber"
                  placeholder={ui.form.placeholders.unitNumber}
                  className={inputClass} aria-label={ui.form.placeholders.unitNumber}
                />
                <input
                  value={formData.flatArea}
                  onChange={handleChange}
                  name="flatArea"
                  placeholder={ui.form.placeholders.area}
                  className={inputClass} aria-label={ui.form.placeholders.area}
                />
                <input
                  value={formData.floor}
                  onChange={handleChange}
                  name="floor"
                  placeholder={ui.form.placeholders.floor}
                  className={inputClass} aria-label={ui.form.placeholders.floor}
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-4 mb-4">
                <input
                  value={formData.ownershipSheet}
                  onChange={handleChange}
                  name="ownershipSheet"
                  placeholder={ui.form.placeholders.ownershipSheet}
                  className={inputClass} aria-label={ui.form.placeholders.ownershipSheet}
                />
                <input
                  value={formData.cadastralArea}
                  onChange={handleChange}
                  name="cadastralArea"
                  placeholder={ui.form.placeholders.cadastral}
                  className={inputClass} aria-label={ui.form.placeholders.cadastral}
                />
                <input
                  value={formData.parcelNumber}
                  onChange={handleChange}
                  name="parcelNumber"
                  placeholder={ui.form.placeholders.parcelOptional}
                  className={inputClass} aria-label={ui.form.placeholders.parcelOptional}
                />
              </div>
            </section>

            <section className={cardClass}>
              <SectionTitle
                index={ui.form.sections.term.index}
                title={ui.form.sections.term.title}
                subtitle={ui.form.sections.term.subtitle}
              />
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <RequiredLeaseLabel htmlFor="f-lease-start-date">{ui.form.labels.startDate}</RequiredLeaseLabel>
                  <input
                    id="f-lease-start-date"
                    value={formData.startDate}
                    onChange={handleChange}
                    type="date"
                    name="startDate"
                    data-testid="lease-start-date"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="f-lease-handover-date" className="block text-xs font-bold uppercase tracking-[0.12em] text-slate-400 mb-1.5">
                    {ui.form.labels.handoverDate}
                  </label>
                  <input
                    id="f-lease-handover-date"
                    value={formData.handoverDate}
                    onChange={handleChange}
                    type="date"
                    name="handoverDate"
                    className={inputClass} aria-label={ui.form.labels.handoverDate}
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 sm:items-end gap-4 mb-4">
                <div>
                  <label htmlFor="f-lease-duration" className="sr-only">{ui.form.sections.term.title}</label>
                  <select
                    id="f-lease-duration"
                    value={formData.duration}
                    onChange={handleChange}
                    name="duration"
                    className={inputClass}
                    aria-label={ui.form.sections.term.title}
                  >
                    <option value="fixed">{ui.form.duration.fixed}</option>
                    <option value="indefinite">{ui.form.duration.indefinite}</option>
                  </select>
                </div>

                {formData.duration === 'fixed' ? (
                  <div>
                    <RequiredLeaseLabel htmlFor="f-lease-end-date">{ui.form.labels.endDate}</RequiredLeaseLabel>
                    <input
                      id="f-lease-end-date"
                      value={formData.endDate}
                      onChange={handleChange}
                      type="date"
                      name="endDate"
                      data-testid="lease-end-date"
                      className={inputClass}
                      required
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/15 px-4 py-3 text-sm text-slate-400 lg-field">
                    {ui.form.duration.indefiniteHint}
                  </div>
                )}
              </div>

              <div className="grid sm:grid-cols-3 gap-4 mb-4">
                <div>
                  <RequiredLeaseLabel htmlFor="f-lease-rent">{ui.form.placeholders.rent}</RequiredLeaseLabel>
                  <input
                    id="f-lease-rent"
                    value={formData.rentAmount}
                    onChange={handleChange}
                    type="number"
                    min="0"
                    name="rentAmount"
                    data-testid="lease-rent-amount"
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label htmlFor="f-lease-utilities" className="site-form-label">{ui.form.placeholders.utilities}</label>
                  <input
                    id="f-lease-utilities"
                    value={formData.utilityAmount}
                    onChange={handleChange}
                    type="number"
                    min="0"
                    name="utilityAmount"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="f-lease-deposit" className="site-form-label">{ui.form.placeholders.deposit}</label>
                  <input
                    id="f-lease-deposit"
                    value={formData.depositAmount}
                    onChange={handleChange}
                    type="number"
                    min="0"
                    name="depositAmount"
                    className={inputClass}
                  />
                  {Number(formData.rentAmount) > 0 &&
                    Number(formData.depositAmount) > 0 &&
                    Number(formData.depositAmount) > Number(formData.rentAmount) * 3 && (
                    <p className="mt-1.5 text-xs text-red-400 font-medium">{ui.form.depositWarning}</p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 mb-4">
                <div>
                  <label htmlFor="f-lease-bank" className="sr-only">{ui.form.placeholders.bankAccount}</label>
                  <input
                    id="f-lease-bank"
                    value={formData.bankAccount}
                    onChange={handleChange}
                    name="bankAccount"
                    placeholder={ui.form.placeholders.bankAccount}
                    className={inputClass} aria-label={ui.form.placeholders.bankAccount}
                  />
                </div>
                <div>
                  <label htmlFor="f-lease-payday" className="sr-only">{ui.form.placeholders.paymentDay}</label>
                  <input
                    id="f-lease-payday"
                    value={formData.paymentDay}
                    onChange={handleChange}
                    type="number"
                    min="1"
                    max="31"
                    name="paymentDay"
                    placeholder={ui.form.placeholders.paymentDay}
                    className={inputClass} aria-label={ui.form.placeholders.paymentDay}
                  />
                </div>
                <div>
                  <label htmlFor="f-lease-vs" className="sr-only">{ui.form.placeholders.variableSymbol}</label>
                  <input
                    id="f-lease-vs"
                    value={formData.variableSymbol}
                    onChange={handleChange}
                    name="variableSymbol"
                    placeholder={ui.form.placeholders.variableSymbol}
                    className={inputClass} aria-label={ui.form.placeholders.variableSymbol}
                  />
                </div>
              </div>

              <label htmlFor="f-lease-utilities-text" className="sr-only">{ui.form.placeholders.utilitiesDetail}</label>
              <textarea
                id="f-lease-utilities-text"
                value={formData.utilitiesIncludedText}
                onChange={handleChange}
                name="utilitiesIncludedText"
                placeholder={ui.form.placeholders.utilitiesDetail}
                className={textareaClass} aria-label={ui.form.placeholders.utilitiesDetail}
              />

              <div className="mt-4 rounded-2xl border border-emerald-500/15 bg-emerald-500/5 p-4">
                <div className="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1">
                  {ui.form.paymentSummary.heading}
                </div>
                <div className="text-sm text-slate-300">
                  {ui.form.paymentSummary.rent}: <span className="font-bold text-white">{(numbers.rent || 0).toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} Kč</span> ·
                  {ui.form.paymentSummary.utilities}: <span className="font-bold text-white">{(numbers.utils || 0).toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} Kč</span> ·
                  {ui.form.paymentSummary.total}: <span className="font-bold text-emerald-300">{(numbers.total || 0).toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} Kč</span>
                </div>
                {numbers.hasNegative ? (
                  <p className="mt-1.5 text-xs text-red-400 font-medium" role="alert">
                    ⚠ Částky nájemného, služeb a kauce nemohou být záporné.
                  </p>
                ) : null}
              </div>
            </section>

            <details
              className={`${cardClass} builder-mobile-disclosure`}
              data-mobile-disclosure="handover"
              open={wideDisclosureLayout || handoverOpen}
              onToggle={(event) => {
                if (!wideDisclosureLayout) setHandoverOpen(event.currentTarget.open);
              }}
            >
              <summary className="builder-mobile-disclosure-summary">
                <span>
                  <span className="builder-mobile-disclosure-index">{ui.form.sections.handover.index}</span>
                  <span className="builder-mobile-disclosure-title">{ui.form.sections.handover.title}</span>
                </span>
                <span className="builder-mobile-disclosure-action">
                  {builderLocale === 'cs'
                    ? handoverOpen
                      ? 'Sbalit doplňující údaje'
                      : 'Rozbalit doplňující údaje'
                    : builderLocale === 'en'
                      ? handoverOpen
                        ? 'Hide additional details'
                        : 'Show additional details'
                      : handoverOpen
                        ? 'Згорнути додаткові дані'
                        : 'Показати додаткові дані'}
                </span>
              </summary>
              <div className="builder-mobile-disclosure-content">
                <div className="hidden sm:block">
                  <SectionTitle
                    index={ui.form.sections.handover.index}
                    title={ui.form.sections.handover.title}
                    subtitle={ui.form.sections.handover.subtitle}
                  />
                </div>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <input
                  value={formData.keysCount}
                  onChange={handleChange}
                  type="number"
                  name="keysCount"
                  placeholder={ui.form.placeholders.keysCount}
                  className={inputClass} aria-label={ui.form.placeholders.keysCount}
                />
              </div>
              <p className="text-xs font-bold uppercase tracking-[0.10em] text-slate-400 mb-2">{ui.form.labels.metersHeading}</p>
              <div className="grid sm:grid-cols-2 gap-3 mb-2">
                <input
                  value={formData.electricityMeter}
                  onChange={handleChange}
                  name="electricityMeter"
                  placeholder={ui.form.placeholders.electricityReading}
                  className={inputClass} aria-label={ui.form.placeholders.electricityReading}
                />
                <input
                  value={formData.electricityMeterSerial}
                  onChange={handleChange}
                  name="electricityMeterSerial"
                  placeholder={ui.form.placeholders.electricitySerial}
                  className={inputClass} aria-label={ui.form.placeholders.electricitySerial}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3 mb-2">
                <input
                  value={formData.gasMeter}
                  onChange={handleChange}
                  name="gasMeter"
                  placeholder={ui.form.placeholders.gasReading}
                  className={inputClass} aria-label={ui.form.placeholders.gasReading}
                />
                <input
                  value={formData.gasMeterSerial}
                  onChange={handleChange}
                  name="gasMeterSerial"
                  placeholder={ui.form.placeholders.gasSerial}
                  className={inputClass} aria-label={ui.form.placeholders.gasSerial}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3 mb-2">
                <input
                  value={formData.waterMeter}
                  onChange={handleChange}
                  name="waterMeter"
                  placeholder={ui.form.placeholders.coldWaterReading}
                  className={inputClass} aria-label={ui.form.placeholders.coldWaterReading}
                />
                <input
                  value={formData.waterMeterSerial}
                  onChange={handleChange}
                  name="waterMeterSerial"
                  placeholder={ui.form.placeholders.coldWaterSerial}
                  className={inputClass} aria-label={ui.form.placeholders.coldWaterSerial}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3 mb-4">
                <input
                  value={formData.hotWaterMeter}
                  onChange={handleChange}
                  name="hotWaterMeter"
                  placeholder={ui.form.placeholders.hotWaterReading}
                  className={inputClass} aria-label={ui.form.placeholders.hotWaterReading}
                />
                <input
                  value={formData.hotWaterMeterSerial}
                  onChange={handleChange}
                  name="hotWaterMeterSerial"
                  placeholder={ui.form.placeholders.hotWaterSerial}
                  className={inputClass} aria-label={ui.form.placeholders.hotWaterSerial}
                />
              </div>

              <div className="mb-4">
                <textarea
                  value={formData.equipmentList}
                  onChange={handleChange}
                  name="equipmentList"
                  placeholder={ui.form.placeholders.equipment}
                  className={textareaClass} aria-label={ui.form.placeholders.equipment}
                />
              </div>

              <textarea
                value={formData.knownDefects}
                onChange={handleChange}
                name="knownDefects"
                placeholder={ui.form.placeholders.defects}
                className={textareaClass} aria-label={ui.form.placeholders.defects}
              />
              </div>
            </details>

            <details
              className={`${cardClass} builder-mobile-disclosure`}
              data-mobile-disclosure="rules"
              open={wideDisclosureLayout || rulesOpen}
              onToggle={(event) => {
                if (!wideDisclosureLayout) setRulesOpen(event.currentTarget.open);
              }}
            >
              <summary className="builder-mobile-disclosure-summary">
                <span>
                  <span className="builder-mobile-disclosure-index">{ui.form.sections.rules.index}</span>
                  <span className="builder-mobile-disclosure-title">{ui.form.sections.rules.title}</span>
                </span>
                <span className="builder-mobile-disclosure-action">
                  {builderLocale === 'cs'
                    ? rulesOpen
                      ? 'Sbalit nastavení'
                      : 'Rozbalit nastavení'
                    : builderLocale === 'en'
                      ? rulesOpen
                        ? 'Hide settings'
                        : 'Show settings'
                      : rulesOpen
                        ? 'Згорнути налаштування'
                        : 'Показати налаштування'}
                </span>
              </summary>
              <div className="builder-mobile-disclosure-content">
                <div className="hidden sm:block">
                  <SectionTitle
                    index={ui.form.sections.rules.index}
                    title={ui.form.sections.rules.title}
                    subtitle={ui.form.sections.rules.subtitle}
                  />
                </div>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <ToggleCard
                  name="allowPets"
                  checked={formData.allowPets}
                  label={ui.form.toggles.pets.label}
                  hint={ui.form.toggles.pets.hint}
                />
                <ToggleCard
                  name="allowSmoking"
                  checked={formData.allowSmoking}
                  label={ui.form.toggles.smoking.label}
                  hint={ui.form.toggles.smoking.hint}
                  danger={formData.allowSmoking}
                />
                <ToggleCard
                  name="allowAirbnb"
                  checked={formData.allowAirbnb}
                  label={ui.form.toggles.airbnb.label}
                  hint={ui.form.toggles.airbnb.hint}
                  danger
                />
                <ToggleCard
                  name="strictPenalties"
                  checked={formData.strictPenalties}
                  label={ui.form.toggles.penalties.label}
                  hint={ui.form.toggles.penalties.hint}
                />
                <ToggleCard
                  name="inspectionAllowed"
                  checked={formData.inspectionAllowed}
                  label={ui.form.toggles.inspection.label}
                  hint={ui.form.toggles.inspection.hint}
                />
                <ToggleCard
                  name="businessUseAllowed"
                  checked={formData.businessUseAllowed}
                  label={ui.form.toggles.business.label}
                  hint={ui.form.toggles.business.hint}
                  danger={formData.businessUseAllowed}
                />
                <ToggleCard
                  name="includeInflationIndexation"
                  checked={formData.includeInflationIndexation}
                  label={ui.form.toggles.indexation.label}
                  hint={ui.form.toggles.indexation.hint}
                />
              </div>

              <div className="rounded-2xl border border-white/[0.12] lg-field p-4 w-fit">
                <label htmlFor="f-lease-max-occupants" className="block text-xs uppercase tracking-widest text-slate-400 mb-2">
                  {ui.form.labels.maxOccupants}
                </label>
                <input
                  id="f-lease-max-occupants"
                  value={formData.maxOccupants}
                  onChange={handleChange}
                  type="number"
                  min="1"
                  name="maxOccupants"
                  className="bg-transparent w-24 text-2xl font-black text-white outline-none" aria-label={ui.form.labels.maxOccupants}
                />
              </div>

              <div className="mt-4">
                <input
                  value={formData.lateVacatePenalty}
                  onChange={handleChange}
                  name="lateVacatePenalty"
                  placeholder={ui.form.placeholders.lateVacatePenalty}
                  className={inputClass} aria-label={ui.form.placeholders.lateVacatePenalty}
                />
              </div>
              </div>
            </details>

            {/* Řešení sporů */}
            <section className={cardClass}>
              <div className="mb-2">
                <div className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">{ui.form.labels.dispute}</div>
                <select className={inputClass} name="disputeResolution" value={formData.disputeResolution} onChange={(e) => setFormData(p => ({ ...p, disputeResolution: e.target.value as 'court' | 'mediation' }))} aria-label={ui.form.labels.dispute}>
                  <option value="court">{ui.form.dispute.court}</option>
                  <option value="mediation">{ui.form.dispute.mediation}</option>
                </select>
              </div>
            </section>

            {/* === Vyberte úroveň zpracování dokumentu === */}
            <section className={cardClass}>
              <SectionTitle
                index={ui.form.sections.tier.index}
                title={packageConfig ? ui.tier.packageProduct : ui.form.sections.tier.title}
                subtitle={
                  packageConfig
                    ? ui.form.sections.tier.subtitlePackage
                    : ui.form.sections.tier.subtitleChoice
                }
              />
              {packageConfig ? (
                <div className="rounded-2xl border border-[rgba(214,172,96,0.2)] bg-[rgba(214,172,96,0.06)] p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="text-sm font-black uppercase tracking-[0.16em] text-[#d6ac60]">
                        {packageConfig.title}
                      </div>
                      <p className="mt-2 text-sm leading-7 text-[#d7d0c3]">
                        {packageConfig.checkoutDescription}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="mt-1 text-xs leading-6 text-[#bba98c]">{ui.tier.packageNote}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <BuilderTierSelector
                  contractType="lease"
                  locale={builderLocale}
                  tierSelectorCopy={ui.tierSelector}
                  tier={formData.tier}
                  onTierChange={(tier) =>
                    setFormData((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                  }
                />
              )}
              {!packageConfig ? (
                <p className="mt-4 text-xs leading-relaxed text-[#b9c1d0]">
                  {ui.form.tierLinkIntro}{' '}
                  <Link href="/balicek-pronajimatel" className="link-gold-elegant">
                    {ui.form.tierLinkLandlord}
                  </Link>
                  . {ui.form.tierPackageGuideNote}{' '}
                  <Link href="/pro-pronajimatele" className="link-gold-elegant">
                    {ui.form.tierLinkGuide}
                  </Link>
                  .
                </p>
              ) : null}
            </section>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="sticky top-24 space-y-6">
              {/* Watermarked document preview */}
              {previewSections.length > 0 && (
                <ContractPreview
                  sections={previewSections}
                  title={ui.sidebar.documentTitle}
                  labels={contractPreviewLabels ?? undefined}
                  dateLocale={previewDateLocale}
                />
              )}
              {isExpatLeaseLocale(builderLocale) && ui.sidebar.expatDeliverables?.length ? (
                <div className={`${cardClass} border-amber-500/25 bg-amber-500/5`}>
                  <div className="text-[11px] font-black uppercase tracking-[0.22em] text-amber-300">
                    {ui.sidebar.expatDeliverablesTitle}
                  </div>
                  <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-200">
                    {ui.sidebar.expatDeliverables.map(item => (
                      <li key={item} className="flex gap-2">
                        <span className="text-amber-400" aria-hidden>
                          ✓
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className={`${cardClass} overflow-hidden`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-black uppercase tracking-[0.22em] text-slate-400">
                      {ui.sidebar.completionTitle}
                    </div>
                    <div className="mt-2 text-3xl font-black text-white">{completion}%</div>
                    <div className="mt-1 text-sm text-slate-400">
                      {builderLocale === 'en' ? 'Required details only; optional details do not affect progress.' : builderLocale === 'ua' ? 'Лише обов’язкові дані; додаткові поля не впливають на прогрес.' : 'Počítají se jen povinné údaje. Nepovinná pole postup nesnižují.'}
                    </div>
                  </div>
                  <div
                    className={`shrink-0 rounded-2xl px-3 py-2 text-xs font-bold ${
                      completion === 0
                        ? 'bg-white/[0.05] text-slate-300 border border-white/[0.1]'
                        : completion >= 85
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                        : completion >= 60
                          ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                          : 'bg-red-500/10 text-red-300 border border-red-500/20'
                    }`}
                  >
                    {completion === 100 ? (builderLocale === 'en' ? 'Ready to continue' : builderLocale === 'ua' ? 'Можна продовжити' : 'Připraveno k pokračování') : completion === 0 ? (builderLocale === 'en' ? 'Start filling in' : builderLocale === 'ua' ? 'Почніть заповнення' : 'Začněte vyplňovat') : completion >= 60 ? ui.sidebar.badgeGood : ui.sidebar.badgeFill}
                  </div>
                </div>

                <div className="mt-4 h-3 rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      completion >= 85 ? 'bg-emerald-400' : completion >= 60 ? 'bg-amber-400' : 'bg-slate-400'
                    }`}
                    style={{ width: `${completion}%` }}
                  />
                </div>
              </div>

              <div className={cardClass}>
                <div className="flex justify-between items-start gap-4 mb-4">
                  <div>
                    <h3 className="font-black text-white text-sm uppercase tracking-[0.18em]">
                      {ui.sidebar.riskTitle}
                    </h3>
                    <p className="text-sm text-slate-400 mt-1">
                      {canOpenCheckout
                        ? (builderLocale === 'en' ? 'Optional suggestions for a more precise document.' : builderLocale === 'ua' ? 'Необов’язкові рекомендації для точнішого документа.' : 'Nepovinná doporučení pro přesnější dokument.')
                        : (builderLocale === 'en' ? 'Complete the required details first.' : builderLocale === 'ua' ? 'Спочатку заповніть обов’язкові дані.' : 'Nejdříve vyplňte povinné údaje.')}
                    </p>
                    <p className="mt-2 max-w-sm text-xs leading-5 text-slate-400">
                      {ui.sidebar.riskDisclaimer}
                    </p>
                  </div>
                </div>

                {canOpenCheckout ? <div className="space-y-2">
                  {riskAnalysis.warnings.length > 0 ? (
                    riskAnalysis.warnings.map((warning, i) => (
                      <div
                        key={i}
                        className={`rounded-xl border p-3 text-xs leading-relaxed ${
                          warning.level === 'high'
                            ? 'border-red-500/20 bg-red-500/10 text-red-200'
                            : warning.level === 'medium'
                              ? 'border-amber-500/20 bg-amber-500/10 text-amber-100'
                              : 'border-sky-500/20 bg-sky-500/10 text-sky-100'
                        }`}
                      >
                        {warning.text}
                      </div>
                    ))
                  ) : (
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-200">
                      {ui.sidebar.riskOk}
                    </div>
                  )}
                </div> : null}
              </div>

              <div className="bg-white rounded-3xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.28)] border border-slate-300 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#b38d44] via-[#c9a852] to-[#e8d092]" />
                <div className="mb-3">
                  <div className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-600">
                    {ui.sidebar.previewTitle}
                  </div>
                  <div className="mt-1 text-xs text-slate-600">
                    {ui.sidebar.previewHint}
                  </div>
                </div>

                <div className="font-serif text-[11px] text-slate-800 leading-relaxed h-[420px] overflow-hidden relative">
                  <div className="space-y-2 break-words">
                    {previewContract.split('\n').map((line, index) => (
                      <p key={`${index}-${line.slice(0, 12)}`} className={line.trim() ? '' : 'h-2'}>
                        {line}
                      </p>
                    ))}
                  </div>
                  <div className="absolute bottom-0 left-0 w-full h-28 bg-gradient-to-t from-white to-transparent" />
                </div>
              </div>

              <div className={cardClass}>
                <div className="mb-3">
                  <div className="text-[11px] font-black uppercase tracking-[0.22em] text-slate-400">
                    {ui.sidebar.protocolTitle}
                  </div>
                  <div className="mt-1 text-sm text-slate-400">
                    {ui.sidebar.protocolHint}
                  </div>
                </div>

                <div className="max-h-56 overflow-auto rounded-2xl border border-white/[0.12] lg-field p-4">
                  <div className="space-y-1 text-[11px] leading-relaxed text-slate-300 break-words">
                    {handoverProtocol.split('\n').map((line, index) => (
                      <p key={`${index}-${line.slice(0, 12)}`} className={line.trim() ? '' : 'h-2'}>
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </div>

              <div className={cardClass}>
                <BuilderCheckoutSummary
                  contractType="lease"
                  tier={formData.tier}
                  packageKey={packageConfig?.key ?? null}
                  documentLabel={ui.sidebar.checkoutDocument}
                  summaryCopy={ui.checkoutSummary}
                  locale={builderLocale}
                  onUpgrade={() => setFormData((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
                />

                {/* Tlačítko generování */}
                <button
                  type="button"
                  data-testid="lease-open-checkout"
                  data-builder-generate=""
                  onClick={openCheckout}
                  disabled={!canOpenCheckout || isLoadingPreview}
                  aria-busy={isLoadingPreview}
                  className="w-full py-5 bg-gradient-to-r from-[#b38d44] via-[#c9a852] to-[#e8d092] text-[#0a0c12] font-black text-base rounded-full hover:brightness-[1.06] transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_14px_36px_-12px_rgba(201,168,82,0.55)] active:scale-[0.98] uppercase tracking-tight disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:brightness-100 disabled:active:scale-100"
                >
                  {ui.sidebar.generateCta}
                </button>
                {previewLoadFailed ? (
                  <p role="alert" className="mt-3 text-xs leading-relaxed text-red-200">
                    {ui.validation.previewLoadError}
                  </p>
                ) : null}
                {!canOpenCheckout ? (
                  <p className="mt-3 text-xs leading-relaxed text-amber-200/80">
                    {ui.validation.alertPrefix}: {requiredFieldsMissing.join(', ')}.
                  </p>
                ) : null}

                <p className="mt-3 text-center text-[11px] text-slate-400">
                  {ui.sidebar.generateHint}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    {showPreviewModal && (
      <PaymentModal
        sections={previewSections}
        title={ui.sidebar.documentTitle}
        tier={formData.tier}
        onTierChange={(t) => setFormData((prev) => ({ ...prev, tier: t }))}
        packageKey={packageConfig?.key ?? null}
        contractType="lease"
        lang={builderLocale}
        paymentCopy={ui.paymentModal}
        onPay={handlePayment}
        isProcessing={isProcessing}
        onClose={() => setShowPreviewModal(false)}
      />
    )}
    </>
  );
}

export default function LeaseBuilderPage({
  searchParams,
}: {
  searchParams: Promise<BuilderSearchParams>;
}) {
  const initialLocale = getBuilderLocaleFromSearchParams(use(searchParams));
  return (
    <LocalizedBuilderShell initialLocale={initialLocale}>
      <LeaseBuilderContent />
    </LocalizedBuilderShell>
  );
}



