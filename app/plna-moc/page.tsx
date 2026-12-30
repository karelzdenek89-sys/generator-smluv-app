'use client';

import React, { use, useMemo } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import ContractPreview from '@/app/components/ContractPreview';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { BuilderIssuesNotice, BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { checkoutErrorMessage, leaveCheckout, requestCheckoutUrl } from '@/lib/checkout-client';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import type { StoredContractData } from '@/lib/contracts';
import { getPoaFormUi } from '@/lib/i18n/expat-builder-forms';
import { poaRiskWarnings, poaValidationFields } from '@/lib/i18n/expat-builder-risk';
import { missingPoaScope } from '@/lib/poa-scope';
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
import BuilderHeader from '@/app/components/BuilderHeader';
import {
  BuilderCheckoutPanel,
  BuilderFormHeading,
  BuilderMissing,
  BuilderReview,
  CheckRow,
  Field,
  SectionTitle,
  builderAsideClass,
  builderLayoutClass,
  builderRadioClass,
  builderSectionClass,
} from '@/app/components/BuilderFormParts';

/** Bez těchto údajů objednávka neprojde; právě ony nesou hvězdičku. */
const REQUIRED_FIELDS = [
  'principalName', 'agentName', 'customScope', 'propertyAddress',
] as const;

type FormData = {
  principalName: string; principalId: string; principalAddress: string; principalEmail: string;
  agentName: string; agentId: string; agentAddress: string; agentEmail: string;
  poaType: 'general' | 'property' | 'court' | 'company' | 'bank';
  propertyAddress: string; courtName: string; caseNumber: string;
  companyName: string; companyIco: string; companyScope: string; bankAccount: string; bankName: string;
  customScope: string;
  validUntil: string; singleUse: boolean; allowSubstitution: boolean;
  agentPenalty: string;
  contractDate: string; notaryUpsell: boolean;
  tier: 'basic' | 'complete';
};

const inputClass = 'site-input';
const cardClass = builderSectionClass;

function PlnaMocPageContent() {
  const builderLocale = useBuilderLocale();
  const ui = useMemo(() => getPoaFormUi(builderLocale), [builderLocale]);
  useBuilderDocumentTitle(builderLocale, {
    en: 'Power of attorney — online form | SmlouvaHned',
    ua: 'Довіреність — онлайн-форма | SmlouvaHned',
  });
  const fl = (k: string, cs: string) => ui.fields[k] ?? cs;
  const sec = (k: string, title: string, subtitle?: string) => {
    const s = ui.sections[k];
    return { title: s?.title ?? title, subtitle: s?.subtitle ?? subtitle };
  };
  const previewLabels = useMemo(() => getExpatPreviewLabels(builderLocale), [builderLocale]);
  const [form, setForm] = useBuilderDraft<FormData>({
    principalName: '', principalId: '', principalAddress: '', principalEmail: '',
    agentName: '', agentId: '', agentAddress: '', agentEmail: '',
    poaType: 'general',
    propertyAddress: '', courtName: '', caseNumber: '',
    companyName: '', companyIco: '', companyScope: '', bankAccount: '', bankName: '',
    customScope: '',
    validUntil: '', singleUse: false, allowSubstitution: false,
    agentPenalty: '',
    contractDate: '', notaryUpsell: false,
    tier: 'basic' as const,
  });

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value }));
  };

  const validationFields = useMemo(() => poaValidationFields(builderLocale), [builderLocale]);

  const risk = useMemo(() => {
    const warnings = poaRiskWarnings(builderLocale, {
      ...form,
      needsNotarized:
        form.notaryUpsell === false &&
        (form.poaType === 'property' || form.poaType === 'company'),
    });
    const penalty = warnings.reduce(
      (sum, w) => sum + (w.level === 'high' ? 20 : w.level === 'medium' ? 10 : 5),
      0,
    );
    const score = Math.max(0, 100 - penalty);
    return {
      score,
      warnings,
      label:
        score >= 85 ? ui.risk.good : score >= 65 ? ui.risk.average : ui.risk.needsWork,
    };
  }, [form, builderLocale, ui.risk]);

  const previewSections = useMemo(() => {
    try {
      if (!form.principalName) return [];
      return buildExpatPreviewSections('power_of_attorney', builderLocale, {
        ...form,
        contractType: 'power_of_attorney',
      } as StoredContractData);
    } catch {
      return [];
    }
  }, [form, builderLocale]);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!form.principalName?.trim()) list.push({ field: 'principalName', label: validationFields.principalName });
    if (!form.agentName?.trim()) list.push({ field: 'agentName', label: validationFields.agentName });
    const field = missingPoaScope(form);
    if (field) list.push({ field, label: validationFields[field] });
    return list;
  }, [form, validationFields]);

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
  } = useBuilderCheckout(issues, builderLocale, { required: REQUIRED_FIELDS });

  const handlePayment = async (addOns: string[], authorization: CheckoutAuthorization) => {
    if (issues.length > 0) {
      setShowPreviewModal(false);
      checkForm();
      return;
    }
    setPaymentError(null);
    try {
      setIsProcessing(true);
      leaveCheckout(await requestCheckoutUrl({ contractType: 'power_of_attorney', deliveryEmail: authorization.deliveryEmail, consent: authorization.consent, analyticsConsentGranted: authorization.analyticsConsentGranted, analyticsAttribution: authorization.analyticsAttribution, annexLanguage: authorization.annexLanguage, tier: form.tier, addOns, notaryUpsell: form.tier !== 'basic', lang: builderLocale, payload: { ...form, contractType: 'power_of_attorney', lang: builderLocale } }, builderLocale));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error, builderLocale));
      setIsProcessing(false);
    }
  };

  const poaTypeLabels: Record<string, string> = {
    general: fl('poaType_general', 'Obecná plná moc'),
    property: fl('poaType_property', 'Nemovitost'),
    court: fl('poaType_court', 'Soud / spor'),
    company: fl('poaType_company', 'Zastoupení společníka nebo akcionáře'),
    bank: fl('poaType_bank', 'Bankovní záležitosti'),
  };

  const landingProps = {
    badge: ui.landing.badge,
    h1Main: ui.landing.h1Main,
    h1Accent: ui.landing.h1Accent,
    subtitle: ui.landing.subtitle,
    benefits: ui.landing.benefits,
    contents: ui.landing.contents,
    whenSuitable: ui.landing.whenSuitable,
    whenOther: ui.landing.whenOther,
    faq: ui.landing.faq,
    ctaLabel: ui.landing.ctaLabel,
    formId: 'formular',
    guideHref: ui.landing.guideHref,
    guideLabel: ui.landing.guideLabel,
  };

  return (
    <BuilderIssuesProvider value={issuesState}>
      <main className="site-page contract-builder pb-24">
        <BuilderHeader docType={ui.header.docType} brand={ui.header.brand} locale={builderLocale} />

        <ContractLandingSection {...landingProps} />

        <div className={builderLayoutClass}>
          <div id="formular" className="min-w-0">
            <BuilderFormHeading title={ui.form.title} hint={ui.form.requiredHint} />
            <section className={cardClass}>
              <SectionTitle title={sec('s01', 'Typ plné moci').title} subtitle={sec('s01', 'Typ plné moci', 'Vyberte typ — podle toho se přizpůsobí text zmocnění.').subtitle} />
              <fieldset>
                <legend className="sr-only">{sec('s01', 'Typ plné moci').title}</legend>
                <div className="rows">
                  {Object.entries(poaTypeLabels).map(([key, label]) => (
                    <label key={key} className="flex min-h-12 cursor-pointer items-center gap-3 py-3 text-base text-cream">
                      <input type="radio" name="poaType" value={key} checked={form.poaType === key} onChange={set} className={builderRadioClass} />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </section>

            <section className={cardClass}>
              <SectionTitle title={sec('s02', 'Zmocnitel').title} subtitle={sec('s02', 'Zmocnitel', 'Osoba udělující plnou moc (oprávňující zmocněnce jednat).').subtitle} />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label={fl('principalName', 'Jméno / název *')}><input className={inputClass} name="principalName" value={form.principalName} onChange={set} placeholder="Jan Novák" required /></Field>
                <Field label={fl('principalId', 'Datum nar. / IČO *')}><input className={inputClass} name="principalId" value={form.principalId} onChange={set} placeholder="01.01.1970" /></Field>
                <Field label={fl('principalAddress', 'Trvalé bydliště / sídlo *')}><input className={inputClass} name="principalAddress" value={form.principalAddress} onChange={set} placeholder="Ulice 1, Praha 1" /></Field>
                <Field label={fl('principalEmail', 'E-mail')}><input className={inputClass} name="principalEmail" value={form.principalEmail} onChange={set} type="email" placeholder="jan@email.cz" /></Field>
              </div>
            </section>

            <section className={cardClass}>
              <SectionTitle title={sec('s03', 'Zmocněnec').title} subtitle={sec('s03', 'Zmocněnec', 'Osoba, která bude jednat za zmocnitele.').subtitle} />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label={fl('agentName', 'Jméno / název *')}><input className={inputClass} name="agentName" value={form.agentName} onChange={set} placeholder="Marie Nováková" required /></Field>
                <Field label={fl('agentId', 'Datum nar. / IČO *')}><input className={inputClass} name="agentId" value={form.agentId} onChange={set} placeholder="05.05.1980" /></Field>
                <Field label={fl('agentAddress', 'Trvalé bydliště / sídlo *')}><input className={inputClass} name="agentAddress" value={form.agentAddress} onChange={set} placeholder="Ulice 5, Brno" /></Field>
                <Field label={fl('agentEmail', 'E-mail')}><input className={inputClass} name="agentEmail" value={form.agentEmail} onChange={set} type="email" placeholder="marie@email.cz" /></Field>
              </div>
            </section>

            <section className={cardClass}>
              <SectionTitle title={sec('s04', 'Rozsah zmocnění').title} />
              <div className="space-y-4">
                {form.poaType === 'property' && <Field label={fl('propertyAddress', 'Adresa / specifikace nemovitosti *')}><input className={inputClass} name="propertyAddress" value={form.propertyAddress} onChange={set} placeholder="Ulice 10, Praha 6, LV č. 123, KÚ Dejvice" /></Field>}
                {form.poaType === 'court' && (
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label={fl('courtName', 'Název soudu')}><input className={inputClass} name="courtName" value={form.courtName} onChange={set} placeholder="Obvodní soud pro Prahu 1" /></Field>
                    <Field label={fl('caseNumber', 'Sp. zn. / č.j.')}><input className={inputClass} name="caseNumber" value={form.caseNumber} onChange={set} placeholder="10 C 123/2026" /></Field>
                  </div>
                )}
                {form.poaType === 'company' && (
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label={fl('companyName', 'Název firmy')}><input className={inputClass} name="companyName" value={form.companyName} onChange={set} placeholder="ABC s.r.o." /></Field>
                    <Field label={fl('companyIco', 'IČO firmy')}><input inputMode="numeric" className={inputClass} name="companyIco" value={form.companyIco} onChange={set} placeholder="12345678" /></Field>
                    <div className="sm:col-span-2"><Field label={fl('companyScope', 'Rozsah jednání')}><input className={inputClass} name="companyScope" value={form.companyScope} onChange={set} placeholder="Účast a hlasování na valné hromadě" /></Field></div>
                    <p className="max-w-[65ch] text-sm leading-6 text-sand-dim sm:col-span-2">
                      {{
                        cs: 'Plná moc platí pro více valných hromad; jen pro jednu zaškrtněte níže jednorázovou plnou moc. Má-li zmocněnec jednat za samotnou společnost, zvolte obecnou plnou moc a jako zmocnitele uveďte společnost.',
                        en: 'The power of attorney covers more than one general meeting; for a single meeting, tick the single-use option below. If the agent is to act for the company itself, choose a general power of attorney and enter the company as the principal.',
                        ua: 'Довіреність діє для кількох загальних зборів; лише для одних позначте нижче одноразову довіреність. Якщо повірений має діяти від імені самого товариства, оберіть загальну довіреність і вкажіть довірителем товариство.',
                      }[builderLocale]}
                    </p>
                  </div>
                )}
                {form.poaType === 'bank' && (
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label={fl('bankAccount', 'Číslo účtu')}><input className={inputClass} name="bankAccount" value={form.bankAccount} onChange={set} placeholder="123456789/0800" /></Field>
                    <Field label={fl('bankName', 'Banka')}><input className={inputClass} name="bankName" value={form.bankName} onChange={set} placeholder="Česká spořitelna" /></Field>
                  </div>
                )}
                {form.poaType === 'general' && (
                  <Field label={fl('scopeDescription', 'Rozsah zmocnění (popište) *')}>
                    <textarea className="site-textarea" name="customScope" value={form.customScope} onChange={set} placeholder={{ cs: 'Zastupování při přebírání zásilek, podpis smluv týkajících se…', en: 'Collecting parcels, signing contracts relating to…', ua: 'Отримання посилок, підписання договорів щодо…' }[builderLocale]} />
                  </Field>
                )}
              </div>
            </section>

            <section className={cardClass}>
              <SectionTitle title={sec('s05', 'Platnost a podmínky').title} />
              <div className="grid sm:grid-cols-2 gap-5 mb-5">
                <Field label={fl('validUntil', 'Platná do (prázdné = do odvolání)')}><input className={inputClass} name="validUntil" value={form.validUntil} onChange={set} type="date" /></Field>
              </div>
              <div className="rows">
                <CheckRow name="singleUse" checked={form.singleUse} onChange={set} label={fl('singleUse', 'Jednorázová plná moc')} hint={{ cs: 'Platí jen pro jedno konkrétní jednání', en: 'Valid for one specific act only', ua: 'Діє лише для однієї конкретної дії' }[builderLocale]} />
                <CheckRow name="allowSubstitution" checked={form.allowSubstitution} onChange={set} label={fl('allowSubstitution', 'Substituce povolena')} hint={{ cs: 'Zmocněnec smí pověřit třetí osobu', en: 'The agent may appoint a third person', ua: 'Представник може уповноважити третю особу' }[builderLocale]} />
              </div>
              {form.tier === 'complete' && (
                <div className="mt-6">
                  <Field label={fl('breachPenalty', 'Smluvní pokuta při překročení zmocnění (Kč, volitelné)')}>
                    <input className={inputClass} name="agentPenalty" type="number" value={form.agentPenalty} onChange={set} placeholder="50 000" />
                  </Field>
                </div>
              )}
            </section>

            <section className={cardClass}>
              <BuilderTierSelector
                contractType="power_of_attorney"
                locale={builderLocale}
                tier={form.tier}
                onTierChange={(tier) =>
                  setForm((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                }
              />
            </section>
          </div>

          <aside className={builderAsideClass}>
            <BuilderReview
              title={ui.form.analysisTitle}
              locale={builderLocale}
              verdict={risk.label}
              score={risk.score}
              warnings={risk.warnings}
              okText={{ cs: 'Plná moc je kompletní.', en: 'No missing details found.', ua: 'Відсутніх даних не виявлено.' }[builderLocale]}
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title={ui.form.documentLabel} labels={previewLabels} />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="power_of_attorney"
                locale={builderLocale}
                tier={form.tier}
                documentLabel={ui.form.documentLabel}
                onUpgrade={() => setForm((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              {!isProcessing && (
                <BuilderMissing
                  title={{ cs: 'Před platbou vyplňte:', en: 'Before payment, fill in:', ua: 'Перед оплатою заповніть:' }[builderLocale]}
                  items={[
                    !form.principalName && validationFields.principalName,
                    !form.agentName && validationFields.agentName,
                  ]}
                />
              )}
              <BuilderIssuesNotice />
              {issues.length === 0 && (
                <BasicTierNotice contractType="power_of_attorney" tier={form.tier} data={form} locale={builderLocale} />
              )}
              <button
                type="button"
                data-builder-generate=""
                onClick={openCheckout}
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
          contractType="power_of_attorney"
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

export default function PlnaMocPage({
  searchParams,
}: {
  searchParams: Promise<BuilderSearchParams>;
}) {
  const initialLocale = getBuilderLocaleFromSearchParams(use(searchParams));
  return (
    <LocalizedBuilderShell initialLocale={initialLocale}>
      <PlnaMocPageContent />
    </LocalizedBuilderShell>
  );
}

