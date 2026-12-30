'use client';

import React, { use, useEffect, useId, useMemo, useState } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import { usePackageKeyFromUrl } from '@/lib/use-package-key';
import ContractPreview from '@/app/components/ContractPreview';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { BuilderIssuesNotice, BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { isUnfinishedYear } from '@/lib/date-order';
import { checkoutErrorMessage, leaveCheckout, requestCheckoutUrl } from '@/lib/checkout-client';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import type { StoredContractData } from '@/lib/contracts';
import PaymentModal from '@/app/components/LazyPaymentModal';
import BuilderBlockingNotice from '@/app/components/BuilderBlockingNotice';
import { useBuilderLocale, useBuilderDocumentTitle } from '@/app/components/BuilderLocaleNotice';
import LocalizedBuilderShell from '@/app/components/LocalizedBuilderShell';
import {
  getBuilderLocaleFromSearchParams,
  type BuilderSearchParams,
} from '@/lib/locale';
import { getEmploymentFormUi } from '@/lib/i18n/expat-builder-forms';
import { employmentRiskWarnings, employmentValidationFields } from '@/lib/i18n/expat-builder-risk';
import {
  buildExpatPreviewSections,
  getExpatPreviewDateLocale,
  getExpatPreviewLabels,
} from '@/lib/i18n/expat-contract-preview';
import { getLaborRates, getProportionalMonthlyMinimum } from '@/lib/legal/labor-rates';
import { parseLaborPay } from '@/lib/labor-law-validation';
import { getThematicPackageConfig } from '@/lib/packages';
import { getPackageBuilderFlowCopy, getPackageUpsellCopy } from '@/lib/i18n/package-upsell';
import BuilderUserRoleField from '@/app/components/partners/BuilderUserRoleField';
import type { PartnerUserRole } from '@/lib/partners/types';
import BuilderHeader from '@/app/components/BuilderHeader';
import {
  BuilderCheckoutPanel,
  BuilderFormHeading,
  BuilderMissing,
  BuilderPackageActive,
  BuilderPackageFold,
  BuilderReview,
  CheckRow,
  Field,
  SectionTitle,
  builderAsideClass,
  builderLayoutClass,
  builderSectionClass,
} from '@/app/components/BuilderFormParts';

/** Bez těchto údajů objednávka neprojde; právě ony nesou hvězdičku. */
const REQUIRED_FIELDS = [
  'employerName', 'employeeName', 'jobTitle', 'workPlace', 'startDate', 'endDate', 'salary', 'hourlyRate',
] as const;
const REQUIRED_PACKAGE_FIELDS = [
  ...REQUIRED_FIELDS, 'employerAddress', 'employeeAddress', 'socialSecurityAuthority', 'payMethod',
  'professionalDevelopment', 'overtimeRules', 'collectiveAgreement', 'workEquipment', 'remoteWorkPlace', 'remoteWorkSchedule',
] as const;

type FormData = {
  partnerUserRole: PartnerUserRole;
  employerName: string; employerIco: string; employerAddress: string; employerEmail: string;
  employeeName: string; employeeBirth: string; employeeAddress: string; employeeEmail: string;
  jobTitle: string; jobDescription: string; workPlace: string; remoteWork: string;
  startDate: string; employmentType: 'indefinite' | 'fixed'; endDate: string;
  trialPeriodMonths: string; noticePeriod: string;
  workHours: string; workSchedule: string; breakMinutes: string; vacationWeeks: string;
  salary: string; salaryType: 'monthly' | 'hourly'; hourlyRate: string; payDay: string; bonusDesc: string;
  nonCompete: boolean; nonCompetePeriod: string; breachPenalty: string;
  isManager: boolean;
  professionalDevelopment: string; overtimeRules: string; collectiveAgreement: string;
  socialSecurityAuthority: string; payMethod: string;
  workEquipment: string; equipmentCondition: string;
  remoteWorkPlace: string; remoteWorkSchedule: string;
  remoteWorkCostMode: 'actual' | 'flat_rate' | 'none';
  contractDate: string;
  notaryUpsell: boolean;
  tier: 'basic' | 'complete';
};

const inputClass = 'site-input';
const cardClass = builderSectionClass;

function PracovniPageContent() {
  const packageKeyFromUrl = usePackageKeyFromUrl();
  const trialWarningId = useId();
  const builderLocale = useBuilderLocale();
  const ui = useMemo(() => getEmploymentFormUi(builderLocale), [builderLocale]);
  const packageConfig = getThematicPackageConfig(packageKeyFromUrl);
  const packageKey = packageConfig?.key ?? null;
  // Nabídka balíčku musí být v jazyce builderu; v nepodporovaném jazyce se
  // nevykreslí vůbec, aby cizojazyčný zákazník neviděl český upsell.
  const packageUpsell = useMemo(
    () => getPackageUpsellCopy('employer_start', builderLocale),
    [builderLocale],
  );
  const packageFlowCopy = useMemo(
    () => getPackageBuilderFlowCopy('employer_start', builderLocale),
    [builderLocale],
  );
  const isEmployerStart = packageConfig?.key === 'employer_start';
  useBuilderDocumentTitle(builderLocale, {
    en: 'Employment contract — online form | SmlouvaHned',
    ua: 'Трудовий договір — онлайн-форма | SmlouvaHned',
  });
  const [form, setForm] = useBuilderDraft<FormData>(() => {
    const d = getEmploymentFormUi(builderLocale).page.defaults;
    return {
      partnerUserRole: 'unknown',
      employerName: '', employerIco: '', employerAddress: '', employerEmail: '',
      employeeName: '', employeeBirth: '', employeeAddress: '', employeeEmail: '',
      jobTitle: '', jobDescription: '', workPlace: '', remoteWork: '',
      startDate: '', employmentType: 'indefinite', endDate: '',
      trialPeriodMonths: d.trialPeriodMonths ?? '3',
      noticePeriod: d.noticePeriod ?? '2',
      workHours: d.workHours ?? '40',
      workSchedule: d.workSchedule ?? '',
      breakMinutes: d.breakMinutes ?? '30',
      vacationWeeks: d.vacationWeeks ?? '4',
      salary: '', salaryType: 'monthly', hourlyRate: '', payDay: d.payDay ?? '15', bonusDesc: '',
      nonCompete: false, nonCompetePeriod: d.nonCompetePeriod ?? '12', breachPenalty: d.breachPenalty ?? '50000',
      isManager: false,
      professionalDevelopment: 'Zaškolení pro sjednanou práci a další odborný rozvoj podle potřeb zaměstnavatele a právních předpisů.',
      overtimeRules: 'Práce přesčas může být nařízena nebo dohodnuta pouze v rozsahu a za podmínek zákoníku práce.',
      collectiveAgreement: 'Na pracovní poměr se nevztahuje kolektivní smlouva.',
      socialSecurityAuthority: '',
      payMethod: 'Bezhotovostním převodem na bankovní účet zaměstnance.',
      workEquipment: 'Notebook včetně napájecího adaptéru; přístupové údaje a pracovní účet.',
      equipmentCondition: 'Funkční, bez zjevných vad.',
      remoteWorkPlace: '', remoteWorkSchedule: '', remoteWorkCostMode: 'flat_rate',
      contractDate: '', notaryUpsell: false,
      tier: 'basic' as const,
    };
  });
  const [generateAttempted, setGenerateAttempted] = useState(false);

  useEffect(() => {
    if (!isEmployerStart) return;
    setForm((current) =>
      current.tier === 'complete' && current.notaryUpsell
        ? current
        : { ...current, tier: 'complete', notaryUpsell: true },
    );
  }, [isEmployerStart]);

  const usesRemoteWork = Boolean(form.remoteWork)
    && form.remoteWork !== ui.remoteWorkValues.none;
  const laborRates = getLaborRates(form.startDate, form.employmentType === 'fixed' ? form.endDate : undefined);
  const trialLimit = form.isManager ? 8 : 4;
  const trialLimitExceeded = Number(form.trialPeriodMonths) > trialLimit;
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value }));
  };

  const validationFields = useMemo(
    () => employmentValidationFields(builderLocale),
    [builderLocale],
  );

  const risk = useMemo(() => {
    const warnings = employmentRiskWarnings(builderLocale, form);
    const penalty = warnings.reduce(
      (sum, w) => sum + (w.level === 'high' ? 15 : w.level === 'medium' ? 10 : 5),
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
      const pay = form.salaryType === 'hourly' ? form.hourlyRate : form.salary;
      if (!form.employerName || (pay && parseLaborPay(pay) === null)) return [];
      return buildExpatPreviewSections('employment', builderLocale, {
        ...form,
        contractType: 'employment',
        packageKey,
      } as StoredContractData);
    } catch {
      return [];
    }
  }, [form, builderLocale, packageKey]);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!form.employerName?.trim()) list.push({ field: 'employerName', label: validationFields.employerName });
    if (isEmployerStart && !form.employerAddress.trim()) list.push({ field: 'employerAddress', label: ui.fields.employerAddress });
    if (!form.employeeName?.trim()) list.push({ field: 'employeeName', label: validationFields.employeeName });
    if (isEmployerStart && !form.employeeAddress.trim()) list.push({ field: 'employeeAddress', label: ui.fields.employeeAddress });
    if (!form.jobTitle?.trim()) list.push({ field: 'jobTitle', label: validationFields.jobTitle });
    if (!form.workPlace?.trim()) list.push({ field: 'workPlace', label: validationFields.workPlace });
    if (!form.startDate) list.push({ field: 'startDate', label: validationFields.startDate });
    if (form.employmentType === 'fixed' && !form.endDate) list.push({ field: 'endDate', label: ui.fields.endDate });
    const payField = form.salaryType === 'hourly' ? 'hourlyRate' : 'salary';
    if (!form[payField]) list.push({ field: payField, label: validationFields.salary });
    if (isEmployerStart) {
      const packageFields = [
        'socialSecurityAuthority', 'payMethod', 'professionalDevelopment', 'overtimeRules', 'collectiveAgreement', 'workEquipment',
        ...(usesRemoteWork ? (['remoteWorkPlace', 'remoteWorkSchedule'] as const) : []),
      ] as const;
      for (const field of packageFields) {
        if (!form[field].trim()) list.push({ field, label: ui.fields[field] });
      }
    }
    return list;
  }, [form, isEmployerStart, usesRemoteWork, ui.fields, validationFields]);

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
    required: isEmployerStart ? REQUIRED_PACKAGE_FIELDS : REQUIRED_FIELDS,
    invalid: invalidFields,
  });

  const blockingMessages = risk.warnings.filter((warning) => warning.blocking).map((warning) => warning.text);

  const handlePayment = async (addOns: string[], authorization: CheckoutAuthorization) => {
    if (issues.length > 0 || blockingMessages.length > 0) {
      setShowPreviewModal(false);
      checkForm();
      return;
    }
    setPaymentError(null);
    try {
      setIsProcessing(true);
      leaveCheckout(await requestCheckoutUrl({ contractType: 'employment', deliveryEmail: authorization.deliveryEmail, consent: authorization.consent, analyticsConsentGranted: authorization.analyticsConsentGranted, analyticsAttribution: authorization.analyticsAttribution, annexLanguage: authorization.annexLanguage, tier: packageConfig?.defaultTier ?? form.tier, packageKey: packageConfig?.key ?? null, addOns, notaryUpsell: packageConfig ? true : form.tier !== 'basic', lang: builderLocale, payload: { ...form, contractType: 'employment', packageKey: packageConfig?.key ?? null, lang: builderLocale } }, builderLocale));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error, builderLocale));
      setIsProcessing(false);
    }
  };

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
          extraFolds={!isEmployerStart && packageUpsell ? (
            <BuilderPackageFold
              title={packageUpsell.title}
              description={packageUpsell.body}
              notice={packageUpsell.appendixNotice}
              href="/balicek-zamestnavatel"
              linkLabel={packageUpsell.cta}
            />
          ) : undefined}
        />

        {isEmployerStart ? (
          <div className="site-frame">
            <BuilderPackageActive
              title={packageUpsell?.title ?? packageConfig.builderTitle}
              description={packageUpsell?.body ?? packageConfig.builderDescription}
              priceHeading={packageFlowCopy?.priceHeading}
              priceLabel={packageConfig.priceLabel}
              backHref="/pracovni"
              backLabel={packageFlowCopy?.backToStandalone}
            />
          </div>
        ) : null}

        <div className={builderLayoutClass}>
          <div className="min-w-0">

            <div id="formular">
              <BuilderFormHeading title={ui.form.title} hint={ui.form.requiredHint} />
              <BuilderUserRoleField
                contractType="employment"
                locale={builderLocale}
                value={form.partnerUserRole}
                onChange={(partnerUserRole) => setForm((current) => ({ ...current, partnerUserRole }))}
              />

              <section className={cardClass}>
                <SectionTitle title={ui.sections.employer.title} subtitle={ui.sections.employer.subtitle} />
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
                <SectionTitle title={ui.sections.job.title} subtitle={ui.sections.job.subtitle} />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={ui.fields.jobTitle}><input className={inputClass} name="jobTitle" value={form.jobTitle} onChange={set} placeholder={ui.page.placeholders.jobTitle} required /></Field>
                  <Field label={ui.fields.workPlace}><input className={inputClass} name="workPlace" value={form.workPlace} onChange={set} placeholder={ui.page.placeholders.workPlace} required /></Field>
                  <div className="sm:col-span-2">
                    <Field label={ui.fields.jobDescription}>
                      <textarea className="site-textarea" name="jobDescription" value={form.jobDescription} onChange={set} placeholder={ui.page.placeholders.jobDescription} />
                    </Field>
                  </div>
                  <Field label={ui.fields.remoteWork}>
                    <select aria-label={ui.options.remoteEmpty} className={inputClass} name="remoteWork" value={form.remoteWork} onChange={set}>
                      <option value="">{ui.options.remoteEmpty}</option>
                      <option value={ui.remoteWorkValues.full}>{ui.options.remoteFull}</option>
                      <option value={ui.remoteWorkValues.hybrid}>{ui.options.remoteHybrid}</option>
                      <option value={ui.remoteWorkValues.none}>{ui.options.remoteNo}</option>
                    </select>
                  </Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title={ui.sections.term.title} />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={ui.fields.employmentType}>
                    <select aria-label={ui.options.indefinite} className={inputClass} name="employmentType" value={form.employmentType} onChange={set}>
                      <option value="indefinite">{ui.options.indefinite}</option>
                      <option value="fixed">{ui.options.fixed}</option>
                    </select>
                  </Field>
                  <Field label={ui.fields.startDate}><input className={inputClass} name="startDate" value={form.startDate} onChange={set} type="date" required /></Field>
                  {form.employmentType === 'fixed' && <Field label={ui.fields.endDate}><input className={inputClass} name="endDate" value={form.endDate} onChange={set} type="date" required /></Field>}
                  <div>
                    <Field label={ui.fields.trialMonths}>
                      <input className={inputClass} name="trialPeriodMonths" value={form.trialPeriodMonths} onChange={set} type="number" min="0" max={trialLimit} step="1" aria-describedby={trialLimitExceeded ? trialWarningId : undefined} />
                    </Field>
                    {trialLimitExceeded && (
                      <p id={trialWarningId} className="mt-1.5 text-sm leading-6 text-red-400">{ui.page.hints.trialMaxWarning(trialLimit)}</p>
                    )}
                  </div>
                  <Field label={ui.fields.noticePeriod}><input className={inputClass} name="noticePeriod" value={form.noticePeriod} onChange={set} type="number" min="2" max="6" /></Field>
                  <div className="sm:col-span-2">
                    <CheckRow name="isManager" checked={form.isManager} onChange={set} label={ui.fields.isManager} hint={ui.page.hints.managerRole} />
                  </div>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title={ui.sections.hours.title} />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={ui.fields.workHours}><input className={inputClass} name="workHours" value={form.workHours} onChange={set} type="number" min="0.01" max="40" step="0.01" /></Field>
                  <Field label={ui.fields.workSchedule}><input className={inputClass} name="workSchedule" value={form.workSchedule} onChange={set} placeholder={ui.page.placeholders.workSchedule} /></Field>
                  <Field label={ui.fields.breakMinutes}><input className={inputClass} name="breakMinutes" value={form.breakMinutes} onChange={set} type="number" min="30" /></Field>
                  <Field label={ui.fields.vacationWeeks}><input className={inputClass} name="vacationWeeks" value={form.vacationWeeks} onChange={set} type="number" min="4" /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title={ui.sections.pay.title} />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={ui.fields.salaryType}>
                    <select aria-label={ui.options.monthly} className={inputClass} name="salaryType" value={form.salaryType} onChange={set}>
                      <option value="monthly">{ui.options.monthly}</option>
                      <option value="hourly">{ui.options.hourly}</option>
                    </select>
                  </Field>
                  {form.salaryType === 'monthly'
                    ? <Field label={ui.fields.salary}><input className={inputClass} name="salary" value={form.salary} onChange={set} type="number" min={getProportionalMonthlyMinimum(laborRates.monthlyMinimum, Number(form.workHours) || 40)} step="0.01" placeholder={ui.page.placeholders.salary} /></Field>
                    : <Field label={ui.fields.hourlyRate}><input className={inputClass} name="hourlyRate" value={form.hourlyRate} onChange={set} type="number" min={laborRates.hourlyMinimum} step="0.01" placeholder={ui.page.placeholders.hourlyRate} /></Field>
                  }
                  <Field label={ui.fields.payDay}><input className={inputClass} name="payDay" value={form.payDay} onChange={set} type="number" min="1" max="31" /></Field>
                  <div className="sm:col-span-2">
                    <Field label={ui.fields.bonusDesc}>
                      <input className={inputClass} name="bonusDesc" value={form.bonusDesc} onChange={set} placeholder={ui.page.placeholders.bonusDesc} />
                    </Field>
                  </div>
                </div>
              </section>

              {isEmployerStart ? (
                <section className={cardClass}>
                  <SectionTitle
                    title={ui.sections.packageFollowup.title}
                    subtitle={ui.sections.packageFollowup.subtitle}
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label={ui.fields.socialSecurityAuthority}>
                      <input className={inputClass} name="socialSecurityAuthority" value={form.socialSecurityAuthority} onChange={set} placeholder="např. PSSZ Praha / OSSZ Brno-město" required />
                    </Field>
                    <Field label={ui.fields.payMethod}>
                      <input className={inputClass} name="payMethod" value={form.payMethod} onChange={set} required />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label={ui.fields.professionalDevelopment}>
                        <textarea className="site-textarea" name="professionalDevelopment" value={form.professionalDevelopment} onChange={set} required />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Field label={ui.fields.overtimeRules}>
                        <textarea className="site-textarea" name="overtimeRules" value={form.overtimeRules} onChange={set} required />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Field label={ui.fields.collectiveAgreement}>
                        <input className={inputClass} name="collectiveAgreement" value={form.collectiveAgreement} onChange={set} required />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Field label={ui.fields.workEquipment}>
                        <textarea className="site-textarea" name="workEquipment" value={form.workEquipment} onChange={set} placeholder="Uveďte vybavení, nebo napište „Bez předávaného vybavení“" required />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Field label={ui.fields.equipmentCondition}>
                        <input className={inputClass} name="equipmentCondition" value={form.equipmentCondition} onChange={set} />
                      </Field>
                    </div>
                    {usesRemoteWork ? (
                      <>
                        <Field label={ui.fields.remoteWorkPlace}>
                          <input className={inputClass} name="remoteWorkPlace" value={form.remoteWorkPlace} onChange={set} placeholder="Úplná adresa" required />
                        </Field>
                        <Field label={ui.fields.remoteWorkSchedule}>
                          <input className={inputClass} name="remoteWorkSchedule" value={form.remoteWorkSchedule} onChange={set} placeholder="např. 2 dny týdně po dohodě s vedoucím" required />
                        </Field>
                        <div className="sm:col-span-2">
                          <Field label={ui.fields.remoteWorkCostMode}>
                            <select className={inputClass} name="remoteWorkCostMode" value={form.remoteWorkCostMode} onChange={set}>
                              <option value="flat_rate">{ui.options.remoteCostFlat}</option>
                              <option value="actual">{ui.options.remoteCostActual}</option>
                              <option value="none">{ui.options.remoteCostNone}</option>
                            </select>
                          </Field>
                        </div>
                      </>
                    ) : null}
                  </div>
                </section>
              ) : null}

              {/* Doplňující ustanovení */}
              <section className={cardClass}>
                <SectionTitle title={ui.sections.extra.title} subtitle={ui.sections.extra.subtitle} />

                {/* === VÝBĚR BALÍČKU === */}
                {!packageConfig ? <div className="mt-6">
                  <BuilderTierSelector
                    contractType="employment"
                    locale={builderLocale}
                    tier={form.tier}
                    onTierChange={(tier) =>
                      setForm((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                    }
                  />
                  </div> : null}
                {form.notaryUpsell && (
                  <div className="mt-6 space-y-4">
                    <CheckRow id="nonCompete" name="nonCompete" checked={form.nonCompete} onChange={set} label={ui.fields.nonCompete} />
                    {form.nonCompete && (
                      <Field label={ui.fields.nonCompetePeriod}>
                        <input
                          id="nonCompetePeriod"
                          className={inputClass}
                          name="nonCompetePeriod"
                          value={form.nonCompetePeriod}
                          onChange={set}
                          type="number"
                          min="1"
                          max="12"
                        />
                      </Field>
                    )}
                  </div>
                )}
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
              okText={ui.page.hints.contractCompliant}
            />

            {previewSections.length > 0 && (
              <ContractPreview
                sections={previewSections}
                title={ui.form.documentLabel}
                labels={getExpatPreviewLabels(builderLocale)}
                dateLocale={getExpatPreviewDateLocale(builderLocale)}
              />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="employment"
                tier={form.tier}
                packageKey={packageConfig?.key ?? null}
                documentLabel={ui.form.documentLabel}
                locale={builderLocale}
                onUpgrade={() => setForm((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              {!isProcessing && (
                <BuilderMissing
                  title={ui.form.fillToContinue}
                  items={[
                    !form.employerName && ui.page.sidebarMissing.employerName,
                    !form.employeeName && ui.page.sidebarMissing.employeeName,
                    !form.jobTitle && ui.page.sidebarMissing.jobTitle,
                  ]}
                />
              )}
              {generateAttempted && issues.length === 0 && (
                <BuilderBlockingNotice locale={builderLocale} messages={blockingMessages} />
              )}
              <BuilderIssuesNotice />
              {issues.length === 0 && (
                <BasicTierNotice contractType="employment" tier={form.tier} packageKey={packageConfig?.key} data={form} locale={builderLocale} />
              )}
              <button
                type="button"
                data-builder-generate=""
                onClick={openPreview}
                className="site-button-primary w-full"
              >
                {ui.form.generate.replace(/\s*→$/, '')}
              </button>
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
          tier={form.tier}
          onTierChange={(t) => setForm((prev) => ({ ...prev, tier: t }))}
          packageKey={packageConfig?.key ?? null}
          contractType="employment"
          lang={builderLocale}
          onPay={handlePayment}
          contractData={form}
          error={paymentError}
          isProcessing={isProcessing}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </BuilderIssuesProvider>
  );
}

export default function PracovniPage({
  searchParams,
}: {
  searchParams: Promise<BuilderSearchParams>;
}) {
  const initialLocale = getBuilderLocaleFromSearchParams(use(searchParams));
  return (
    <LocalizedBuilderShell initialLocale={initialLocale}>
      <PracovniPageContent />
    </LocalizedBuilderShell>
  );
}

