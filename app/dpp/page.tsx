'use client';

import React, { use, useMemo, useState } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { parseLaborPay } from '@/lib/labor-law-validation';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import ContractPreview from '@/app/components/ContractPreview';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { BuilderIssuesNotice, BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { isUnfinishedYear } from '@/lib/date-order';
import { checkoutErrorMessage, CheckoutRequestError, FREE_DOCUMENT_FAILED, leaveCheckout, postOrder, requestCheckoutUrl } from '@/lib/checkout-client';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import { getDppFormUi } from '@/lib/i18n/expat-builder-forms';
import { dppRiskWarnings, dppValidationFields } from '@/lib/i18n/expat-builder-risk';
import {
  buildExpatPreviewSections,
} from '@/lib/i18n/expat-contract-preview';
import type { StoredContractData } from '@/lib/contracts';
import PaymentModal from '@/app/components/LazyPaymentModal';
import BuilderBlockingNotice from '@/app/components/BuilderBlockingNotice';
import { useBuilderLocale, useBuilderDocumentTitle } from '@/app/components/BuilderLocaleNotice';
import LocalizedBuilderShell from '@/app/components/LocalizedBuilderShell';
import {
  getBuilderLocaleFromSearchParams,
  type BuilderSearchParams,
} from '@/lib/locale';
import { getLaborRates } from '@/lib/legal/labor-rates';
import BuilderUserRoleField from '@/app/components/partners/BuilderUserRoleField';
import type { PartnerUserRole } from '@/lib/partners/types';
import { useMonetizationPolicy } from '@/app/components/useMonetizationPolicy';
import { getFreeBasicPdfCopy } from '@/lib/monetization-copy';
import BuilderHeader from '@/app/components/BuilderHeader';
import {
  BuilderCheckoutPanel,
  BuilderFormHeading,
  BuilderMissing,
  BuilderReview,
  Field,
  SectionTitle,
  builderAsideClass,
  builderLayoutClass,
  builderSectionClass,
} from '@/app/components/BuilderFormParts';

/** Bez těchto údajů objednávka neprojde; právě ony nesou hvězdičku. */
const REQUIRED_FIELDS = [
  'employerName', 'employeeName', 'taskDescription', 'workPlace', 'startDate', 'endDate', 'totalRemuneration', 'hourlyRate',
] as const;
/** U pevné odměny se podle hodin hlídá minimální mzda, proto jsou povinné. */
const REQUIRED_WITH_FIXED_PAY = [...REQUIRED_FIELDS, 'estimatedHours'] as const;

type FormData = {
  partnerUserRole: PartnerUserRole;
  employerName: string; employerIco: string; employerAddress: string; employerEmail: string;
  employeeName: string; employeeBirth: string; employeeAddress: string; employeeEmail: string;
  taskDescription: string; taskDetails: string; workPlace: string; estimatedHours: string;
  toolsProvided: 'employer' | 'employee' | 'shared';
  durationType: 'fixed' | 'indefinite'; startDate: string; endDate: string; deadline: string;
  remunerationType: 'fixed' | 'hourly'; totalRemuneration: string; hourlyRate: string;
  paymentAccount: string; paymentDays: string;
  contractDate: string;
  notaryUpsell: boolean;
  tier: 'basic' | 'complete';
};

const inputClass = 'site-input';
const cardClass = builderSectionClass;

function DppPageContent() {
  const builderLocale = useBuilderLocale();
  const ui = useMemo(() => getDppFormUi(builderLocale), [builderLocale]);
  const monetizationPolicy = useMonetizationPolicy('dpp', builderLocale);
  const freeCopy = getFreeBasicPdfCopy(builderLocale);
  useBuilderDocumentTitle(builderLocale, {
    en: 'Agreement to perform work (DPP) — online form | SmlouvaHned',
    ua: 'Договір про виконання роботи (DPP) — онлайн-форма | SmlouvaHned',
  });
  const [form, setForm] = useBuilderDraft<FormData>({
    partnerUserRole: 'unknown',
    employerName: '', employerIco: '', employerAddress: '', employerEmail: '',
    employeeName: '', employeeBirth: '', employeeAddress: '', employeeEmail: '',
    taskDescription: '', taskDetails: '', workPlace: '', estimatedHours: '',
    toolsProvided: 'employer',
    durationType: 'fixed', startDate: '', endDate: '', deadline: '',
    remunerationType: 'fixed', totalRemuneration: '', hourlyRate: '',
    paymentAccount: '', paymentDays: '15',
    contractDate: '', notaryUpsell: false,
    tier: 'basic' as const,
  });
  const [generateAttempted, setGenerateAttempted] = useState(false);

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value }));
  };

  const validationFields = useMemo(() => dppValidationFields(builderLocale), [builderLocale]);

  const risk = useMemo(() => {
    const warnings = dppRiskWarnings(builderLocale, form);
    const penalty = warnings.reduce(
      (sum, w) => sum + (w.level === 'high' ? 20 : w.level === 'medium' ? 12 : 5),
      0,
    );
    const score = Math.max(0, 100 - penalty);
    return {
      score,
      warnings,
      label: score >= 85 ? ui.risk.good : score >= 65 ? ui.risk.average : ui.risk.needsWork,
    };
  }, [form, builderLocale, ui.risk]);

  const previewSections = useMemo(() => {
    try {
      const pay = form.remunerationType === 'hourly' ? form.hourlyRate : form.totalRemuneration;
      if (!form.employerName || (pay && parseLaborPay(pay) === null)) return [];
      return buildExpatPreviewSections('dpp', builderLocale, { ...form, contractType: 'dpp' } as StoredContractData);
    } catch {
      return [];
    }
  }, [form, builderLocale]);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    // § 75 ZP: dohoda musí mít druh práce, místo, dobu a odměnu.
    if (!form.employerName?.trim()) list.push({ field: 'employerName', label: validationFields.employerName });
    if (!form.employeeName?.trim()) list.push({ field: 'employeeName', label: validationFields.employeeName });
    if (!form.taskDescription?.trim()) list.push({ field: 'taskDescription', label: validationFields.taskDescription });
    if (!form.workPlace?.trim()) list.push({ field: 'workPlace', label: validationFields.workPlace });
    if (form.remunerationType !== 'hourly' && !form.estimatedHours) list.push({ field: 'estimatedHours', label: ui.fields.estimatedHours });
    if (!form.startDate) list.push({ field: 'startDate', label: validationFields.startDate });
    if (form.durationType === 'fixed' && !form.endDate) list.push({ field: 'endDate', label: validationFields.endDate });
    const payField = form.remunerationType === 'hourly' ? 'hourlyRate' : 'totalRemuneration';
    if (!form[payField]) list.push({ field: payField, label: validationFields.remuneration });
    return list;
  }, [form, ui.fields, validationFields]);

  const invalidFields = useMemo(
    () => risk.warnings.flatMap(({ blocking, field, text }) => (blocking && field
      ? [{ field, message: text, quiet: field === 'endDate' && isUnfinishedYear(form.endDate) }]
      : [])),
    [form.endDate, risk.warnings],
  );

  const {
    issuesState,
    isProcessing,
    setIsProcessing,
    showPreviewModal,
    setShowPreviewModal,
    paymentError,
    setPaymentError,
    checkForm,
  } = useBuilderCheckout(issues, builderLocale, {
    required: form.remunerationType === 'hourly' ? REQUIRED_FIELDS : REQUIRED_WITH_FIXED_PAY,
    invalid: invalidFields,
  });

  const blockingMessages = risk.warnings.filter((warning) => warning.blocking).map((warning) => warning.text);

  const validateDocument = () => {
    if (issues.length === 0 && blockingMessages.length === 0) {
      setPaymentError(null);
      return true;
    }
    setShowPreviewModal(false);
    checkForm();
    return false;
  };

  const handlePayment = async (addOns: string[], authorization: CheckoutAuthorization) => {
    if (!validateDocument()) return;
    try {
      setIsProcessing(true);
      leaveCheckout(await requestCheckoutUrl({ contractType: 'dpp', deliveryEmail: authorization.deliveryEmail, consent: authorization.consent, analyticsConsentGranted: authorization.analyticsConsentGranted, analyticsAttribution: authorization.analyticsAttribution, annexLanguage: authorization.annexLanguage, tier: form.tier, addOns, notaryUpsell: form.tier !== 'basic', lang: builderLocale, payload: { ...form, contractType: 'dpp', lang: builderLocale } }, builderLocale));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error, builderLocale));
      setIsProcessing(false);
    }
  };

  const handleFreeGenerate = async (authorization: CheckoutAuthorization) => {
    if (!validateDocument()) return;
    try {
      setIsProcessing(true);
      const data = await postOrder<{ freeId?: string; token?: string }>('/api/contracts/free', {
        contractType: 'dpp',
        tier: 'basic',
        lang: builderLocale,
        consent: authorization.consent,
        analyticsConsentGranted: authorization.analyticsConsentGranted,
        analyticsAttribution: authorization.analyticsAttribution,
        payload: { ...form, contractType: 'dpp', tier: 'basic', lang: builderLocale },
      }, builderLocale, FREE_DOCUMENT_FAILED[builderLocale]);
      if (!data.freeId || !data.token) throw new CheckoutRequestError(FREE_DOCUMENT_FAILED[builderLocale]);
      leaveCheckout(`/stahnout?free_id=${encodeURIComponent(data.freeId)}&lang=${encodeURIComponent(builderLocale)}#token=${encodeURIComponent(data.token)}`);
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error, builderLocale));
      setIsProcessing(false);
    }
  };

  const isFreeBasic = form.tier === 'basic' && monetizationPolicy?.mode === 'free_experiment';
  const freeLanding = isFreeBasic;
  const landingBenefits = freeLanding
    ? ui.landing.benefits.map((benefit, index) =>
        index === 1 ? { ...benefit, text: freeCopy.dpp.benefit } : benefit,
      )
    : ui.landing.benefits;
  const landingFaq = freeLanding
    ? ui.landing.faq.map((item, index) =>
        index === ui.landing.faq.length - 1
          ? {
              q: freeCopy.dpp.faqQuestion,
              a: freeCopy.dpp.faqAnswer,
            }
          : item,
      )
    : ui.landing.faq;

  const openPreview = () => {
    setGenerateAttempted(true);
    const formComplete = checkForm();
    if (!formComplete || blockingMessages.length > 0) return;
    setPaymentError(null);
    setShowPreviewModal(true);
  };

  return (
    <BuilderIssuesProvider value={issuesState}>
      <main className="site-page contract-builder pb-24">
        <BuilderHeader docType={ui.header.docType} brand={ui.header.brand} locale={builderLocale} />

        <ContractLandingSection
          badge={ui.landing.badge}
          h1Main={freeLanding ? freeCopy.dpp.h1Main : ui.landing.h1Main}
          h1Accent={freeLanding ? freeCopy.dpp.h1Accent : ui.landing.h1Accent}
          subtitle={freeLanding
            ? freeCopy.dpp.subtitle
            : ui.landing.subtitle}
          benefits={landingBenefits}
          contents={ui.landing.contents}
          whenSuitable={ui.landing.whenSuitable}
          whenOther={ui.landing.whenOther}
          faq={landingFaq}
          ctaLabel={freeLanding ? freeCopy.dpp.landingCta : ui.landing.ctaLabel}
          formId="formular"
          guideHref={ui.landing.guideHref}
          guideLabel={ui.landing.guideLabel}
          monetizationMode={monetizationPolicy?.mode}
          experimentId={monetizationPolicy?.experimentId}
          experimentVariant={monetizationPolicy?.variant}
        />

        <div className={builderLayoutClass}>
          <div className="min-w-0">

            <div id="formular">
              <BuilderFormHeading title={ui.form.title} hint={ui.form.requiredHint} />
              <BuilderUserRoleField
                contractType="dpp"
                locale={builderLocale}
                value={form.partnerUserRole}
                onChange={(partnerUserRole) => setForm((current) => ({ ...current, partnerUserRole }))}
              />

              <section className={cardClass}>
                <SectionTitle title={ui.sections.employer.title} />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={ui.fields.employerName}><input className={inputClass} name="employerName" value={form.employerName} onChange={set} placeholder={ui.page.placeholders.employerName} required /></Field>
                  <Field label={ui.fields.employerIco}><input inputMode="numeric" className={inputClass} name="employerIco" value={form.employerIco} onChange={set} placeholder={ui.page.placeholders.employerIco} /></Field>
                  <Field label={ui.fields.employerAddress}><input className={inputClass} name="employerAddress" value={form.employerAddress} onChange={set} placeholder={ui.page.placeholders.employerAddress} /></Field>
                  <Field label={ui.fields.employerEmail}><input className={inputClass} name="employerEmail" value={form.employerEmail} onChange={set} type="email" placeholder={ui.page.placeholders.employerEmail} /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title={ui.sections.employee.title} />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={ui.fields.employeeName}><input className={inputClass} name="employeeName" value={form.employeeName} onChange={set} placeholder={ui.page.placeholders.employeeName} required /></Field>
                  <Field label={ui.fields.employeeBirth}><input className={inputClass} name="employeeBirth" value={form.employeeBirth} onChange={set} placeholder={ui.page.placeholders.employeeBirth} /></Field>
                  <Field label={ui.fields.employeeAddress}><input className={inputClass} name="employeeAddress" value={form.employeeAddress} onChange={set} placeholder={ui.page.placeholders.employeeAddress} /></Field>
                  <Field label={ui.fields.employeeEmail}><input className={inputClass} name="employeeEmail" value={form.employeeEmail} onChange={set} type="email" placeholder={ui.page.placeholders.employeeEmail} /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title={ui.sections.task.title} subtitle={ui.sections.task.subtitle} />
                <div className="space-y-4">
                  <Field label={ui.fields.taskDescription}>
                    <input className={inputClass} name="taskDescription" value={form.taskDescription} onChange={set} placeholder={ui.page.placeholders.taskDescription} required />
                  </Field>
                  <Field label={ui.fields.taskDetails}>
                    <textarea className="site-textarea" name="taskDetails" value={form.taskDetails} onChange={set} placeholder={ui.page.placeholders.taskDetails} />
                  </Field>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label={ui.fields.workPlace}><input className={inputClass} name="workPlace" value={form.workPlace} onChange={set} placeholder={ui.page.placeholders.workPlace} required /></Field>
                    <Field label={ui.fields.estimatedHours}>
                      <input className={inputClass} name="estimatedHours" value={form.estimatedHours} onChange={set} type="number" min="1" max="300" step="0.5" placeholder={ui.page.placeholders.estimatedHours} />
                    </Field>
                    <Field label={ui.fields.toolsProvided}>
                      <select className={inputClass} name="toolsProvided" value={form.toolsProvided} onChange={set}>
                        <option value="employer">{ui.options.toolsEmployer}</option>
                        <option value="employee">{ui.options.toolsEmployee}</option>
                        <option value="shared">{ui.options.toolsShared}</option>
                      </select>
                    </Field>
                  </div>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title={ui.sections.term.title} />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={ui.fields.durationType}>
                    <select className={inputClass} name="durationType" value={form.durationType} onChange={set}>
                      <option value="fixed">{ui.options.durationFixed}</option>
                      <option value="indefinite">{ui.options.durationIndefinite}</option>
                    </select>
                  </Field>
                  <Field label={ui.fields.startDate}><input className={inputClass} name="startDate" value={form.startDate} onChange={set} type="date" required /></Field>
                  {form.durationType === 'fixed' && <Field label={ui.fields.endDate}><input className={inputClass} name="endDate" value={form.endDate} onChange={set} type="date" min={form.startDate || undefined} required /></Field>}
                  <Field label={ui.fields.deadline}><input className={inputClass} name="deadline" value={form.deadline} onChange={set} type="date" /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title={ui.sections.pay.title} subtitle={ui.sections.pay.subtitle} />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={ui.fields.remunerationType}>
                    <select className={inputClass} name="remunerationType" value={form.remunerationType} onChange={set}>
                      <option value="fixed">{ui.options.payFixed}</option>
                      <option value="hourly">{ui.options.payHourly}</option>
                    </select>
                  </Field>
                  {form.remunerationType === 'fixed'
                    ? <Field label={ui.fields.totalRemuneration}><input className={inputClass} name="totalRemuneration" value={form.totalRemuneration} onChange={set} type="number" min="0.01" step="0.01" placeholder={ui.page.placeholders.totalRemuneration} /></Field>
                    : <Field label={ui.fields.hourlyRate}><input className={inputClass} name="hourlyRate" value={form.hourlyRate} onChange={set} type="number" min={getLaborRates(form.startDate, form.durationType === 'fixed' ? form.endDate : undefined).hourlyMinimum} step="0.01" placeholder={ui.page.placeholders.hourlyRate} /></Field>
                  }
                  <Field label={ui.fields.paymentAccount}><input className={inputClass} name="paymentAccount" value={form.paymentAccount} onChange={set} placeholder={ui.page.placeholders.paymentAccount} /></Field>
                  <Field label={ui.fields.paymentDays}><input className={inputClass} name="paymentDays" value={form.paymentDays} onChange={set} type="number" min="1" /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <BuilderTierSelector
                  contractType="dpp"
                  tier={form.tier}
                  locale={builderLocale}
                  monetizationPolicy={monetizationPolicy}
                  onTierChange={(tier) =>
                    setForm((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                  }
                />
              </section>
            </div>
          </div>

          <aside className={builderAsideClass}>
            <BuilderReview
              title={ui.form.analysisTitle}
              locale={builderLocale}
              verdict={risk.label}
              score={risk.score}
              warnings={risk.warnings}
              okText={ui.page.hints.dppOk ?? ui.page.hints.contractCompliant}
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title={ui.form.documentLabel} />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="dpp"
                tier={form.tier}
                documentLabel={ui.form.documentLabel}
                locale={builderLocale}
                monetizationPolicy={monetizationPolicy}
                onUpgrade={() => setForm((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              {!isProcessing && (
                <BuilderMissing
                  title={ui.form.fillToContinue}
                  items={[
                    !form.employerName && ui.page.sidebarMissing.employerName,
                    !form.employeeName && ui.page.sidebarMissing.employeeName,
                    !form.taskDescription && ui.page.sidebarMissing.taskDescription,
                  ]}
                />
              )}
              {generateAttempted && issues.length === 0 && (
                <BuilderBlockingNotice locale={builderLocale} messages={blockingMessages} />
              )}
              <BuilderIssuesNotice />
              {issues.length === 0 && (
                <BasicTierNotice contractType="dpp" tier={form.tier} data={form} locale={builderLocale} />
              )}
              <button
                type="button"
                data-builder-generate=""
                onClick={openPreview}
                className="site-button-primary w-full"
              >
                {(isFreeBasic ? freeCopy.dpp.builderCta : ui.form.generate).replace(/\s*→$/, '')}
              </button>
              <p className="mt-3 text-center text-sm leading-6 text-sand-dim">
                {freeLanding ? freeCopy.dpp.previewHint : ui.form.previewHint}
              </p>
            </BuilderCheckoutPanel>
          </aside>
        </div>
      </main>
      {showPreviewModal && (
        <PaymentModal
          sections={previewSections}
          title={ui.form.documentLabel}
          tier={form.tier}
          onTierChange={(t) => setForm((prev) => ({ ...prev, tier: t }))}
          contractType="dpp"
          lang={builderLocale}
          onPay={handlePayment}
          monetizationPolicy={monetizationPolicy}
          onFreeGenerate={handleFreeGenerate}
          contractData={form}
          error={paymentError}
          isProcessing={isProcessing}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </BuilderIssuesProvider>
  );
}

export default function DppPage({
  searchParams,
}: {
  searchParams: Promise<BuilderSearchParams>;
}) {
  const initialLocale = getBuilderLocaleFromSearchParams(use(searchParams));
  return (
    <LocalizedBuilderShell initialLocale={initialLocale}>
      <DppPageContent />
    </LocalizedBuilderShell>
  );
}

