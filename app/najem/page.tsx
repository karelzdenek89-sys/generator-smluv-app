'use client';

import { use, useEffect, useMemo, useRef, useState } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import Link from 'next/link';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import LeaseBuilderSeoSection from '@/app/components/seo/LeaseBuilderSeoSection';
import ContractPreview from '@/app/components/ContractPreview';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { checkoutErrorMessage, leaveCheckout, requestCheckoutUrl } from '@/lib/checkout-client';
import { DATE_ORDER_MESSAGE, isEndBeforeStart, isUnfinishedYear } from '@/lib/date-order';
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
import { exceedsLeaseDepositLimit, parseCzkCents } from '@/lib/money';
import BuilderUserRoleField from '@/app/components/partners/BuilderUserRoleField';
import type { PartnerUserRole } from '@/lib/partners/types';
import BuilderHeader from '@/app/components/BuilderHeader';
import {
  BuilderCheckoutPanel,
  BuilderFormHeading,
  BuilderPackageActive,
  BuilderPackageFold,
  BuilderProgress,
  BuilderReview,
  CheckRow,
  Field,
  OptionalFields,
  PaperText,
  SectionTitle,
  builderAsideClass,
  builderLayoutClass,
  builderSectionClass,
} from '@/app/components/BuilderFormParts';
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

  notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

type RiskLevel = 'low' | 'medium' | 'high';

const inputClass = 'site-input';

const textareaClass = 'site-textarea';

const cardClass = builderSectionClass;

function RequiredLeaseLabel({ htmlFor, children }: { htmlFor: string; children: string }) {
  return (
    <label htmlFor={htmlFor} className="site-form-label">
      {children}<span aria-hidden="true"> *</span>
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

    notaryUpsell: isLandlordPackage,
    tier: isLandlordPackage ? 'complete' : ('basic' as const),
    disputeResolution: 'court' as const,
  });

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
    const optional = (amount: string) => amount === '' ? 0 : parseCzkCents(amount, { numberInput: true, allowZero: true });
    const rentCents = parseCzkCents(formData.rentAmount, { numberInput: true });
    const utilityCents = optional(formData.utilityAmount);
    const depositCents = optional(formData.depositAmount);
    const rawRent = (rentCents ?? 0) / 100;
    const rawDeposit = (depositCents ?? 0) / 100;
    const totalCents = (rentCents ?? 0) + (utilityCents ?? 0);
    const invalidRent = !!formData.rentAmount && rentCents === null;
    const invalidUtilities = utilityCents === null || !Number.isSafeInteger(totalCents);
    const invalidDeposit = depositCents === null;
    return {
      rent: rawRent,
      utils: (utilityCents ?? 0) / 100,
      deposit: rawDeposit,
      total: totalCents / 100,
      depositTooHigh: exceedsLeaseDepositLimit(rawRent, rawDeposit),
      invalidRent, invalidUtilities, invalidDeposit,
      invalidAmount: invalidRent || invalidUtilities || invalidDeposit,
    };
  }, [formData.rentAmount, formData.utilityAmount, formData.depositAmount]);

  const completion = useMemo(() => {
    const required = [
      Boolean(formData.landlordName.trim()),
      Boolean(formData.tenantName.trim()),
      Boolean(formData.flatAddress.trim()),
      numbers.rent > 0,
      Boolean(formData.startDate),
      ...(formData.duration === 'fixed' ? [Boolean(formData.endDate)] : []),
    ];
    return Math.round((required.filter(Boolean).length / required.length) * 100);
  }, [formData, numbers.rent]);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!formData.landlordName.trim()) list.push({ field: 'landlordName', label: ui.validation.fields.landlordName });
    if (!formData.tenantName.trim()) list.push({ field: 'tenantName', label: ui.validation.fields.tenantName });
    if (!formData.flatAddress.trim()) list.push({ field: 'flatAddress', label: ui.validation.fields.flatAddress });
    if (numbers.invalidUtilities) list.push({ field: 'utilityAmount', label: ui.form.placeholders.utilities });
    if (numbers.invalidDeposit) list.push({ field: 'depositAmount', label: ui.form.placeholders.deposit });
    if (!numbers.rent) list.push({ field: 'rentAmount', label: ui.validation.fields.rentAmount });
    if (!formData.startDate) list.push({ field: 'startDate', label: ui.validation.fields.startDate });
    if (formData.duration === 'fixed') {
      if (!formData.endDate) list.push({ field: 'endDate', label: ui.validation.fields.endDate });
      else if (isEndBeforeStart(formData.startDate, formData.endDate)) {
        list.push({ field: 'endDate', label: ui.validation.fields.endDate, message: DATE_ORDER_MESSAGE[builderLocale], quiet: isUnfinishedYear(formData.endDate) });
      }
    }
    if (numbers.depositTooHigh) {
      list.push({ field: 'depositAmount', label: ui.form.placeholders.deposit, message: ui.form.depositWarning });
    }
    const paymentDay = String(formData.paymentDay).trim();
    if (paymentDay && (!/^\d+$/.test(paymentDay) || Number(paymentDay) < 5 || Number(paymentDay) > 31)) {
      list.push({ field: 'paymentDay', label: `${ui.form.placeholders.paymentDay} (5–31)` });
    }
    return list;
  }, [formData, numbers, builderLocale, ui.validation.fields, ui.form]);

  const {
    issuesState,
    isProcessing,
    setIsProcessing,
    showPreviewModal,
    setShowPreviewModal,
    paymentError,
    setPaymentError,
    checkForm,
  } = useBuilderCheckout(issues, builderLocale);

  const requiredFieldsMissing = issues.map((issue) => issue.label);
  const endDateMessage = issues.find((issue) => issue.field === 'endDate' && !issue.quiet)?.message;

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

  const amountError = {
    cs: 'Zadejte nájemné vyšší než 0 Kč, služby a kauci alespoň 0 Kč. Použijte nejvýše dvě desetinná místa.',
    en: 'Enter rent above CZK 0 and non-negative utilities and deposit. Use at most two decimal places.',
    ua: 'Оренда має бути більшою за 0 Kč, послуги та застава — невід’ємними. Вкажіть не більш як два знаки після коми.',
  }[builderLocale];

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

    if (numbers.invalidAmount) {
      score -= 30;
      warnings.push({ text: amountError, level: 'high' });
    }
    if (numbers.depositTooHigh) {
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
  }, [formData, numbers, ui, amountError]);

  const previewContract = useMemo(
    () => numbers.invalidAmount ? amountError : buildLeasePlainPreview(builderLocale, formData, numbers.total),
    [builderLocale, formData, numbers.total, numbers.invalidAmount, amountError],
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
      if (!hasPreviewDetails || !buildPreviewSections || numbers.invalidAmount) return [];
      return buildPreviewSections(builderLocale, formData, packageConfig?.key ?? null);
    } catch {
      return [];
    }
  }, [builderLocale, formData, packageConfig?.key, hasPreviewDetails, buildPreviewSections, numbers.invalidAmount]);

  const contractPreviewLabels = useMemo(
    () => getContractPreviewLabels(builderLocale),
    [builderLocale],
  );

  const previewDateLocale = builderLocale === 'ua' ? 'uk-UA' : builderLocale === 'en' ? 'en-GB' : 'cs-CZ';

  const openCheckout = async () => {
    if (!canOpenCheckout || isLoadingPreview) return;

    setPreviewLoadFailed(false);
    setPaymentError(null);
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
    if (issues.length > 0) {
      setShowPreviewModal(false);
      checkForm();
      return;
    }
    setPaymentError(null);

    try {
      setIsProcessing(true);

      const payload = {
        ...formData,
        contractType: 'lease' as const,
        lang: builderLocale,
      };

      leaveCheckout(await requestCheckoutUrl({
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
      }, builderLocale));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error, builderLocale));
      setIsProcessing(false);
    }
  };

  return (
    <BuilderIssuesProvider value={issuesState}>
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
          extraFolds={
            <>
              {builderLocale === 'cs' ? <LeaseBuilderSeoSection /> : null}
              {!packageConfig ? (
                <BuilderPackageFold
                  title={ui.package.thematicTitle}
                  description={ui.package.thematicDesc}
                  notice={packageAppendixNotice}
                  href="/balicek-pronajimatel"
                  linkLabel={ui.package.thematicCta}
                />
              ) : null}
            </>
          }
        />

        {packageConfig ? (
          <div className="site-frame">
            <BuilderPackageActive
              title={packageConfig.builderTitle}
              description={packageConfig.builderDescription}
              note={ui.package.packageFlowNote}
              backHref="/najem"
              backLabel={ui.package.backToSingle}
            />
          </div>
        ) : null}

        <div className={builderLayoutClass}>
          <div id="formular" className="min-w-0">
            <BuilderFormHeading title={ui.form.title} hint={ui.form.requiredHint} />
            <BuilderUserRoleField
              contractType="lease"
              locale={builderLocale}
              value={formData.partnerUserRole}
              onChange={(partnerUserRole) => setFormData((current) => ({ ...current, partnerUserRole }))}
            />
            <section className={cardClass}>
              <SectionTitle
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
              <OptionalFields title={builderLocale === 'en' ? 'More landlord details (optional)' : builderLocale === 'ua' ? 'Додаткові дані орендодавця (необов’язково)' : 'Další údaje pronajímatele (nepovinné)'}>
                <div className="mt-4 grid sm:grid-cols-2 gap-4 mb-4">
                  <Field label={ui.form.placeholders.birthId}>
                    <input
                      value={formData.landlordId}
                      onChange={handleChange}
                      name="landlordId"
                      className={inputClass} aria-label={ui.form.placeholders.birthId}
                    />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5 mb-5">
                  <Field label={ui.form.placeholders.address}>
                    <input
                      value={formData.landlordAddress}
                      onChange={handleChange}
                      name="landlordAddress"
                      className={inputClass} aria-label={ui.form.placeholders.address}
                    />
                  </Field>
                  <Field label={ui.form.placeholders.idCard}>
                    <input
                      value={formData.landlordOP}
                      onChange={handleChange}
                      name="landlordOP"
                      className={inputClass} aria-label={ui.form.placeholders.idCard}
                    />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={ui.form.placeholders.emailOptional}>
                    <input
                      type="email"
                      value={formData.landlordEmail}
                      onChange={handleChange}
                      name="landlordEmail"
                      className={inputClass} aria-label={ui.form.placeholders.emailOptional}
                    />
                  </Field>
                  <Field label={ui.form.placeholders.phoneOptional}>
                    <input type="tel"
                      value={formData.landlordPhone}
                      onChange={handleChange}
                      name="landlordPhone"
                      className={inputClass} aria-label={ui.form.placeholders.phoneOptional}
                    />
                  </Field>
                </div>
              </OptionalFields>
            </section>

            <section className={cardClass}>
              <SectionTitle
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
              <OptionalFields title={builderLocale === 'en' ? 'More tenant details (optional)' : builderLocale === 'ua' ? 'Додаткові дані орендаря (необов’язково)' : 'Další údaje nájemce (nepovinné)'}>
                <div className="mt-4 grid sm:grid-cols-2 gap-4 mb-4">
                  <Field label={ui.form.placeholders.birthId}>
                    <input
                      value={formData.tenantId}
                      onChange={handleChange}
                      name="tenantId"
                      className={inputClass} aria-label={ui.form.placeholders.birthId}
                    />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5 mb-5">
                  <Field label={ui.form.placeholders.address}>
                    <input
                      value={formData.tenantAddress}
                      onChange={handleChange}
                      name="tenantAddress"
                      className={inputClass} aria-label={ui.form.placeholders.address}
                    />
                  </Field>
                  <Field label={ui.form.placeholders.idCard}>
                    <input
                      value={formData.tenantOP}
                      onChange={handleChange}
                      name="tenantOP"
                      className={inputClass} aria-label={ui.form.placeholders.idCard}
                    />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={ui.form.placeholders.emailOptional}>
                    <input
                      type="email"
                      value={formData.tenantEmail}
                      onChange={handleChange}
                      name="tenantEmail"
                      className={inputClass} aria-label={ui.form.placeholders.emailOptional}
                    />
                  </Field>
                  <Field label={ui.form.placeholders.phoneOptional}>
                    <input type="tel"
                      value={formData.tenantPhone}
                      onChange={handleChange}
                      name="tenantPhone"
                      className={inputClass} aria-label={ui.form.placeholders.phoneOptional}
                    />
                  </Field>
                </div>
              </OptionalFields>
            </section>

            <section className={cardClass}>
              <SectionTitle
                title={ui.form.sections.property.title}
                subtitle={ui.form.sections.property.subtitle}
              />
              <div className="grid sm:grid-cols-2 sm:items-end gap-5 mb-5">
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
                <Field label={ui.form.placeholders.layout}>
                  <input
                    value={formData.flatLayout}
                    onChange={handleChange}
                    name="flatLayout"
                    className={inputClass} aria-label={ui.form.placeholders.layout}
                  />
                </Field>
              </div>
              <div className="grid sm:grid-cols-3 gap-5 mb-5">
                <Field label={ui.form.placeholders.unitNumber}>
                  <input
                    value={formData.flatUnitNumber}
                    onChange={handleChange}
                    name="flatUnitNumber"
                    className={inputClass} aria-label={ui.form.placeholders.unitNumber}
                  />
                </Field>
                <Field label={ui.form.placeholders.area}>
                  <input
                    value={formData.flatArea}
                    onChange={handleChange}
                    name="flatArea"
                    className={inputClass} aria-label={ui.form.placeholders.area}
                  />
                </Field>
                <Field label={ui.form.placeholders.floor}>
                  <input
                    value={formData.floor}
                    onChange={handleChange}
                    name="floor"
                    className={inputClass} aria-label={ui.form.placeholders.floor}
                  />
                </Field>
              </div>
              <div className="grid sm:grid-cols-3 gap-5 mb-5">
                <Field label={ui.form.placeholders.ownershipSheet}>
                  <input
                    value={formData.ownershipSheet}
                    onChange={handleChange}
                    name="ownershipSheet"
                    className={inputClass} aria-label={ui.form.placeholders.ownershipSheet}
                  />
                </Field>
                <Field label={ui.form.placeholders.cadastral}>
                  <input
                    value={formData.cadastralArea}
                    onChange={handleChange}
                    name="cadastralArea"
                    className={inputClass} aria-label={ui.form.placeholders.cadastral}
                  />
                </Field>
                <Field label={ui.form.placeholders.parcelOptional}>
                  <input
                    value={formData.parcelNumber}
                    onChange={handleChange}
                    name="parcelNumber"
                    className={inputClass} aria-label={ui.form.placeholders.parcelOptional}
                  />
                </Field>
              </div>
            </section>

            <section className={cardClass}>
              <SectionTitle
                title={ui.form.sections.term.title}
                subtitle={ui.form.sections.term.subtitle}
              />
              <div className="grid sm:grid-cols-2 gap-5 mb-5">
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
                  <label htmlFor="f-lease-handover-date" className="site-form-label">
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

              <div className="grid sm:grid-cols-2 sm:items-end gap-5 mb-5">
                <div>
                  <label htmlFor="f-lease-duration" className="site-form-label">{{ cs: 'Doba nájmu', en: 'Lease term', ua: 'Строк оренди' }[builderLocale]}</label>
                  <select
                    id="f-lease-duration"
                    value={formData.duration}
                    onChange={handleChange}
                    name="duration"
                    className={inputClass}
                    aria-label={{ cs: 'Doba nájmu', en: 'Lease term', ua: 'Строк оренди' }[builderLocale]}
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
                      aria-invalid={endDateMessage ? true : undefined}
                      aria-describedby={endDateMessage ? 'f-lease-end-date-error' : undefined}
                      required
                    />
                    {endDateMessage ? (
                      <p id="f-lease-end-date-error" className="mt-1.5 text-sm leading-6 text-red-400">{endDateMessage}</p>
                    ) : null}
                  </div>
                ) : (
                    <p className="text-sm leading-6 text-sand-dim sm:pb-3">{ui.form.duration.indefiniteHint}</p>
                )}
              </div>

              <div className="grid sm:grid-cols-3 gap-5 mb-5">
                <div>
                  <RequiredLeaseLabel htmlFor="f-lease-rent">{ui.form.placeholders.rent}</RequiredLeaseLabel>
                  <input
                    id="f-lease-rent"
                    value={formData.rentAmount}
                    onChange={handleChange}
                    type="number"
                    min="0"
                    step="0.01"
                    name="rentAmount"
                    aria-invalid={numbers.invalidRent || undefined}
                    aria-describedby={numbers.invalidRent ? 'f-lease-amount-error' : undefined}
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
                    step="0.01"
                    name="utilityAmount"
                    aria-invalid={numbers.invalidUtilities || undefined}
                    aria-describedby={numbers.invalidUtilities ? 'f-lease-amount-error' : undefined}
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
                    step="0.01"
                    name="depositAmount"
                    aria-invalid={numbers.depositTooHigh || numbers.invalidDeposit || undefined}
                    aria-describedby={numbers.depositTooHigh ? 'f-lease-deposit-error' : numbers.invalidDeposit ? 'f-lease-amount-error' : undefined}
                    className={inputClass}
                  />
                  {numbers.depositTooHigh && (
                    <p id="f-lease-deposit-error" role="alert" className="mt-1.5 text-sm leading-6 text-red-400">{ui.form.depositWarning}</p>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-5 mb-5">
                <div>
                  <label htmlFor="f-lease-bank" className="site-form-label">{ui.form.placeholders.bankAccount}</label>
                  <input
                    id="f-lease-bank"
                    value={formData.bankAccount}
                    onChange={handleChange}
                    name="bankAccount"
                    className={inputClass} aria-label={ui.form.placeholders.bankAccount}
                  />
                </div>
                <div>
                  <label htmlFor="f-lease-payday" className="site-form-label">{ui.form.placeholders.paymentDay}</label>
                  <input
                    id="f-lease-payday"
                    value={formData.paymentDay}
                    onChange={handleChange}
                    type="number"
                    min="5"
                    max="31"
                    name="paymentDay"
                    className={inputClass} aria-label={ui.form.placeholders.paymentDay}
                  />
                </div>
                <div>
                  <label htmlFor="f-lease-vs" className="site-form-label">{ui.form.placeholders.variableSymbol}</label>
                  <input
                    id="f-lease-vs"
                    value={formData.variableSymbol}
                    onChange={handleChange}
                    name="variableSymbol"
                    className={inputClass} aria-label={ui.form.placeholders.variableSymbol}
                  />
                </div>
              </div>

              <Field label={ui.form.placeholders.utilitiesDetail}>
                <textarea
                  id="f-lease-utilities-text"
                  value={formData.utilitiesIncludedText}
                  onChange={handleChange}
                  name="utilitiesIncludedText"
                  className={textareaClass} aria-label={ui.form.placeholders.utilitiesDetail}
                />
              </Field>

              <div className="mt-6">
                <h4 className="text-base">{ui.form.paymentSummary.heading}</h4>
                <dl className="mt-2 max-w-sm text-base text-sand">
                  <div className="flex justify-between gap-4 py-1">
                    <dt>{ui.form.paymentSummary.rent}</dt>
                    <dd className="tabular-nums">{numbers.invalidRent ? '—' : `${numbers.rent.toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} Kč`}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1">
                    <dt>{ui.form.paymentSummary.utilities}</dt>
                    <dd className="tabular-nums">{numbers.invalidUtilities ? '—' : `${numbers.utils.toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} Kč`}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-1 font-semibold text-cream">
                    <dt>{ui.form.paymentSummary.total}</dt>
                    <dd className="tabular-nums">{numbers.invalidRent || numbers.invalidUtilities ? '—' : `${numbers.total.toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} Kč`}</dd>
                  </div>
                </dl>
                {numbers.invalidAmount ? (
                  <p id="f-lease-amount-error" className="mt-1.5 text-sm leading-6 text-red-400" role="alert">{amountError}</p>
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
                    title={ui.form.sections.handover.title}
                    subtitle={ui.form.sections.handover.subtitle}
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-5 mb-5">
                  <Field label={ui.form.placeholders.keysCount}>
                    <input
                      value={formData.keysCount}
                      onChange={handleChange}
                      type="number"
                      name="keysCount"
                      className={inputClass} aria-label={ui.form.placeholders.keysCount}
                    />
                  </Field>
                </div>
                <h4 className="mb-4 mt-8 text-base">{ui.form.labels.metersHeading}</h4>
                <div className="grid sm:grid-cols-2 gap-5 mb-5">
                  <Field label={ui.form.placeholders.electricityReading}>
                    <input
                      value={formData.electricityMeter}
                      onChange={handleChange}
                      name="electricityMeter"
                      className={inputClass} aria-label={ui.form.placeholders.electricityReading}
                    />
                  </Field>
                  <Field label={ui.form.placeholders.electricitySerial}>
                    <input
                      value={formData.electricityMeterSerial}
                      onChange={handleChange}
                      name="electricityMeterSerial"
                      className={inputClass} aria-label={ui.form.placeholders.electricitySerial}
                    />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5 mb-5">
                  <Field label={ui.form.placeholders.gasReading}>
                    <input
                      value={formData.gasMeter}
                      onChange={handleChange}
                      name="gasMeter"
                      className={inputClass} aria-label={ui.form.placeholders.gasReading}
                    />
                  </Field>
                  <Field label={ui.form.placeholders.gasSerial}>
                    <input
                      value={formData.gasMeterSerial}
                      onChange={handleChange}
                      name="gasMeterSerial"
                      className={inputClass} aria-label={ui.form.placeholders.gasSerial}
                    />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5 mb-5">
                  <Field label={ui.form.placeholders.coldWaterReading}>
                    <input
                      value={formData.waterMeter}
                      onChange={handleChange}
                      name="waterMeter"
                      className={inputClass} aria-label={ui.form.placeholders.coldWaterReading}
                    />
                  </Field>
                  <Field label={ui.form.placeholders.coldWaterSerial}>
                    <input
                      value={formData.waterMeterSerial}
                      onChange={handleChange}
                      name="waterMeterSerial"
                      className={inputClass} aria-label={ui.form.placeholders.coldWaterSerial}
                    />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5 mb-5">
                  <Field label={ui.form.placeholders.hotWaterReading}>
                    <input
                      value={formData.hotWaterMeter}
                      onChange={handleChange}
                      name="hotWaterMeter"
                      className={inputClass} aria-label={ui.form.placeholders.hotWaterReading}
                    />
                  </Field>
                  <Field label={ui.form.placeholders.hotWaterSerial}>
                    <input
                      value={formData.hotWaterMeterSerial}
                      onChange={handleChange}
                      name="hotWaterMeterSerial"
                      className={inputClass} aria-label={ui.form.placeholders.hotWaterSerial}
                    />
                  </Field>
                </div>

                <div className="mb-4">
                  <Field label={ui.form.placeholders.equipment}>
                    <textarea
                      value={formData.equipmentList}
                      onChange={handleChange}
                      name="equipmentList"
                      className={textareaClass} aria-label={ui.form.placeholders.equipment}
                    />
                  </Field>
                </div>

                <Field label={ui.form.placeholders.defects}>
                  <textarea
                    value={formData.knownDefects}
                    onChange={handleChange}
                    name="knownDefects"
                    className={textareaClass} aria-label={ui.form.placeholders.defects}
                  />
                </Field>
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
                    title={ui.form.sections.rules.title}
                    subtitle={ui.form.sections.rules.subtitle}
                  />
                </div>
                <div className="rows">
                  <CheckRow onChange={handleChange}
                    name="allowPets"
                    checked={formData.allowPets}
                    label={ui.form.toggles.pets.label}
                    hint={ui.form.toggles.pets.hint}
                  />
                  <CheckRow onChange={handleChange}
                    name="allowSmoking"
                    checked={formData.allowSmoking}
                    label={ui.form.toggles.smoking.label}
                    hint={ui.form.toggles.smoking.hint}
                  />
                  <CheckRow onChange={handleChange}
                    name="allowAirbnb"
                    checked={formData.allowAirbnb}
                    label={ui.form.toggles.airbnb.label}
                    hint={ui.form.toggles.airbnb.hint}
                  />
                  <CheckRow onChange={handleChange}
                    name="strictPenalties"
                    checked={formData.strictPenalties}
                    label={ui.form.toggles.penalties.label}
                    hint={ui.form.toggles.penalties.hint}
                  />
                  <CheckRow onChange={handleChange}
                    name="inspectionAllowed"
                    checked={formData.inspectionAllowed}
                    label={ui.form.toggles.inspection.label}
                    hint={ui.form.toggles.inspection.hint}
                  />
                  <CheckRow onChange={handleChange}
                    name="businessUseAllowed"
                    checked={formData.businessUseAllowed}
                    label={ui.form.toggles.business.label}
                    hint={ui.form.toggles.business.hint}
                  />
                  <CheckRow onChange={handleChange}
                    name="includeInflationIndexation"
                    checked={formData.includeInflationIndexation}
                    label={ui.form.toggles.indexation.label}
                    hint={ui.form.toggles.indexation.hint}
                  />
                </div>

                <div className="mt-6 max-w-xs">
                  <label htmlFor="f-lease-max-occupants" className="site-form-label">
                    {ui.form.labels.maxOccupants}
                  </label>
                  <input
                    id="f-lease-max-occupants"
                    value={formData.maxOccupants}
                    onChange={handleChange}
                    type="number"
                    min="1"
                    name="maxOccupants"
                    className={inputClass} aria-label={ui.form.labels.maxOccupants}
                  />
                </div>
              </div>
            </details>

            {/* Řešení sporů */}
            <section className={cardClass}>
              <Field label={ui.form.labels.dispute}>
                <select className={inputClass} name="disputeResolution" value={formData.disputeResolution} onChange={(e) => setFormData(p => ({ ...p, disputeResolution: e.target.value as 'court' | 'mediation' }))} aria-label={ui.form.labels.dispute}>
                  <option value="court">{ui.form.dispute.court}</option>
                  <option value="mediation">{ui.form.dispute.mediation}</option>
                </select>
              </Field>
            </section>

            {/* === Vyberte úroveň zpracování dokumentu === */}
            <section className={cardClass}>
              {packageConfig ? (
                <SectionTitle title={ui.tier.packageProduct} subtitle={ui.form.sections.tier.subtitlePackage} />
              ) : null}
              {packageConfig ? (
                <>
                  <p className="text-base text-cream">{packageConfig.title}</p>
                  <p className="mt-1 max-w-[65ch] text-sm leading-6 text-sand">{packageConfig.checkoutDescription}</p>
                  <p className="mt-1 max-w-[65ch] text-sm leading-6 text-sand-dim">{ui.tier.packageNote}</p>
                </>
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
                <p className="mt-6 max-w-[65ch] text-sm leading-6 text-sand-dim">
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

          <aside className={builderAsideClass}>
            <BuilderProgress
              completion={completion}
              locale={builderLocale}
              title={ui.sidebar.completionTitle}
              hint={{ cs: 'Počítají se jen povinné údaje. Nepovinná pole postup nesnižují.', en: 'Required details only; optional details do not affect progress.', ua: 'Лише обов’язкові дані; додаткові поля не впливають на прогрес.' }[builderLocale]}
            />
            <BuilderReview
              title={ui.sidebar.riskTitle}
              locale={builderLocale}
              intro={canOpenCheckout
                ? { cs: 'Nepovinná doporučení pro přesnější dokument.', en: 'Optional suggestions for a more precise document.', ua: 'Необов’язкові рекомендації для точнішого документа.' }[builderLocale]
                : { cs: 'Nejdříve vyplňte povinné údaje.', en: 'Complete the required details first.', ua: 'Спочатку заповніть обов’язкові дані.' }[builderLocale]}
              warnings={canOpenCheckout ? riskAnalysis.warnings : null}
              okText={ui.sidebar.riskOk}
              disclaimer={ui.sidebar.riskDisclaimer}
            />
            {isExpatLeaseLocale(builderLocale) && ui.sidebar.expatDeliverables?.length ? (
              <section>
                <h3 className="text-lg leading-snug">{ui.sidebar.expatDeliverablesTitle}</h3>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-sand">
                  {ui.sidebar.expatDeliverables.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ) : null}
            {previewSections.length > 0 ? (
              <ContractPreview
                sections={previewSections}
                title={ui.sidebar.documentTitle}
                labels={contractPreviewLabels ?? undefined}
                dateLocale={previewDateLocale}
              />
            ) : (
                <section>
                  <h3 className="text-lg leading-snug">{ui.sidebar.previewTitle}</h3>
                  <p className="mb-4 mt-1 text-sm leading-6 text-sand-dim">{ui.sidebar.previewHint}</p>
                  <PaperText text={previewContract} />
                </section>
            )}
            <details className="fold">
              <summary><span className="fold__title">{ui.sidebar.protocolTitle}</span></summary>
              <div className="fold__body">
                <p className="mb-4 text-sm leading-6 text-sand-dim">{ui.sidebar.protocolHint}</p>
                <PaperText text={handoverProtocol} />
              </div>
            </details>

            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="lease"
                tier={formData.tier}
                packageKey={packageConfig?.key ?? null}
                documentLabel={ui.sidebar.checkoutDocument}
                summaryCopy={ui.checkoutSummary}
                locale={builderLocale}
                onUpgrade={() => setFormData((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />

              {issues.length === 0 && (
                <BasicTierNotice contractType="lease" tier={formData.tier} packageKey={packageConfig?.key} data={formData} locale={builderLocale} />
              )}
              <button
                type="button"
                data-testid="lease-open-checkout"
                data-builder-generate=""
                onClick={openCheckout}
                disabled={!canOpenCheckout || isLoadingPreview}
                aria-busy={isLoadingPreview}
                className="site-button-primary w-full"
              >
                {ui.sidebar.generateCta.replace(/\s*→$/, '')}
              </button>
              {previewLoadFailed ? (
                <p role="alert" className="mt-3 text-sm leading-6 text-red-400">
                  {ui.validation.previewLoadError}
                </p>
              ) : null}
              {!canOpenCheckout ? (
                <p className="mt-3 text-sm leading-6 text-sand">
                  {ui.validation.alertPrefix}: {requiredFieldsMissing.join(', ')}.
                </p>
              ) : null}

              <p className="mt-3 text-center text-sm leading-6 text-sand-dim">
                {ui.sidebar.generateHint}
              </p>
            </BuilderCheckoutPanel>
          </aside>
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
          contractData={formData}
          error={paymentError}
          isProcessing={isProcessing}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </BuilderIssuesProvider>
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

