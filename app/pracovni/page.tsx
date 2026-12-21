'use client';

import React, { use, useEffect, useId, useMemo, useState } from 'react';
import Link from 'next/link';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import ContractPreview from '@/app/components/ContractPreview';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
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
import { getThematicPackageConfig } from '@/lib/packages';
import { getPackageBuilderFlowCopy, getPackageUpsellCopy } from '@/lib/i18n/package-upsell';
import BuilderUserRoleField from '@/app/components/partners/BuilderUserRoleField';
import type { PartnerUserRole } from '@/lib/partners/types';
import BuilderHeader from '@/app/components/BuilderHeader';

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

const inputClass = 'w-full lg-field border border-white/[0.12] text-white rounded-xl px-4 py-3 outline-none placeholder:text-slate-400 focus:border-[#e8d092]/70 focus:ring-2 focus:ring-[#e8d092]/15 transition';
const cardClass = 'lg-card border border-white/[0.1] rounded-3xl p-6';

function SectionTitle({ index, title, subtitle }: { index: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <div className="text-[11px] font-black uppercase tracking-[0.22em] text-[#e8d092]/90">{index}. {title}</div>
      {subtitle && <p className="mt-2 text-sm text-slate-400">{subtitle}</p>}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const autoId = useId();
  const child = React.isValidElement<{ id?: string }>(children)
    ? React.cloneElement(children, { id: children.props.id ?? autoId })
    : children;
  const targetId = React.isValidElement<{ id?: string }>(child) ? child.props.id : autoId;
  return (
    <label htmlFor={targetId} className="block">
      <span className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">{label}</span>
      {child}
    </label>
  );
}

function PracovniPageContent() {
  const [packageKeyFromUrl, setPackageKeyFromUrl] = useState<string | null>(null);
  const trialWarningId = useId();
  const builderLocale = useBuilderLocale();
  const ui = useMemo(() => getEmploymentFormUi(builderLocale), [builderLocale]);
  const packageConfig = getThematicPackageConfig(packageKeyFromUrl);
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
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [generateAttempted, setGenerateAttempted] = useState(false);

  useEffect(() => {
    setPackageKeyFromUrl(new URLSearchParams(window.location.search).get('package'));
  }, []);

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
      if (!form.employerName) return [];
      return buildExpatPreviewSections('employment', builderLocale, {
        ...form,
        contractType: 'employment',
        packageKey: packageConfig?.key ?? null,
      } as StoredContractData);
    } catch {
      return [];
    }
  }, [form, builderLocale, packageConfig?.key]);

  const handlePayment = async (addOns: string[], authorization: CheckoutAuthorization) => {
    // Validace § 34 ZP — pracovní smlouva BEZ druhu práce, místa a dne nástupu
    // je ze zákona neplatná. Tato pole jsou zde tvrdě povinná.
    const missing: string[] = [];
    if (!form.employerName?.trim()) missing.push(validationFields.employerName);
    if (!form.employeeName?.trim()) missing.push(validationFields.employeeName);
    if (!form.jobTitle?.trim()) missing.push(validationFields.jobTitle);
    if (!form.workPlace?.trim()) missing.push(validationFields.workPlace);
    if (!form.startDate) missing.push(validationFields.startDate);
    if (form.employmentType === 'fixed' && !form.endDate) missing.push(ui.fields.endDate);
    const activePay = form.salaryType === 'hourly' ? form.hourlyRate : form.salary;
    if (!activePay) missing.push(validationFields.salary);
    if (isEmployerStart) {
      if (!form.employerAddress.trim()) missing.push(ui.fields.employerAddress);
      if (!form.employeeAddress.trim()) missing.push(ui.fields.employeeAddress);
      if (!form.professionalDevelopment.trim()) missing.push(ui.fields.professionalDevelopment);
      if (!form.overtimeRules.trim()) missing.push(ui.fields.overtimeRules);
      if (!form.collectiveAgreement.trim()) missing.push(ui.fields.collectiveAgreement);
      if (!form.socialSecurityAuthority.trim()) missing.push(ui.fields.socialSecurityAuthority);
      if (!form.payMethod.trim()) missing.push(ui.fields.payMethod);
      if (!form.workEquipment.trim()) missing.push(ui.fields.workEquipment);
      if (usesRemoteWork && !form.remoteWorkPlace.trim()) missing.push(ui.fields.remoteWorkPlace);
      if (usesRemoteWork && !form.remoteWorkSchedule.trim()) missing.push(ui.fields.remoteWorkSchedule);
    }
    if (missing.length > 0) {
      alert(`${ui.form.validationPrefix} ${missing.join(', ')}.`);
      return;
    }
    const blockingWarnings = risk.warnings.filter((warning) => warning.blocking);
    if (blockingWarnings.length > 0) {
      alert(blockingWarnings.map((warning) => warning.text).join('\n'));
      return;
    }
    try {
      setIsProcessing(true);
      const res = await fetch('/api/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractType: 'employment', deliveryEmail: authorization.deliveryEmail, consent: authorization.consent, analyticsConsentGranted: authorization.analyticsConsentGranted, analyticsAttribution: authorization.analyticsAttribution, annexLanguage: authorization.annexLanguage, tier: packageConfig?.defaultTier ?? form.tier, packageKey: packageConfig?.key ?? null, addOns, notaryUpsell: packageConfig ? true : form.tier !== 'basic', lang: builderLocale, payload: { ...form, contractType: 'employment', packageKey: packageConfig?.key ?? null, lang: builderLocale } }),
      });
      const data = await res.json();
      if (!res.ok || !data?.url) throw new Error();
      window.location.href = data.url;
    } catch {
      alert(ui.form.paymentError);
      setIsProcessing(false);
    }
  };

  const blockingMessages = risk.warnings.filter((warning) => warning.blocking).map((warning) => warning.text);
  const openPreview = () => {
    setGenerateAttempted(true);
    if (blockingMessages.length > 0) return;
    setShowPreviewModal(true);
  };

  const scoreColor = risk.score >= 85 ? 'text-emerald-400' : risk.score >= 65 ? 'text-amber-400' : 'text-red-400';

  return (
    <>
    <main className="min-h-screen bg-transparent text-slate-200 font-sans pb-24">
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
      />

      {isEmployerStart ? (
        <div className="max-w-7xl mx-auto px-4 pt-8 lg:px-8">
          <div className="rounded-[1.75rem] border border-amber-500/25 bg-[rgba(255,255,255,0.04)] p-6">
            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-[#e8d092]">
              {packageUpsell?.badge ?? packageConfig.badge}
            </div>
            <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-3xl">
                <h2 className="text-2xl font-semibold tracking-tight text-white">
                  {packageUpsell?.title ?? packageConfig.builderTitle}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {packageUpsell?.body ?? packageConfig.builderDescription}
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/4 px-5 py-4">
                <div className="text-xs uppercase tracking-[0.18em] text-slate-400">{packageFlowCopy?.priceHeading}</div>
                <div className="mt-2 text-lg font-semibold text-white">{packageConfig.priceLabel}</div>
                <Link href="/pracovni" className="mt-3 inline-block text-xs leading-relaxed text-[#cbbba0] transition hover:text-white">
                  {packageFlowCopy?.backToStandalone}
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : packageUpsell ? (
        <div className="max-w-7xl mx-auto px-4 pt-8 lg:px-8">
          <Link href="/balicek-zamestnavatel" className="interactive-card lg-card block rounded-[1.75rem] border border-[rgba(197,160,89,0.18)] p-6">
            <div className="text-[10px] font-black uppercase tracking-[0.18em] text-[#e8d092]">{packageUpsell.badge}</div>
            <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <h2 className="text-2xl font-semibold tracking-tight text-white">{packageUpsell.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {packageUpsell.body}
                </p>
                {packageUpsell.appendixNotice ? (
                  <p className="mt-3 text-xs leading-6 text-[#bba98c]">{packageUpsell.appendixNotice}</p>
                ) : null}
              </div>
              <span className="text-sm font-semibold text-amber-300">{packageUpsell.cta}</span>
            </div>
          </Link>
        </div>
      ) : null}

      <div className="max-w-7xl mx-auto px-4 py-8 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">

            <div id="formular" className="space-y-6">
              <div className="mb-6 border-t border-white/[0.08] pt-8">
                <h2 className="text-lg font-black text-white uppercase tracking-wide">{ui.form.title}</h2>
                <p className="text-sm text-slate-400 mt-1">{ui.form.requiredHint}</p>
              </div>
              <BuilderUserRoleField
                contractType="employment"
                locale={builderLocale}
                value={form.partnerUserRole}
                onChange={(partnerUserRole) => setForm((current) => ({ ...current, partnerUserRole }))}
              />

              <section className={cardClass}>
                <SectionTitle index="01" title={ui.sections.employer.title} subtitle={ui.sections.employer.subtitle} />
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label={ui.fields.employerName}><input className={inputClass} name="employerName" value={form.employerName} onChange={set} placeholder={ui.page.placeholders.employerName} required /></Field>
                  <Field label={ui.fields.employerIco}><input className={inputClass} name="employerIco" value={form.employerIco} onChange={set} placeholder={ui.page.placeholders.employerIco} /></Field>
                  <Field label={ui.fields.employerAddress}><input className={inputClass} name="employerAddress" value={form.employerAddress} onChange={set} placeholder={ui.page.placeholders.employerAddress} /></Field>
                  <Field label={ui.fields.employerEmail}><input className={inputClass} name="employerEmail" value={form.employerEmail} onChange={set} type="email" placeholder={ui.page.placeholders.employerEmail} /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle index="02" title={ui.sections.employee.title} />
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label={ui.fields.employeeName}><input className={inputClass} name="employeeName" value={form.employeeName} onChange={set} placeholder={ui.page.placeholders.employeeName} required /></Field>
                  <Field label={ui.fields.employeeBirth}><input className={inputClass} name="employeeBirth" value={form.employeeBirth} onChange={set} placeholder={ui.page.placeholders.employeeBirth} /></Field>
                  <Field label={ui.fields.employeeAddress}><input className={inputClass} name="employeeAddress" value={form.employeeAddress} onChange={set} placeholder={ui.page.placeholders.employeeAddress} /></Field>
                  <Field label={ui.fields.employeeEmail}><input className={inputClass} name="employeeEmail" value={form.employeeEmail} onChange={set} type="email" placeholder={ui.page.placeholders.employeeEmail} /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle index="03" title={ui.sections.job.title} subtitle={ui.sections.job.subtitle} />
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label={ui.fields.jobTitle}><input className={inputClass} name="jobTitle" value={form.jobTitle} onChange={set} placeholder={ui.page.placeholders.jobTitle} required /></Field>
                  <Field label={ui.fields.workPlace}><input className={inputClass} name="workPlace" value={form.workPlace} onChange={set} placeholder={ui.page.placeholders.workPlace} required /></Field>
                  <div className="sm:col-span-2">
                    <Field label={ui.fields.jobDescription}>
                      <textarea className="w-full min-h-[80px] resize-y lg-field border border-white/[0.12] text-white rounded-xl px-4 py-3 outline-none placeholder:text-slate-400 focus:border-[#e8d092]/70 transition" name="jobDescription" value={form.jobDescription} onChange={set} placeholder={ui.page.placeholders.jobDescription} />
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
                <SectionTitle index="04" title={ui.sections.term.title} />
                <div className="grid sm:grid-cols-2 gap-4">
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
                      <p id={trialWarningId} className="mt-1.5 text-xs text-red-400 font-medium">⚠ {ui.page.hints.trialMaxWarning(trialLimit)}</p>
                    )}
                  </div>
                  <Field label={ui.fields.noticePeriod}><input className={inputClass} name="noticePeriod" value={form.noticePeriod} onChange={set} type="number" min="2" max="6" /></Field>
                  <label className={`col-span-2 flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition ${form.isManager ? 'border-[#c9a852]/70 bg-[#c9a852]/[0.08] ring-1 ring-[#c9a852]/25' : 'lg-card border-white/[0.1] hover:border-[#e8d092]/35'}`}>
                    <input type="checkbox" name="isManager" checked={form.isManager} onChange={set} className="mt-1 h-5 w-5 accent-amber-500" />
                    <div>
                      <div className="text-sm font-semibold text-white">{ui.fields.isManager}</div>
                      <div className="mt-1 text-xs leading-relaxed text-slate-400">{ui.page.hints.managerRole}</div>
                    </div>
                  </label>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle index="05" title={ui.sections.hours.title} />
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label={ui.fields.workHours}><input className={inputClass} name="workHours" value={form.workHours} onChange={set} type="number" min="0.01" step="0.01" /></Field>
                  <Field label={ui.fields.workSchedule}><input className={inputClass} name="workSchedule" value={form.workSchedule} onChange={set} placeholder={ui.page.placeholders.workSchedule} /></Field>
                  <Field label={ui.fields.breakMinutes}><input className={inputClass} name="breakMinutes" value={form.breakMinutes} onChange={set} type="number" /></Field>
                  <Field label={ui.fields.vacationWeeks}><input className={inputClass} name="vacationWeeks" value={form.vacationWeeks} onChange={set} type="number" /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle index="06" title={ui.sections.pay.title} />
                <div className="grid sm:grid-cols-2 gap-4">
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
                    index="07"
                    title={ui.sections.packageFollowup.title}
                    subtitle={ui.sections.packageFollowup.subtitle}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={ui.fields.socialSecurityAuthority}>
                      <input className={inputClass} name="socialSecurityAuthority" value={form.socialSecurityAuthority} onChange={set} placeholder="např. PSSZ Praha / OSSZ Brno-město" required />
                    </Field>
                    <Field label={ui.fields.payMethod}>
                      <input className={inputClass} name="payMethod" value={form.payMethod} onChange={set} required />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field label={ui.fields.professionalDevelopment}>
                        <textarea className="w-full min-h-[76px] resize-y lg-field border border-white/[0.12] text-white rounded-xl px-4 py-3 outline-none focus:border-[#e8d092]/70" name="professionalDevelopment" value={form.professionalDevelopment} onChange={set} required />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Field label={ui.fields.overtimeRules}>
                        <textarea className="w-full min-h-[76px] resize-y lg-field border border-white/[0.12] text-white rounded-xl px-4 py-3 outline-none focus:border-[#e8d092]/70" name="overtimeRules" value={form.overtimeRules} onChange={set} required />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Field label={ui.fields.collectiveAgreement}>
                        <input className={inputClass} name="collectiveAgreement" value={form.collectiveAgreement} onChange={set} required />
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      <Field label={ui.fields.workEquipment}>
                        <textarea className="w-full min-h-[90px] resize-y lg-field border border-white/[0.12] text-white rounded-xl px-4 py-3 outline-none focus:border-[#e8d092]/70" name="workEquipment" value={form.workEquipment} onChange={set} placeholder="Uveďte vybavení, nebo napište „Bez předávaného vybavení“" required />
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
                <SectionTitle index={isEmployerStart ? '08' : '07'} title={ui.sections.extra.title} subtitle={ui.sections.extra.subtitle} />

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
                  <div className="mt-4 grid sm:grid-cols-2 gap-4">
                    <label htmlFor="nonCompete" className={`flex items-start gap-3 cursor-pointer rounded-xl border p-4 transition ${form.nonCompete ? 'border-[#c9a852]/70 bg-[#c9a852]/[0.08] ring-1 ring-[#c9a852]/25' : 'lg-card border-white/[0.1] hover:border-[#e8d092]/35'}`}>
                      <input id="nonCompete" type="checkbox" name="nonCompete" checked={form.nonCompete} onChange={set} className="mt-0.5 h-4 w-4 accent-amber-500" />
                      <div className="text-sm text-white">{ui.fields.nonCompete}</div>
                    </label>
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

          {/* Sidebar */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
            {/* Watermarked document preview */}
            {previewSections.length > 0 && (
              <ContractPreview
                sections={previewSections}
                title={ui.form.documentLabel}
                labels={getExpatPreviewLabels(builderLocale)}
                dateLocale={getExpatPreviewDateLocale(builderLocale)}
              />
            )}
            <div className={cardClass}>
              <div className="text-[11px] font-black uppercase tracking-[0.22em] text-[#e8d092]/90 mb-4">{ui.form.analysisTitle}</div>
              <div className="flex items-center gap-4 mb-4">
                <div className={`text-5xl font-black ${scoreColor}`}>{risk.score}</div>
                <div><div className={`font-bold ${scoreColor}`}>{risk.label}</div><div className="text-xs text-slate-400">{ui.form.scoreOf}</div></div>
              </div>
              {risk.warnings.length === 0
                ? <p className="text-sm text-emerald-400">{ui.page.hints.contractCompliant}</p>
                : <ul className="space-y-2">{risk.warnings.map((w, i) => (
                    <li key={i} className={`text-xs rounded-lg px-3 py-2 ${w.level === 'high' ? 'bg-red-500/10 text-red-300' : w.level === 'medium' ? 'bg-amber-500/10 text-amber-300' : 'bg-white/[0.05] text-slate-300'}`}>
                      {w.level === 'high' ? '⚠ ' : '▲ '}{w.text}
                    </li>
                  ))}</ul>
              }
            </div>

            <div className={cardClass}>
              <BuilderCheckoutSummary
                contractType="employment"
                tier={form.tier}
                packageKey={packageConfig?.key ?? null}
                documentLabel={ui.form.documentLabel}
                locale={builderLocale}
                onUpgrade={() => setForm((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              {(!form.employerName || !form.employeeName || !form.jobTitle) && !isProcessing && (
                <div className="mt-4 rounded-xl bg-white/[0.03] border border-white/[0.08] px-4 py-3 text-xs text-slate-400 space-y-1">
                  <div className="font-semibold mb-1">{ui.form.fillToContinue}</div>
                  {!form.employerName && <div>• {ui.page.sidebarMissing.employerName}</div>}
                  {!form.employeeName && <div>• {ui.page.sidebarMissing.employeeName}</div>}
                  {!form.jobTitle && <div>• {ui.page.sidebarMissing.jobTitle}</div>}
                </div>
              )}
                              {/* Tlačítko generování */}
                {generateAttempted && (
                  <BuilderBlockingNotice locale={builderLocale} messages={blockingMessages} />
                )}
                <button
                  data-builder-generate=""
                  onClick={openPreview}
                  className="w-full py-5 bg-gradient-to-r from-[#b38d44] via-[#c9a852] to-[#e8d092] text-[#0a0c12] font-black text-base rounded-full hover:brightness-[1.06] transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_14px_36px_-12px_rgba(201,168,82,0.55)] active:scale-[0.98] uppercase tracking-tight"
                >
                  {ui.form.generate}
                </button>

                <p className="mt-3 text-center text-[11px] text-slate-400">
                  {ui.form.previewHint}
                </p>
            </div>
          </div>
        </div>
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
        isProcessing={isProcessing}
        onClose={() => setShowPreviewModal(false)}
      />
    )}
    </>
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


