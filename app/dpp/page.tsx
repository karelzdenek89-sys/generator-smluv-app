'use client';

import React, { use, useId, useMemo, useState } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { isValidMoney } from '@/lib/money';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import ContractPreview from '@/app/components/ContractPreview';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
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
const cardClass = 'builder-card p-6';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const autoId = useId();
  const child = React.isValidElement<{ id?: string }>(children)
    ? React.cloneElement(children, { id: children.props.id ?? autoId })
    : children;
  const targetId = React.isValidElement<{ id?: string }>(child) ? child.props.id : autoId;
  return (
    <label htmlFor={targetId} className="block">
      <span className="site-form-label">{label}</span>
      {child}
    </label>
  );
}

function SectionTitle({ index, title, subtitle }: { index: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-6">
      <div className="builder-kicker">{index}. {title}</div>
      {subtitle && <p className="builder-help mt-2 text-sm">{subtitle}</p>}
    </div>
  );
}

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
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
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
      if (!form.employerName) return [];
      return buildExpatPreviewSections('dpp', builderLocale, { ...form, contractType: 'dpp' } as StoredContractData);
    } catch {
      return [];
    }
  }, [form, builderLocale]);

  const validateDocument = () => {
    // Validace § 75 ZP — DPP musí mít druh práce, místo, dobu a odměnu.
    const missing: string[] = [];
    if (!form.employerName?.trim()) missing.push(validationFields.employerName);
    if (!form.employeeName?.trim()) missing.push(validationFields.employeeName);
    if (!form.taskDescription?.trim()) missing.push(validationFields.taskDescription);
    if (!form.workPlace?.trim()) missing.push(validationFields.workPlace);
    if (!form.startDate) missing.push(validationFields.startDate);
    if (form.durationType === 'fixed' && !form.endDate) missing.push(validationFields.endDate);
    const activePay = form.remunerationType === 'hourly' ? form.hourlyRate : form.totalRemuneration;
    if (!isValidMoney(activePay)) {
      missing.push(validationFields.remuneration);
    }
    if (missing.length > 0) {
      alert(`${ui.form.validationPrefix} ${missing.join(', ')}.`);
      return false;
    }
    const blockingWarnings = risk.warnings.filter((warning) => warning.blocking);
    if (blockingWarnings.length > 0) {
      alert(blockingWarnings.map((warning) => warning.text).join('\n'));
      return false;
    }
    return true;
  };

  const handlePayment = async (addOns: string[], authorization: CheckoutAuthorization) => {
    if (!validateDocument()) return;
    try {
      setIsProcessing(true);
      const res = await fetch('/api/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractType: 'dpp', deliveryEmail: authorization.deliveryEmail, consent: authorization.consent, analyticsConsentGranted: authorization.analyticsConsentGranted, analyticsAttribution: authorization.analyticsAttribution, annexLanguage: authorization.annexLanguage, tier: form.tier, addOns, notaryUpsell: form.tier !== 'basic', lang: builderLocale, payload: { ...form, contractType: 'dpp', lang: builderLocale } }),
      });
      const data = await res.json();
      if (!res.ok || !data?.url) throw new Error();
      window.location.href = data.url;
    } catch {
      alert(ui.form.paymentError);
      setIsProcessing(false);
    }
  };

  const handleFreeGenerate = async (authorization: CheckoutAuthorization) => {
    if (!validateDocument()) return;
    try {
      setIsProcessing(true);
      const res = await fetch('/api/contracts/free', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractType: 'dpp',
          tier: 'basic',
          lang: builderLocale,
          consent: authorization.consent,
          analyticsConsentGranted: authorization.analyticsConsentGranted,
          analyticsAttribution: authorization.analyticsAttribution,
          payload: { ...form, contractType: 'dpp', tier: 'basic', lang: builderLocale },
        }),
      });
      const data = await res.json().catch(() => null) as {
        freeId?: string;
        token?: string;
        error?: string;
      } | null;
      if (!res.ok || !data?.freeId || !data.token) {
        throw new Error(data?.error || ui.form.paymentError);
      }
      window.location.href = `/stahnout?free_id=${encodeURIComponent(data.freeId)}&lang=${encodeURIComponent(builderLocale)}#token=${encodeURIComponent(data.token)}`;
    } catch (error) {
      alert(error instanceof Error ? error.message : ui.form.paymentError);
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

  const blockingMessages = risk.warnings.filter((warning) => warning.blocking).map((warning) => warning.text);
  const openPreview = () => {
    setGenerateAttempted(true);
    if (blockingMessages.length > 0) return;
    setShowPreviewModal(true);
  };

  const scoreColor = risk.score >= 85 ? 'text-emerald-400' : risk.score >= 65 ? 'text-amber-400' : 'text-red-400';

  return (
    <>
    <main className="site-page contract-builder min-h-screen pb-24">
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

      <div className="max-w-7xl mx-auto px-4 py-8 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">

            <div id="formular" className="space-y-6">
              <div className="mb-6 border-t border-white/[0.08] pt-8">
                <h2 className="text-lg font-black text-white uppercase tracking-wide">{ui.form.title}</h2>
                <p className="text-sm text-slate-400 mt-1">{ui.form.requiredHint}</p>
              </div>
              <BuilderUserRoleField
                contractType="dpp"
                locale={builderLocale}
                value={form.partnerUserRole}
                onChange={(partnerUserRole) => setForm((current) => ({ ...current, partnerUserRole }))}
              />

              <section className={cardClass}>
                <SectionTitle index="01" title={ui.sections.employer.title} />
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
                <SectionTitle index="03" title={ui.sections.task.title} subtitle={ui.sections.task.subtitle} />
                <div className="space-y-4">
                  <Field label={ui.fields.taskDescription}>
                    <input className={inputClass} name="taskDescription" value={form.taskDescription} onChange={set} placeholder={ui.page.placeholders.taskDescription} required />
                  </Field>
                  <Field label={ui.fields.taskDetails}>
                    <textarea className="w-full min-h-[80px] resize-y lg-field border border-white/[0.12] text-white rounded-xl px-4 py-3 outline-none placeholder:text-slate-400 focus:border-[#e8d092]/70 transition" name="taskDetails" value={form.taskDetails} onChange={set} placeholder={ui.page.placeholders.taskDetails} />
                  </Field>
                  <div className="grid sm:grid-cols-2 gap-4">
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
                <SectionTitle index="04" title={ui.sections.term.title} />
                <div className="grid sm:grid-cols-2 gap-4">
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
                <SectionTitle index="05" title={ui.sections.pay.title} subtitle={ui.sections.pay.subtitle} />
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label={ui.fields.remunerationType}>
                    <select className={inputClass} name="remunerationType" value={form.remunerationType} onChange={set}>
                      <option value="fixed">{ui.options.payFixed}</option>
                      <option value="hourly">{ui.options.payHourly}</option>
                    </select>
                  </Field>
                  {form.remunerationType === 'fixed'
                    ? <Field label={ui.fields.totalRemuneration}><input className={inputClass} name="totalRemuneration" value={form.totalRemuneration} onChange={set} type="number" min="1" placeholder={ui.page.placeholders.totalRemuneration} /></Field>
                    : <Field label={ui.fields.hourlyRate}><input className={inputClass} name="hourlyRate" value={form.hourlyRate} onChange={set} type="number" min={getLaborRates(form.startDate, form.durationType === 'fixed' ? form.endDate : undefined).hourlyMinimum} step="0.01" placeholder={ui.page.placeholders.hourlyRate} /></Field>
                  }
                  <Field label={ui.fields.paymentAccount}><input className={inputClass} name="paymentAccount" value={form.paymentAccount} onChange={set} placeholder={ui.page.placeholders.paymentAccount} /></Field>
                  <Field label={ui.fields.paymentDays}><input className={inputClass} name="paymentDays" value={form.paymentDays} onChange={set} type="number" min="1" /></Field>
                </div>
              </section>

              <section className={cardClass}>

                <div className="mt-6">
                  <BuilderTierSelector
                    contractType="dpp"
                    tier={form.tier}
                    locale={builderLocale}
                    monetizationPolicy={monetizationPolicy}
                    onTierChange={(tier) =>
                      setForm((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                    }
                  />
                </div>
              </section>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
            {/* Watermarked document preview */}
            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title={ui.form.documentLabel} />
            )}
            <div className={cardClass}>
              <div className="builder-kicker mb-4">{ui.form.analysisTitle}</div>
              <div className="flex items-center gap-4 mb-4">
                <div className={`text-5xl font-black ${scoreColor}`}>{risk.score}</div>
                <div><div className={`font-bold ${scoreColor}`}>{risk.label}</div><div className="text-xs text-slate-400">{ui.form.scoreOf}</div></div>
              </div>
              {risk.warnings.length === 0
                ? <p className="text-sm text-emerald-400">{ui.page.hints.dppOk ?? ui.page.hints.contractCompliant}</p>
                : <ul className="space-y-2">{risk.warnings.map((w, i) => (
                    <li key={i} className={`text-xs rounded-lg px-3 py-2 ${w.level === 'high' ? 'bg-red-500/10 text-red-300' : 'bg-amber-500/10 text-amber-300'}`}>
                      {w.level === 'high' ? '⚠ ' : '▲ '}{w.text}
                    </li>
                  ))}</ul>
              }
            </div>

            <div className={cardClass}>
              <BuilderCheckoutSummary
                contractType="dpp"
                tier={form.tier}
                documentLabel={ui.form.documentLabel}
                locale={builderLocale}
                monetizationPolicy={monetizationPolicy}
                onUpgrade={() => setForm((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              {(!form.employerName || !form.employeeName || !form.taskDescription) && !isProcessing && (
                <div className="mt-4 rounded-xl bg-white/[0.03] border border-white/[0.08] px-4 py-3 text-xs text-slate-400 space-y-1">
                  <div className="font-semibold mb-1">{ui.form.fillToContinue}</div>
                  {!form.employerName && <div>• {ui.page.sidebarMissing.employerName}</div>}
                  {!form.employeeName && <div>• {ui.page.sidebarMissing.employeeName}</div>}
                  {!form.taskDescription && <div>• {ui.page.sidebarMissing.taskDescription}</div>}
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
                  {isFreeBasic ? freeCopy.dpp.builderCta : ui.form.generate}
                </button>

                <p className="mt-3 text-center text-[11px] text-slate-400">
                  {freeLanding ? freeCopy.dpp.previewHint : ui.form.previewHint}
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
        contractType="dpp"
        lang={builderLocale}
        onPay={handlePayment}
        monetizationPolicy={monetizationPolicy}
        onFreeGenerate={handleFreeGenerate}
        isProcessing={isProcessing}
        onClose={() => setShowPreviewModal(false)}
      />
    )}
    </>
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



