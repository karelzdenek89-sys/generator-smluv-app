'use client';

import { use, useEffect, useMemo, useRef } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import { usePackageKeyFromUrl } from '@/lib/use-package-key';
import Link from 'next/link';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import ContractPreview from '@/app/components/ContractPreview';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { checkoutErrorMessage, leaveCheckout, requestCheckoutUrl } from '@/lib/checkout-client';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import type { StoredContractData } from '@/lib/contracts';
import { getThematicPackageConfig } from '@/lib/packages';
import { getPackageBuilderFlowCopy, getPackageUpsellCopy } from '@/lib/i18n/package-upsell';
import { getCarFormUi } from '@/lib/i18n/expat-builder-forms';
import { carRiskWarnings, carValidationFields } from '@/lib/i18n/expat-builder-risk';
import {
  buildExpatPreviewSections,
  getExpatPreviewLabels,
} from '@/lib/i18n/expat-contract-preview';
import PaymentModal from '@/app/components/LazyPaymentModal';
import { useBuilderLocale, useBuilderDocumentTitle } from '@/app/components/BuilderLocaleNotice';
import LocalizedBuilderShell from '@/app/components/LocalizedBuilderShell';
import {
  getBuilderLocaleFromSearchParams,
  type BuilderSearchParams,
} from '@/lib/locale';
import { parseCzkCents } from '@/lib/money';
import BuilderUserRoleField from '@/app/components/partners/BuilderUserRoleField';
import CebiaBanner from '@/app/components/partners/CebiaBanner';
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

type PaymentMethod = 'cash' | 'transfer';

type CarSaleFormData = {
  partnerUserRole: PartnerUserRole;
  sellerName: string;
  sellerId: string;
  sellerAddress: string;
  sellerOP: string;
  sellerEmail: string;
  sellerPhone: string;

  buyerName: string;
  buyerId: string;
  buyerAddress: string;
  buyerOP: string;
  buyerEmail: string;
  buyerPhone: string;

  carMake: string;
  carModel: string;
  carVIN: string;
  carPlate: string;
  carYear: string;
  carFirstRegistration: string;
  carMileage: string;
  carColor: string;
  fuelType: string;
  engineCapacity: string;
  powerKW: string;
  techCardNumber: string;
  stkValidUntil: string;
  emissionsValidUntil: string;
  previousOwnersCount: string;
  vehicleOrigin: string;

  priceAmount: string;
  priceWords: string;
  paymentMethod: PaymentMethod;
  bankAccount: string;
  variableSymbol: string;
  paymentDueDays: string;
  handoverDate: string;
  handoverPlace: string;
  ownershipTransferMoment: 'payment' | 'handover';

  keysCount: string;
  tiresInfo: string;
  documentsIncluded: string;
  equipmentIncluded: string;
  knownDefects: string;
  serviceHistory: boolean;
  accidentHistory: boolean;
  strictWarranties: boolean;

  isPledged: boolean;
  isInLeasing: boolean;
  hasThirdPartyRights: boolean;
  odometerGuaranteed: boolean;
  buyerInspectedVehicle: boolean;
  testDriveCompleted: boolean;
  mechanicInspectionOffered: boolean;
  buyerLatePenalty: string;
  sellerLatePenalty: string;
  hiddenDefectPenalty: string;
  declarationPenalty: string;

  notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

const inputClass = 'site-input';

const textareaClass = 'site-textarea';

const cardClass = builderSectionClass;

function CarSaleBuilderContent() {
  const packageKeyFromUrl = usePackageKeyFromUrl();
  const builderLocale = useBuilderLocale();
  const ui = useMemo(() => getCarFormUi(builderLocale), [builderLocale]);
  // Balíček je aktivní nabídka i v cizojazyčném builderu — musí být v jeho jazyce.
  const packageUpsell = useMemo(
    () => getPackageUpsellCopy('vehicle_sale', builderLocale),
    [builderLocale],
  );
  const packageFlowCopy = useMemo(
    () => getPackageBuilderFlowCopy('vehicle_sale', builderLocale),
    [builderLocale],
  );
  useBuilderDocumentTitle(builderLocale, {
    en: 'Car purchase agreement — online form | SmlouvaHned',
    ua: 'Договір купівлі-продажу авто — онлайн-форма | SmlouvaHned',
  });
  const fl = (k: string, cs: string) => ui.fields[k] ?? cs;
  const sec = (k: string, title: string, subtitle?: string) => {
    const s = ui.sections[k];
    return { title: s?.title ?? title, subtitle: s?.subtitle ?? subtitle };
  };
  const previewLabels = useMemo(() => getExpatPreviewLabels(builderLocale), [builderLocale]);
  const packageConfig = getThematicPackageConfig(packageKeyFromUrl);
  const packageKey = packageConfig?.key ?? null;
  const isVehiclePackage = packageConfig?.key === 'vehicle_sale';

  const [formData, setFormData, draftReady] = useBuilderDraft<CarSaleFormData>({
    partnerUserRole: 'unknown',
    sellerName: '',
    sellerId: '',
    sellerAddress: '',
    sellerOP: '',
    sellerEmail: '',
    sellerPhone: '',

    buyerName: '',
    buyerId: '',
    buyerAddress: '',
    buyerOP: '',
    buyerEmail: '',
    buyerPhone: '',

    carMake: '',
    carModel: '',
    carVIN: '',
    carPlate: '',
    carYear: '',
    carFirstRegistration: '',
    carMileage: '',
    carColor: '',
    fuelType: '',
    engineCapacity: '',
    powerKW: '',
    techCardNumber: '',
    stkValidUntil: '',
    emissionsValidUntil: '',
    previousOwnersCount: '',
    vehicleOrigin: 'ČR',

    priceAmount: '',
    priceWords: '',
    paymentMethod: 'transfer',
    bankAccount: '',
    variableSymbol: '',
    paymentDueDays: '3',
    handoverDate: '',
    handoverPlace: '',
    ownershipTransferMoment: 'payment',

    keysCount: '2',
    tiresInfo: '',
    documentsIncluded:
      'malý technický průkaz / osvědčení o registraci vozidla, servisní knížka, protokol STK',
    equipmentIncluded: '',
    knownDefects: '',
    serviceHistory: true,
    accidentHistory: false,
    strictWarranties: false,

    isPledged: false,
    isInLeasing: false,
    hasThirdPartyRights: false,
    odometerGuaranteed: true,
    buyerInspectedVehicle: true,
    testDriveCompleted: false,
    mechanicInspectionOffered: false,
    buyerLatePenalty: '0,05',
    sellerLatePenalty: '',
    hiddenDefectPenalty: '',
    declarationPenalty: '',

    notaryUpsell: isVehiclePackage,
    tier: isVehiclePackage ? ('complete' as const) : ('basic' as const),
    disputeResolution: 'court' as const,
  });

  const requiredReadyTracked = useRef(false);

  useEffect(() => {
    if (!isVehiclePackage) return;
    setFormData((prev) => ({
      ...prev,
      tier: 'complete',
      notaryUpsell: true,
    }));
  }, [isVehiclePackage]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: val,
    }));
  };

  const priceCents = parseCzkCents(formData.priceAmount, { numberInput: true });

  const completion = useMemo(() => {
    const required = [
      Boolean(formData.sellerName.trim()),
      Boolean(formData.buyerName.trim()),
      Boolean(formData.carVIN.trim()),
      Boolean(formData.carMake.trim()),
      priceCents !== null,
    ];
    return Math.round((required.filter(Boolean).length / required.length) * 100);
  }, [formData, priceCents]);

  const validationFields = useMemo(
    () => carValidationFields(builderLocale),
    [builderLocale],
  );

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!formData.sellerName.trim()) list.push({ field: 'sellerName', label: validationFields.sellerName });
    if (!formData.buyerName.trim()) list.push({ field: 'buyerName', label: validationFields.buyerName });
    if (!formData.carMake.trim()) list.push({ field: 'carMake', label: validationFields.carMake });
    if (!formData.carVIN.trim()) list.push({ field: 'carVIN', label: validationFields.carVIN });
    if (priceCents === null) list.push({
      field: 'priceAmount', label: validationFields.priceAmount, quiet: !formData.priceAmount,
      message: {
        cs: 'Zadejte kladnou cenu s nejvýše dvěma desetinnými místy.',
        en: 'Enter a positive price with at most two decimal places.',
        ua: 'Введіть додатну ціну, не більш як два знаки після коми.',
      }[builderLocale],
    });
    return list;
  }, [formData, validationFields, priceCents, builderLocale]);

  const {
    issuesState,
    isProcessing,
    setIsProcessing,
    showPreviewModal,
    setShowPreviewModal,
    paymentError,
    setPaymentError,
    checkForm,
    openCheckout,
  } = useBuilderCheckout(issues, builderLocale);

  const requiredFieldsMissing = useMemo(() => issues.map((issue) => issue.label), [issues]);

  useEffect(() => {
    if (!draftReady || requiredFieldsMissing.length > 0 || requiredReadyTracked.current) return;
    requiredReadyTracked.current = trackEvent('builder_required_ready', {
      pathname: '/auto',
      contract_type: 'car_sale',
      source: 'builder',
      surface: 'builder_form',
    });
  }, [draftReady, requiredFieldsMissing]);

  const riskAnalysis = useMemo(() => {
    const { warnings, checkoutBlocked } = carRiskWarnings(builderLocale, formData, (priceCents ?? 0) / 100);
    const penalty = warnings.reduce(
      (sum, w) => sum + (w.level === 'high' ? 18 : w.level === 'medium' ? 10 : 5),
      0,
    );
    const score = Math.max(0, Math.min(100, 100 - penalty));
    return {
      score,
      warnings,
      label:
        score >= 85 ? ui.risk.good : score >= 70 ? ui.risk.average : ui.risk.needsWork,
      checkoutBlocked,
    };
  }, [formData, priceCents, builderLocale, ui.risk]);

  const handoverProtocol = useMemo(() => {
    return `PŘEDÁVACÍ PROTOKOL K VOZIDLU

Prodávající: ${formData.sellerName || '................'}
Kupující: ${formData.buyerName || '................'}

Vozidlo: ${formData.carMake || ''} ${formData.carModel || ''}
VIN: ${formData.carVIN || '................'}
SPZ: ${formData.carPlate || '................'}
Datum předání: ${formData.handoverDate || '................'}
Místo předání: ${formData.handoverPlace || '................'}

1. Stav při předání
- Stav tachometru: ${formData.carMileage || '................'} km
- Počet klíčů: ${formData.keysCount || '................'} ks
- Pneumatiky / kola: ${formData.tiresInfo || '................'}

2. Předané doklady
${formData.documentsIncluded || '................'}

3. Předané příslušenství
${formData.equipmentIncluded || '................'}

4. Známé vady a poškození
${formData.knownDefects || 'Bez výslovně uvedených vad.'}`.trim();
  }, [formData]);

  const previewSections = useMemo(() => {
    try {
      if (!formData.sellerName || (formData.priceAmount && priceCents === null)) return [];
      return buildExpatPreviewSections('car_sale', builderLocale, {
        ...formData,
        contractType: 'car_sale',
        packageKey,
      } as StoredContractData);
    } catch {
      return [];
    }
  }, [formData, packageKey, builderLocale, priceCents]);

  async function handlePayment(addOns: string[], authorization: CheckoutAuthorization) {
    if (issues.length > 0 || riskAnalysis.checkoutBlocked) {
      setShowPreviewModal(false);
      checkForm();
      return;
    }
    setPaymentError(null);

    try {
      setIsProcessing(true);

      const payload = {
        ...formData,
        contractType: 'car_sale' as const,
        packageKey: packageConfig?.key ?? null,
        lang: builderLocale,
      };

      leaveCheckout(await requestCheckoutUrl({
        contractType: 'car_sale',
        deliveryEmail: authorization.deliveryEmail,
        consent: authorization.consent,
        analyticsConsentGranted: authorization.analyticsConsentGranted,
        analyticsAttribution: authorization.analyticsAttribution,
        annexLanguage: authorization.annexLanguage,
        tier: packageConfig ? packageConfig.defaultTier : formData.tier,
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
  }

  return (
    <BuilderIssuesProvider value={issuesState}>
      <main className="site-page contract-builder pb-24">
        <BuilderHeader docType={ui.header.docType} brand={ui.header.brand} locale={builderLocale} />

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
          guideHref={ui.landing.guideHref}
          guideLabel={ui.landing.guideLabel}
          extraFolds={!packageConfig && packageUpsell ? (
            <BuilderPackageFold
              title={packageUpsell.title}
              description={packageUpsell.body}
              notice={packageUpsell.appendixNotice}
              href="/balicek-prodej-vozidla"
              linkLabel={packageUpsell.cta}
            >
              <p>
                {packageFlowCopy?.relatedGuidePrompt}{' '}
                <Link href="/prodej-vozidla" className="link-gold-elegant">
                  {packageFlowCopy?.relatedGuideLabel}
                </Link>
                .
              </p>
            </BuilderPackageFold>
          ) : undefined}
        />

        {packageConfig || builderLocale === 'cs' ? (
          <div className="site-frame">
            {packageConfig ? (
              <BuilderPackageActive
                title={packageUpsell?.title ?? packageConfig.builderTitle}
                description={packageUpsell?.body ?? packageConfig.builderDescription}
                priceHeading={packageFlowCopy?.priceHeading}
                priceLabel={packageConfig.priceLabel}
                backHref="/auto"
                backLabel={packageFlowCopy?.backToStandalone}
              />
            ) : null}
            {builderLocale === 'cs' ? <CebiaBanner sourcePage="auto" /> : null}
          </div>
        ) : null}

        <div className={builderLayoutClass}>
          <div id="formular" className="min-w-0">
            <BuilderFormHeading title={ui.form.title} hint={ui.form.requiredHint} />
            <BuilderUserRoleField
              contractType="car_sale"
              locale={builderLocale}
              value={formData.partnerUserRole}
              onChange={(partnerUserRole) => setFormData((current) => ({ ...current, partnerUserRole }))}
            />
            <section className={cardClass}>
              <SectionTitle
                title={sec('s01', 'Smluvní strany').title}
                subtitle={sec('s01', 'Smluvní strany', 'Doplňte co nejpřesnější identifikaci obou stran. To je základ vymahatelnosti.').subtitle}
              />
              <div className="mb-4">
                <Field label={fl('sellerName', 'Prodávající – celé jméno')}>
                  <input
                    name="sellerName"
                    value={formData.sellerName}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('sellerName', 'Prodávající – celé jméno')} required
                  />
                </Field>
              </div>
              <OptionalFields title={builderLocale === 'en' ? 'More seller details (optional)' : builderLocale === 'ua' ? 'Додаткові дані продавця (необов’язково)' : 'Další údaje prodávajícího (nepovinné)'}>
                <div className="mt-4 grid sm:grid-cols-2 gap-4 mb-4">
                  <Field label={fl('sellerId', 'Prodávající – RČ / datum narození')}>
                    <input
                      name="sellerId"
                      value={formData.sellerId}
                      onChange={handleChange}
                      className={inputClass} aria-label={fl('sellerId', 'Prodávající – RČ / datum narození')}
                    />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5 mb-5">
                  <Field label={fl('sellerAddress', 'Prodávající – adresa')}>
                    <input
                      name="sellerAddress"
                      value={formData.sellerAddress}
                      onChange={handleChange}
                      className={inputClass} aria-label={fl('sellerAddress', 'Prodávající – adresa')}
                    />
                  </Field>
                  <Field label={fl('sellerOP', 'Prodávající – číslo OP')}>
                    <input
                      name="sellerOP"
                      value={formData.sellerOP}
                      onChange={handleChange}
                      className={inputClass} aria-label={fl('sellerOP', 'Prodávající – číslo OP')}
                    />
                  </Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5 mb-6">
                  <Field label={fl('sellerEmail', 'Prodávající – e-mail (volitelné)')}>
                    <input
                      type="email"
                      name="sellerEmail"
                      value={formData.sellerEmail}
                      onChange={handleChange}
                      className={inputClass} aria-label={fl('sellerEmail', 'Prodávající – e-mail (volitelné)')}
                    />
                  </Field>
                  <Field label={fl('sellerPhone', 'Prodávající – telefon (volitelné)')}>
                    <input type="tel"
                      name="sellerPhone"
                      value={formData.sellerPhone}
                      onChange={handleChange}
                      className={inputClass} aria-label={fl('sellerPhone', 'Prodávající – telefon (volitelné)')}
                    />
                  </Field>
                </div>
              </OptionalFields>

              <div className="mt-8">
                <div className="mb-4">
                  <Field label={fl('buyerName', 'Kupující – celé jméno')}>
                    <input
                      name="buyerName"
                      value={formData.buyerName}
                      onChange={handleChange}
                      className={inputClass} aria-label={fl('buyerName', 'Kupující – celé jméno')} required
                    />
                  </Field>
                </div>
                <OptionalFields title={builderLocale === 'en' ? 'More buyer details (optional)' : builderLocale === 'ua' ? 'Додаткові дані покупця (необов’язково)' : 'Další údaje kupujícího (nepovinné)'}>
                  <div className="mt-4 grid sm:grid-cols-2 gap-4 mb-4">
                    <Field label={fl('buyerId', 'Kupující – RČ / datum narození')}>
                      <input
                        name="buyerId"
                        value={formData.buyerId}
                        onChange={handleChange}
                        className={inputClass} aria-label={fl('buyerId', 'Kupující – RČ / datum narození')}
                      />
                    </Field>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5 mb-5">
                    <Field label={fl('buyerAddress', 'Kupující – adresa')}>
                      <input
                        name="buyerAddress"
                        value={formData.buyerAddress}
                        onChange={handleChange}
                        className={inputClass} aria-label={fl('buyerAddress', 'Kupující – adresa')}
                      />
                    </Field>
                    <Field label={fl('buyerOP', 'Kupující – číslo OP')}>
                      <input
                        name="buyerOP"
                        value={formData.buyerOP}
                        onChange={handleChange}
                        className={inputClass} aria-label={fl('buyerOP', 'Kupující – číslo OP')}
                      />
                    </Field>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label={fl('buyerEmail', 'Kupující – e-mail (volitelné)')}>
                      <input
                        type="email"
                        name="buyerEmail"
                        value={formData.buyerEmail}
                        onChange={handleChange}
                        className={inputClass} aria-label={fl('buyerEmail', 'Kupující – e-mail (volitelné)')}
                      />
                    </Field>
                    <Field label={fl('buyerPhone', 'Kupující – telefon (volitelné)')}>
                      <input type="tel"
                        name="buyerPhone"
                        value={formData.buyerPhone}
                        onChange={handleChange}
                        className={inputClass} aria-label={fl('buyerPhone', 'Kupující – telefon (volitelné)')}
                      />
                    </Field>
                  </div>
                </OptionalFields>
              </div>
            </section>

            <section className={cardClass}>
              <SectionTitle
                title={sec('s02', 'Specifikace vozidla').title}
                subtitle={sec('s02', 'Specifikace vozidla', 'Každá změna se okamžitě promítne do náhledu vpravo.').subtitle}
              />
              <div className="grid sm:grid-cols-2 gap-5 mb-5">
                <Field label={fl('carMake', 'Značka')}>
                  <input
                    name="carMake"
                    value={formData.carMake}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('carMake', 'Značka')} required
                  />
                </Field>
                <Field label={fl('carModel', 'Model')}>
                  <input
                    name="carModel"
                    value={formData.carModel}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('carModel', 'Model')}
                  />
                </Field>
              </div>

              <Field className="mb-5" label={fl('carVIN', 'VIN (17 znaků)')}>
                <input
                  name="carVIN"
                  value={formData.carVIN}
                  onChange={handleChange}
                  className={inputClass} aria-label={fl('carVIN', 'VIN (17 znaků)')} required
                />
              </Field>

              <div className="grid sm:grid-cols-3 gap-5 mb-5">
                <Field label={fl('carYear', 'Rok výroby')}>
                  <input
                    type="number"
                    name="carYear"
                    value={formData.carYear}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('carYear', 'Rok výroby')}
                  />
                </Field>
                <Field label={fl('carMileage', 'Nájezd (km)')}>
                  <input
                    type="number"
                    name="carMileage"
                    value={formData.carMileage}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('carMileage', 'Nájezd (km)')}
                  />
                </Field>
                <Field label={fl('carPlate', 'SPZ')}>
                  <input
                    name="carPlate"
                    value={formData.carPlate}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('carPlate', 'SPZ')}
                  />
                </Field>
              </div>

              <div className="grid sm:grid-cols-3 gap-5 mb-5">
                <Field label={fl('carColor', 'Barva')}>
                  <input
                    name="carColor"
                    value={formData.carColor}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('carColor', 'Barva')}
                  />
                </Field>
                <Field label={fl('fuelType', 'Palivo')}>
                  <input
                    name="fuelType"
                    value={formData.fuelType}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('fuelType', 'Palivo')}
                  />
                </Field>
                <Field label={fl('carFirstRegistration', 'První registrace')}>
                  <input
                    name="carFirstRegistration"
                    value={formData.carFirstRegistration}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('carFirstRegistration', 'První registrace')}
                  />
                </Field>
              </div>

              <div className="grid sm:grid-cols-3 gap-5 mb-5">
                <Field label={fl('engineCapacity', 'Objem (cm³)')}>
                  <input
                    name="engineCapacity"
                    value={formData.engineCapacity}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('engineCapacity', 'Objem (cm³)')}
                  />
                </Field>
                <Field label={fl('powerKW', 'Výkon (kW)')}>
                  <input
                    name="powerKW"
                    value={formData.powerKW}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('powerKW', 'Výkon (kW)')}
                  />
                </Field>
                <Field label={fl('techCardNumber', 'Číslo technického průkazu')}>
                  <input
                    name="techCardNumber"
                    value={formData.techCardNumber}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('techCardNumber', 'Číslo technického průkazu')}
                  />
                </Field>
              </div>
              <div className="grid sm:grid-cols-2 gap-5 mb-5">
                <div>
                  <label htmlFor="f-auto-stk" className="site-form-label">{fl('stkValidUntil', 'STK platná do')}</label>
                  <input
                    id="f-auto-stk"
                    type="date"
                    name="stkValidUntil"
                    value={formData.stkValidUntil}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('stkValidUntil', 'STK platná do')}
                  />
                </div>
                <div>
                  <label htmlFor="f-auto-emissions" className="site-form-label">{fl('emissionsValidUntil', 'Emise platné do')}</label>
                  <input
                    id="f-auto-emissions"
                    type="date"
                    name="emissionsValidUntil"
                    value={formData.emissionsValidUntil}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('emissionsValidUntil', 'Emise platné do')}
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label={fl('previousOwnersCount', 'Počet předchozích vlastníků')}>
                  <input
                    type="number"
                    name="previousOwnersCount"
                    value={formData.previousOwnersCount}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('previousOwnersCount', 'Počet předchozích vlastníků')}
                  />
                </Field>
                <Field label={fl('vehicleOrigin', 'Původ vozidla')}>
                  <input
                    name="vehicleOrigin"
                    value={formData.vehicleOrigin}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('vehicleOrigin', 'Původ vozidla')}
                  />
                </Field>
              </div>
            </section>

            <section className={cardClass}>
              <SectionTitle
                title={sec('s03', 'Cena, úhrada a předání').title}
                subtitle={sec('s03', 'Cena, úhrada a předání', 'Tyto údaje se okamžitě propsají do smlouvy.').subtitle}
              />
              <div className="grid sm:grid-cols-2 gap-5 mb-5">
                <Field label={fl('priceAmount', 'Kupní cena (Kč)')}>
                  <input
                    type="number"
                    name="priceAmount" min="0.01" step="0.01"
                    value={formData.priceAmount}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('priceAmount', 'Kupní cena (Kč)')} required
                  />
                </Field>
                <Field label={fl('priceWords', 'Kupní cena slovy')}>
                  <input
                    name="priceWords"
                    value={formData.priceWords}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('priceWords', 'Kupní cena slovy')}
                  />
                </Field>
                <Field label={{ cs: 'Způsob úhrady', en: 'Payment method', ua: 'Спосіб оплати' }[builderLocale]}>
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    className={inputClass}
                    aria-label={{ cs: 'Způsob úhrady', en: 'Payment method', ua: 'Спосіб оплати' }[builderLocale]}
                  >
                    <option value="transfer">{fl('payment_transfer', 'Bankovní převod')}</option>
                    <option value="cash">{fl('payment_cash', 'Hotovost')}</option>
                  </select>
                </Field>
              </div>

              {formData.paymentMethod === 'transfer' ? (
                <div className="grid sm:grid-cols-2 gap-5 mb-5">
                  <Field label={fl('bankAccount', 'Číslo účtu prodávajícího')}>
                    <input
                      name="bankAccount"
                      value={formData.bankAccount}
                      onChange={handleChange}
                      className={inputClass} aria-label={fl('bankAccount', 'Číslo účtu prodávajícího')}
                    />
                  </Field>
                  <Field label={fl('variableSymbol', 'Variabilní symbol')}>
                    <input
                      name="variableSymbol"
                      value={formData.variableSymbol}
                      onChange={handleChange}
                      className={inputClass} aria-label={fl('variableSymbol', 'Variabilní symbol')}
                    />
                  </Field>
                  <Field label={fl('paymentDueDays', 'Splatnost převodu (pracovní dny)')}>
                    <input
                      type="number"
                      name="paymentDueDays"
                      value={formData.paymentDueDays}
                      onChange={handleChange}
                      className={inputClass} aria-label={fl('paymentDueDays', 'Splatnost převodu (pracovní dny)')}
                    />
                  </Field>
                </div>
              ) : (
                  <p className="mb-5 max-w-[65ch] text-sm leading-6 text-sand">
                    {fl('cashLimitWarning', 'Za den se sčítají platby téhož plátce stejnému příjemci. Nad 270 000 Kč zvolte převod. Od 10. 7. 2027 platí pro obchodníky i limit 10 000 EUR nebo jeho ekvivalent včetně zjevně souvisejících plateb. Aplikace kontroluje jen zadanou cenu v Kč.')}
                  </p>
              )}

              <div className="grid sm:grid-cols-2 gap-5 mb-5">
                <Field label={fl('handoverDate', 'Datum předání')}>
                  <input
                    type="date"
                    name="handoverDate"
                    value={formData.handoverDate}
                    onChange={handleChange}
                    aria-label={fl('handoverDate', 'Datum předání')}
                    className={inputClass}
                  />
                </Field>
                <Field label={fl('handoverPlace', 'Místo předání')}>
                  <input
                    name="handoverPlace"
                    value={formData.handoverPlace}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('handoverPlace', 'Místo předání')}
                  />
                </Field>
              </div>

              <Field label={{ cs: 'Okamžik přechodu vlastnictví', en: 'When ownership passes', ua: 'Момент переходу права власності' }[builderLocale]}>
                <select
                  name="ownershipTransferMoment"
                  value={formData.ownershipTransferMoment}
                  onChange={handleChange}
                  className={inputClass}
                  aria-label={{ cs: 'Okamžik přechodu vlastnictví', en: 'When ownership passes', ua: 'Момент переходу права власності' }[builderLocale]}
                >
                  <option value="payment">{fl('ownershipTransfer_payment', 'Vlastnictví přechází zaplacením')}</option>
                  <option value="handover">{fl('ownershipTransfer_handover', 'Vlastnictví přechází předáním')}</option>
                </select>
              </Field>
            </section>

            <section className={cardClass}>
              <SectionTitle
                title={sec('s04', 'Technický stav a předání').title}
                subtitle={sec('s04', 'Technický stav a předání', 'Tato část chrání hlavně prodávajícího proti budoucím sporům.').subtitle}
              />
              <div className="grid sm:grid-cols-2 gap-5 mb-5">
                <Field label={{ cs: 'Počet klíčů', en: 'Number of keys', ua: 'Кількість ключів' }[builderLocale]}>
                  <input
                    type="number"
                    name="keysCount"
                    value={formData.keysCount}
                    onChange={handleChange}
                    className={inputClass} aria-label={{ cs: 'Počet klíčů', en: 'Number of keys', ua: 'Кількість ключів' }[builderLocale]}
                  />
                </Field>
                <Field label={{ cs: 'Pneumatiky / kola', en: 'Tyres / wheels', ua: 'Шини / колеса' }[builderLocale]}>
                  <input
                    name="tiresInfo"
                    value={formData.tiresInfo}
                    onChange={handleChange}
                    className={inputClass} aria-label={{ cs: 'Pneumatiky / kola', en: 'Tyres / wheels', ua: 'Шини / колеса' }[builderLocale]}
                  />
                </Field>
              </div>

              <div className="mb-4">
                <Field label={{ cs: 'Známé vady', en: 'Known defects', ua: 'Відомі недоліки' }[builderLocale]}>
                  <textarea
                    name="knownDefects"
                    value={formData.knownDefects}
                    onChange={handleChange}
                    className={textareaClass} aria-label={{ cs: 'Známé vady', en: 'Known defects', ua: 'Відомі недоліки' }[builderLocale]} placeholder={{ cs: 'Lak, koroze, motor, převodovka, podvozek, elektronika, klima, interiér', en: 'Paint, rust, engine, gearbox, chassis, electronics, air conditioning, interior', ua: 'Лак, корозія, двигун, коробка передач, шасі, електроніка, кондиціонер, салон' }[builderLocale]}
                  />
                </Field>
              </div>

              <div className="mb-4">
                <Field label={{ cs: 'Předané doklady', en: 'Documents handed over', ua: 'Передані документи' }[builderLocale]}>
                  <textarea
                    name="documentsIncluded"
                    value={formData.documentsIncluded}
                    onChange={handleChange}
                    className={textareaClass} aria-label={{ cs: 'Předané doklady', en: 'Documents handed over', ua: 'Передані документи' }[builderLocale]}
                  />
                </Field>
              </div>

              <Field label={{ cs: 'Předané příslušenství a výbava', en: 'Accessories and equipment handed over', ua: 'Передані аксесуари та обладнання' }[builderLocale]}>
                <textarea
                  name="equipmentIncluded"
                  value={formData.equipmentIncluded}
                  onChange={handleChange}
                  className={textareaClass} aria-label={{ cs: 'Předané příslušenství a výbava', en: 'Accessories and equipment handed over', ua: 'Передані аксесуари та обладнання' }[builderLocale]} placeholder={{ cs: 'Sada kol, rezervní klíč, střešní nosič, rádio, zimní pneu', en: 'Set of wheels, spare key, roof rack, radio, winter tyres', ua: 'Комплект коліс, запасний ключ, багажник на дах, радіо, зимові шини' }[builderLocale]}
                />
              </Field>
            </section>

            <section className={cardClass}>
              <SectionTitle
                title={sec('s05', 'Právní nastavení').title}
                subtitle={sec('s05', 'Právní nastavení', 'Přepínače mění obsah smlouvy i risk score.').subtitle}
              />
              <div className="rows">
                <CheckRow onChange={handleChange}
                  name="serviceHistory"
                  checked={formData.serviceHistory}
                  label={fl('serviceHistory', 'Servisní historie k dispozici')}
                  hint={{ cs: 'Ve smlouvě se uvede, že je servisní historie nebo knížka předána.', en: 'The contract will state that the service history or service book is handed over.', ua: 'У договорі буде зазначено, що сервісну історію або книжку передано.' }[builderLocale]}
                />
                <CheckRow onChange={handleChange}
                  name="accidentHistory"
                  checked={formData.accidentHistory}
                  label={fl('accidentHistory', 'Vozidlo bylo havarováno')}
                  hint={{ cs: 'Pokud ano, je lepší to přiznat výslovně a přesně.', en: 'If so, it is better to state it explicitly and precisely.', ua: 'Якщо так, краще зазначити це прямо й точно.' }[builderLocale]}
                />
                <CheckRow onChange={handleChange}
                  name="strictWarranties"
                  checked={formData.strictWarranties}
                  label={fl('strictWarranties', 'Záruka za jakost 6 měsíců')}
                  hint={{ cs: 'Dobrovolný závazek prodávajícího nad rámec zákonných práv z vad.', en: 'A voluntary commitment by the seller, on top of statutory rights from defects.', ua: 'Добровільне зобов’язання продавця понад законні права щодо недоліків.' }[builderLocale]}
                />
                <CheckRow onChange={handleChange}
                  name="odometerGuaranteed"
                  checked={formData.odometerGuaranteed}
                  label={fl('odometerGuaranteed', 'Garantovat stav tachometru')}
                  hint={{ cs: 'Silnější ochrana kupujícího, ale jen pokud jste si tím jisti.', en: 'Stronger protection for the buyer, but only if you are certain about it.', ua: 'Сильніший захист покупця, але лише якщо ви в цьому впевнені.' }[builderLocale]}
                />
                <CheckRow onChange={handleChange}
                  name="buyerInspectedVehicle"
                  checked={formData.buyerInspectedVehicle}
                  label={fl('buyerInspectedVehicle', 'Kupující vozidlo prohlédl')}
                  hint={{ cs: 'Doporučená volba. Snižuje prostor pro pozdější námitky.', en: 'Recommended. Leaves less room for later objections.', ua: 'Рекомендовано. Зменшує простір для пізніших заперечень.' }[builderLocale]}
                />
                <CheckRow onChange={handleChange}
                  name="testDriveCompleted"
                  checked={formData.testDriveCompleted}
                  label={fl('testDriveCompleted', 'Proběhla zkušební jízda')}
                  hint={{ cs: 'Zkušební jízda proběhla před podpisem smlouvy. Uvede se v sekci prohlídky.', en: 'The test drive took place before signing. It is stated in the inspection section.', ua: 'Тест-драйв відбувся до підписання договору. Зазначається в розділі огляду.' }[builderLocale]}
                />
                <CheckRow onChange={handleChange}
                  name="mechanicInspectionOffered"
                  checked={formData.mechanicInspectionOffered}
                  label={fl('mechanicInspectionOffered', 'Kupující měl možnost prověřit vozidlo mechanikem')}
                  hint={{ cs: 'Prodávající umožnil nezávislou technickou prohlídku. Posiluje postavení při případném sporu o vady.', en: 'The seller allowed an independent technical inspection. Strengthens the position in a possible dispute over defects.', ua: 'Продавець дозволив незалежний технічний огляд. Зміцнює позицію в можливому спорі щодо недоліків.' }[builderLocale]}
                />
                <CheckRow onChange={handleChange}
                  name="isPledged"
                  checked={formData.isPledged}
                  label={fl('isPledged', 'Na vozidle vázne zástava')}
                  hint={{ cs: 'Musí být výslovně uvedeno.', en: 'Must be stated explicitly.', ua: 'Має бути прямо зазначено.' }[builderLocale]}
                />
                <CheckRow onChange={handleChange}
                  name="isInLeasing"
                  checked={formData.isInLeasing}
                  label={fl('isInLeasing', 'Vozidlo je v leasingu / financování')}
                  hint={{ cs: 'Zásadní právní informace.', en: 'Essential legal information.', ua: 'Важлива правова інформація.' }[builderLocale]}
                />
                <CheckRow onChange={handleChange}
                  name="hasThirdPartyRights"
                  checked={formData.hasThirdPartyRights}
                  label={fl('hasThirdPartyRights', 'Existují práva třetích osob')}
                  hint={{ cs: 'Např. společné vlastnictví, zajištění, omezení.', en: 'E.g. joint ownership, security interests, restrictions.', ua: 'Напр. спільна власність, забезпечення, обмеження.' }[builderLocale]}
                />
              </div>

              <div className="mt-6 grid sm:grid-cols-2 gap-4">
                <Field label={fl('buyerLatePenalty', 'Pokuta kupujícího za prodlení (% denně)')}>
                  <input
                    name="buyerLatePenalty"
                    value={formData.buyerLatePenalty}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('buyerLatePenalty', 'Pokuta kupujícího za prodlení (% denně)')}
                  />
                </Field>
                <Field label={fl('sellerLatePenalty', 'Pokuta prodávajícího za pozdní předání (Kč/den)')}>
                  <input
                    type="number"
                    name="sellerLatePenalty"
                    value={formData.sellerLatePenalty}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('sellerLatePenalty', 'Pokuta prodávajícího za pozdní předání (Kč/den)')}
                  />
                </Field>
                <Field label={fl('hiddenDefectPenalty', 'Pokuta za vědomě zatajenou vadu (Kč)')}>
                  <input
                    type="number"
                    name="hiddenDefectPenalty"
                    value={formData.hiddenDefectPenalty}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('hiddenDefectPenalty', 'Pokuta za vědomě zatajenou vadu (Kč)')}
                  />
                </Field>
                <Field label={fl('declarationPenalty', 'Pokuta za nepravdivá prohlášení (Kč)')}>
                  <input
                    type="number"
                    name="declarationPenalty"
                    value={formData.declarationPenalty}
                    onChange={handleChange}
                    className={inputClass} aria-label={fl('declarationPenalty', 'Pokuta za nepravdivá prohlášení (Kč)')}
                  />
                </Field>
              </div>
            </section>

            <section className={cardClass}>
              <Field label={fl('disputeResolution', 'Řešení sporů')}>
                <select className={inputClass} name="disputeResolution" value={formData.disputeResolution} onChange={(e) => setFormData(p => ({ ...p, disputeResolution: e.target.value as 'court' | 'mediation' }))} aria-label={fl('disputeResolution', 'Řešení sporů')}>
                  <option value="court">{fl('dispute_court', 'Obecný soud (výchozí)')}</option>
                  <option value="mediation">{fl('dispute_mediation', 'Mediace (zákon č. 202/2012 Sb.)')}</option>
                </select>
              </Field>
            </section>

            <section className={cardClass}>
              {packageConfig ? (
                <>
                  <SectionTitle title={packageFlowCopy?.selectedProductLabel ?? ''} />
                  <p className="text-base text-cream">{packageConfig.title}</p>
                  <p className="mt-1 max-w-[65ch] text-sm leading-6 text-sand">{packageFlowCopy?.selectedProductBody}</p>
                </>
              ) : (
                  <BuilderTierSelector
                    contractType="car_sale"
                    locale={builderLocale}
                    tier={formData.tier}
                    onTierChange={(tier) =>
                      setFormData((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                    }
                  />
              )}
              {!packageConfig ? (
                <p className="mt-6 max-w-[65ch] text-sm leading-6 text-sand-dim">
                  {packageFlowCopy?.relatedPrompt}{' '}
                  <Link href="/balicek-prodej-vozidla" className="link-gold-elegant">
                    {packageFlowCopy?.relatedPackageLabel}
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
              hint={{ cs: 'Počítají se jen povinné údaje.', en: 'Only required details count toward progress.', ua: 'У прогресі враховуються лише обов’язкові дані.' }[builderLocale]}
            />
            <BuilderReview
              title={{ cs: 'Doporučené kontroly', en: 'Suggested checks', ua: 'Рекомендовані перевірки' }[builderLocale]}
              locale={builderLocale}
              intro={requiredFieldsMissing.length === 0
                ? { cs: 'Nepovinná doporučení pro přesnější dokument.', en: 'Optional suggestions for a more precise document.', ua: 'Необов’язкові рекомендації для точнішого документа.' }[builderLocale]
                : { cs: 'Nejdříve vyplňte povinné údaje.', en: 'Complete the required details first.', ua: 'Спочатку заповніть обов’язкові дані.' }[builderLocale]}
              warnings={requiredFieldsMissing.length === 0 ? riskAnalysis.warnings : null}
              okText={{ cs: 'Smlouva je nastavena velmi dobře a obsahuje silná právní prohlášení.', en: 'No further suggestions.', ua: 'Додаткових рекомендацій немає.' }[builderLocale]}
            />
            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title={ui.form.documentLabel} labels={previewLabels} />
            )}
            <details className="fold">
              <summary><span className="fold__title">{{ cs: 'Předávací protokol', en: 'Handover record', ua: 'Протокол передачі' }[builderLocale]}</span></summary>
              <div className="fold__body">
                <p className="mb-4 text-sm leading-6 text-sand-dim">
                  {{ cs: 'Volitelná vyplněná příloha dostupná v objednávce.', en: 'Optional completed annex (in Czech), available in the order.', ua: 'Необов’язковий заповнений додаток (чеською), доступний у замовленні.' }[builderLocale]}
                </p>
                <PaperText text={handoverProtocol} />
              </div>
            </details>

            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="car_sale"
                tier={formData.tier}
                packageKey={packageConfig?.key ?? null}
                documentLabel={ui.form.documentLabel}
                locale={builderLocale}
                onUpgrade={() => setFormData((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />

              {issues.length === 0 && (
                <BasicTierNotice contractType="car_sale" tier={formData.tier} packageKey={packageConfig?.key} data={formData} locale={builderLocale} />
              )}
              <button
                type="button"
                data-builder-generate=""
                onClick={openCheckout}
                disabled={requiredFieldsMissing.length > 0 || riskAnalysis.checkoutBlocked}
                aria-disabled={requiredFieldsMissing.length > 0 || riskAnalysis.checkoutBlocked}
                className="site-button-primary w-full"
              >
                {ui.form.generate.replace(/\s*→$/, '')}
              </button>

              {requiredFieldsMissing.length > 0 ? (
                <p className="mt-3 text-sm leading-6 text-sand">
                  {ui.form.validationPrefix} {requiredFieldsMissing.join(', ')}.
                </p>
              ) : riskAnalysis.checkoutBlocked ? (
                  <p role="alert" className="mt-3 text-sm leading-6 text-red-400">
                    {builderLocale === 'en' ? 'Cash payment over CZK 270,000 is not allowed. Select bank transfer.' : builderLocale === 'ua' ? 'Готівка понад 270 000 Kč заборонена. Оберіть банківський переказ.' : 'Hotovost nad 270 000 Kč není možná. Zvolte bankovní převod.'}
                  </p>
                ) : null}

              <p className="mt-3 text-center text-sm leading-6 text-sand-dim">
                {ui.form.previewHint}
              </p>
            </BuilderCheckoutPanel>
          </aside>
        </div>
      </main>
      {showPreviewModal && (
        <PaymentModal
          sections={previewSections}
          title={ui.form.documentLabel}
          tier={formData.tier}
          onTierChange={(t) => setFormData((prev) => ({ ...prev, tier: t }))}
          contractType="car_sale"
          lang={builderLocale}
          packageKey={packageConfig?.key ?? null}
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

export default function CarSaleBuilderPage({
  searchParams,
}: {
  searchParams: Promise<BuilderSearchParams>;
}) {
  const initialLocale = getBuilderLocaleFromSearchParams(use(searchParams));
  return (
    <LocalizedBuilderShell initialLocale={initialLocale}>
      <CarSaleBuilderContent />
    </LocalizedBuilderShell>
  );
}

