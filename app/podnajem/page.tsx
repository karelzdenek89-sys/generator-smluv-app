'use client';

import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import { getPriceRevealCopy } from '@/lib/price-reveal-copy';
import React, { use, useMemo } from 'react';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import ContractPreview from '@/app/components/ContractPreview';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { BuilderIssuesNotice, BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { checkoutErrorMessage, leaveCheckout, requestCheckoutUrl } from '@/lib/checkout-client';
import { DATE_ORDER_MESSAGE, isEndBeforeStart, isUnfinishedYear } from '@/lib/date-order';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import type { StoredContractData } from '@/lib/contracts';
import { getSubleaseFormUi } from '@/lib/i18n/expat-builder-forms';
import { subleaseRiskWarnings, subleaseValidationFields } from '@/lib/i18n/expat-builder-risk';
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
import { isValidMoney } from '@/lib/money';
import BuilderHeader from '@/app/components/BuilderHeader';
import {
  BuilderCheckoutPanel,
  BuilderFormHeading,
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
  'landlordName', 'tenantName', 'flatAddress', 'startDate', 'endDate', 'rentAmount',
] as const;

type FormData = {
  landlordName: string; landlordId: string; landlordAddress: string; landlordEmail: string;
  tenantName: string; tenantId: string; tenantAddress: string; tenantEmail: string;
  flatAddress: string; flatLayout: string; flatUnitNumber: string; cadastralArea: string; floor: string; subleaseArea: string;
  landlordConsent: 'yes' | 'no'; consentDate: string; mainLeaseDate: string;
  startDate: string; duration: 'fixed' | 'indefinite'; endDate: string; noticePeriod: string;
  rentAmount: string; utilityAmount: string; depositAmount: string; paymentDay: string; bankAccount: string;
  minLatePenalty: string; breachPenalty: string; damagePenalty: string;
  maxOccupants: string; allowPets: boolean; allowSmoking: boolean; allowAirbnb: boolean;
  handoverDate: string; keysCount: string; equipmentList: string; knownDefects: string;
  contractDate: string; notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

const inputClass = 'site-input';
const textareaClass = 'site-textarea';
const cardClass = builderSectionClass;

function PodnajemuPageContent() {
  const builderLocale = useBuilderLocale();
  const ui = useMemo(() => getSubleaseFormUi(builderLocale), [builderLocale]);
  useBuilderDocumentTitle(builderLocale, {
    en: 'Sublease agreement — online form | SmlouvaHned',
    ua: 'Договір піднайму — онлайн-форма | SmlouvaHned',
  });
  const fl = (k: string, cs: string) => ui.fields[k] ?? cs;
  const sec = (k: string, title: string, subtitle?: string) => {
    const s = ui.sections[k];
    return { title: s?.title ?? title, subtitle: s?.subtitle ?? subtitle };
  };
  const previewLabels = useMemo(() => getExpatPreviewLabels(builderLocale), [builderLocale]);
  const [form, setForm] = useBuilderDraft<FormData>({
    landlordName: '', landlordId: '', landlordAddress: '', landlordEmail: '',
    tenantName: '', tenantId: '', tenantAddress: '', tenantEmail: '',
    flatAddress: '', flatLayout: '', flatUnitNumber: '', cadastralArea: '', floor: '', subleaseArea: '',
    landlordConsent: 'yes', consentDate: '', mainLeaseDate: '',
    startDate: '', duration: 'fixed', endDate: '', noticePeriod: '3',
    rentAmount: '', utilityAmount: '', depositAmount: '', paymentDay: '15', bankAccount: '',
    minLatePenalty: '', breachPenalty: '', damagePenalty: '',
    maxOccupants: '2', allowPets: false, allowSmoking: false, allowAirbnb: false,
    handoverDate: '', keysCount: '2', equipmentList: '', knownDefects: '',
    contractDate: '', notaryUpsell: false,
    tier: 'basic',
    disputeResolution: 'court' as const,
  });
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setForm((prev) => ({ ...prev, [name]: val }));
  };

  const validationFields = useMemo(
    () => subleaseValidationFields(builderLocale),
    [builderLocale],
  );

  const risk = useMemo(() => {
    const warnings = subleaseRiskWarnings(builderLocale, form);
    const penalty = warnings.reduce(
      (sum, w) => sum + (w.level === 'high' ? 18 : w.level === 'medium' ? 10 : 5),
      0,
    );
    const score = Math.max(0, Math.min(100, 100 - penalty));
    return {
      score,
      warnings,
      label:
        score >= 85 ? ui.risk.good : score >= 65 ? ui.risk.average : ui.risk.needsWork,
    };
  }, [form, builderLocale, ui.risk]);

  const previewSections = useMemo(() => {
    try {
      if (!form.landlordName) return [];
      return buildExpatPreviewSections('sublease', builderLocale, {
        ...form,
        contractType: 'sublease',
      } as StoredContractData);
    } catch {
      return [];
    }
  }, [form, builderLocale]);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!form.landlordName.trim()) list.push({ field: 'landlordName', label: validationFields.landlordName });
    if (!form.tenantName.trim()) list.push({ field: 'tenantName', label: validationFields.tenantName });
    if (!form.flatAddress.trim()) list.push({ field: 'flatAddress', label: validationFields.flatAddress });
    if (!form.startDate) {
      list.push({
        field: 'startDate',
        label: { cs: 'datum začátku podnájmu', en: 'sublease start date', ua: 'дата початку піднайму' }[builderLocale],
      });
    }
    if (form.duration === 'fixed') {
      const label = { cs: 'datum konce podnájmu', en: 'sublease end date', ua: 'дата закінчення піднайму' }[builderLocale];
      if (!form.endDate) list.push({ field: 'endDate', label });
      else if (isEndBeforeStart(form.startDate, form.endDate)) {
        list.push({ field: 'endDate', label, message: DATE_ORDER_MESSAGE[builderLocale], quiet: isUnfinishedYear(form.endDate) });
      }
    }
    if (!isValidMoney(form.rentAmount)) list.push({ field: 'rentAmount', label: validationFields.rentAmount });
    return list;
  }, [form, validationFields, builderLocale]);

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
    setIsProcessing(true);
    try {
      leaveCheckout(await requestCheckoutUrl({
        contractType: 'sublease',
        deliveryEmail: authorization.deliveryEmail,
        consent: authorization.consent,
        analyticsConsentGranted: authorization.analyticsConsentGranted,
        analyticsAttribution: authorization.analyticsAttribution,
        annexLanguage: authorization.annexLanguage,
        tier: form.tier,
        addOns,
        notaryUpsell: form.tier !== 'basic',
        lang: builderLocale,
        payload: { ...form, contractType: 'sublease', lang: builderLocale },
      }, builderLocale));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error, builderLocale));
      setIsProcessing(false);
    }
  };

  return (
    <BuilderIssuesProvider value={issuesState}>
      <main className="site-page contract-builder pb-24">
        <BuilderHeader docType={ui.header.docType} brand={ui.header.brand} locale={builderLocale} badge={getPriceRevealCopy(builderLocale).short} />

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

        <div className={builderLayoutClass}>
          <div id="formular" className="min-w-0">

            <BuilderFormHeading title={ui.form.title} hint={ui.form.requiredHint} />
            {/* 01 Podnajímatel */}
            <section className={cardClass}>
              <SectionTitle title={sec('s01', 'Podnajímatel').title} subtitle={sec('s01', 'Podnajímatel', 'Osoba, která podnajímá byt (nájemce z hlavní nájemní smlouvy).').subtitle} />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label={fl('landlordName', 'Jméno a příjmení *')}><input name="landlordName" value={form.landlordName} onChange={handleChange} placeholder="Jan Novák" className={inputClass} required /></Field>
                <Field label={fl('landlordId', 'Rodné číslo / datum nar.')}><input name="landlordId" value={form.landlordId} onChange={handleChange} placeholder="850101/1234" className={inputClass} /></Field>
                <Field label={fl('landlordAddress', 'Trvalé bydliště')}><input name="landlordAddress" value={form.landlordAddress} onChange={handleChange} placeholder="Náměstí Míru 1, Praha 2" className={inputClass} /></Field>
                <Field label={fl('landlordEmail', 'E-mail')}><input name="landlordEmail" type="email" value={form.landlordEmail} onChange={handleChange} placeholder="jan.novak@email.cz" className={inputClass} /></Field>
              </div>
            </section>

            {/* 02 Podnájemce */}
            <section className={cardClass}>
              <SectionTitle title={sec('s02', 'Podnájemce').title} subtitle={sec('s02', 'Podnájemce', 'Osoba, která si byt pronajímá od podnajímatele.').subtitle} />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label={fl('tenantName', 'Jméno a příjmení *')}><input name="tenantName" value={form.tenantName} onChange={handleChange} placeholder="Petra Svobodová" className={inputClass} required /></Field>
                <Field label={fl('tenantId', 'Rodné číslo / datum nar.')}><input name="tenantId" value={form.tenantId} onChange={handleChange} placeholder="900315/5678" className={inputClass} /></Field>
                <Field label={fl('tenantAddress', 'Trvalé bydliště')}><input name="tenantAddress" value={form.tenantAddress} onChange={handleChange} placeholder="Dlouhá 5, Brno" className={inputClass} /></Field>
                <Field label={fl('tenantEmail', 'E-mail')}><input name="tenantEmail" type="email" value={form.tenantEmail} onChange={handleChange} placeholder="petra@email.cz" className={inputClass} /></Field>
              </div>
            </section>

            {/* 03 Nemovitost */}
            <section className={cardClass}>
              <SectionTitle title={sec('s03', 'Předmět podnájmu').title} subtitle={sec('s03', 'Předmět podnájmu', 'Přesná identifikace bytu dle katastru nemovitostí.').subtitle} />
              <div className="space-y-4">
                <Field label={fl('flatAddress', 'Adresa bytu *')}><input name="flatAddress" value={form.flatAddress} onChange={handleChange} placeholder="Václavské náměstí 10, Praha 1, PSČ 110 00" className={inputClass} required /></Field>
                <div className="grid sm:grid-cols-3 gap-5">
                  <Field label={fl('flatLayout', 'Dispozice')}><input name="flatLayout" value={form.flatLayout} onChange={handleChange} placeholder="2+1" className={inputClass} /></Field>
                  <Field label={fl('flatUnitNumber', 'Číslo jednotky')}><input name="flatUnitNumber" value={form.flatUnitNumber} onChange={handleChange} placeholder="10/3" className={inputClass} /></Field>
                  <Field label={{ cs: 'Podlaží', en: 'Floor', ua: 'Поверх' }[builderLocale]}><input name="floor" value={form.floor} onChange={handleChange} placeholder="3. patro" className={inputClass} /></Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={fl('cadastralArea', 'Katastrální území')}><input name="cadastralArea" value={form.cadastralArea} onChange={handleChange} placeholder="Nové Město" className={inputClass} /></Field>
                  <Field label={fl('subleaseArea', 'Plocha podnájmu (m²)')}><input name="subleaseArea" value={form.subleaseArea} onChange={handleChange} placeholder="52" className={inputClass} /></Field>
                </div>
              </div>
            </section>

            {/* 04 Souhlas pronajímatele */}
            <section className={cardClass}>
              <SectionTitle title={sec('s04', 'Souhlas pronajímatele').title} subtitle={sec('s04', 'Souhlas pronajímatele', 'Nebydlí-li nájemce v bytě sám trvale, potřebuje k podnájmu písemný souhlas pronajímatele (§ 2275 OZ). Část bytu, ve kterém trvale bydlí, může podnajmout i bez souhlasu (§ 2274 OZ).').subtitle} />
              <div className="space-y-4">
                <Field label={fl('landlordConsent', 'Souhlas pronajímatele byl udělen?')}>
                  <select aria-label={fl('landlordConsent', 'Souhlas pronajímatele byl udělen?')} name="landlordConsent" value={form.landlordConsent} onChange={handleChange} className={inputClass}>
                    <option value="yes">{fl('consent_yes', 'Ano, souhlas byl udělen')}</option>
                    <option value="no">{fl('consent_no', 'Ne / není potřeba (nájemce v bytě sám trvale bydlí)')}</option>
                  </select>
                </Field>
                {form.landlordConsent === 'yes' && (
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label={fl('consentDate', 'Datum udělení souhlasu')}><input name="consentDate" type="date" value={form.consentDate} onChange={handleChange} className={inputClass} /></Field>
                    <Field label={fl('mainLeaseDate', 'Datum hlavní nájemní smlouvy')}><input name="mainLeaseDate" type="date" value={form.mainLeaseDate} onChange={handleChange} className={inputClass} /></Field>
                  </div>
                )}
                {form.landlordConsent === 'no' && (
                  <p role="alert" className="max-w-[65ch] text-sm leading-6 text-red-400">
                    {{
                      cs: 'Pokud nájemce v bytě sám trvale nebydlí, je podnájem bez souhlasu pronajímatele hrubým porušením povinnosti (§ 2275 a § 2276 OZ) a může vést k výpovědi nájmu. Souhlas si v tom případě zajistěte předem.',
                      en: 'If the tenant does not live in the flat permanently, subletting without the landlord’s consent is a gross breach of duty (§ 2275 and § 2276 of the Civil Code) and may lead to termination of the lease. In that case, obtain the consent first.',
                      ua: 'Якщо наймач сам постійно не проживає в квартирі, піднайм без згоди орендодавця є грубим порушенням обов’язку (§ 2275 і § 2276 ЦК) і може призвести до розірвання договору оренди. У такому разі отримайте згоду заздалегідь.',
                    }[builderLocale]}
                  </p>
                )}
              </div>
            </section>

            {/* 05 Doba podnájmu */}
            <section className={cardClass}>
              <SectionTitle title={sec('s05', 'Doba podnájmu').title} />
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={fl('durationType', 'Typ doby')}>
                    <select aria-label={fl('durationType', 'Typ doby')} name="duration" value={form.duration} onChange={handleChange} className={inputClass}>
                      <option value="fixed">{fl('duration_fixed', 'Doba určitá')}</option>
                      <option value="indefinite">{fl('duration_indefinite', 'Doba neurčitá')}</option>
                    </select>
                  </Field>
                  <Field label={fl('noticePeriod', 'Výpovědní lhůta (měsíce)')}><input name="noticePeriod" type="number" min="1" value={form.noticePeriod} onChange={handleChange} placeholder="3" className={inputClass} /></Field>
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={fl('startDate', 'Začátek podnájmu *')}><input name="startDate" type="date" value={form.startDate} onChange={handleChange} className={inputClass} required /></Field>
                  {form.duration === 'fixed' && (
                    <Field label={fl('endDate', 'Konec podnájmu *')}><input name="endDate" type="date" value={form.endDate} onChange={handleChange} className={inputClass} /></Field>
                  )}
                </div>
                <Field label={fl('handoverDate', 'Datum předání bytu')}><input name="handoverDate" type="date" value={form.handoverDate} onChange={handleChange} className={inputClass} /></Field>
              </div>
            </section>

            {/* 06 Platby */}
            <section className={cardClass}>
              <SectionTitle title={sec('s06', 'Nájemné a platby').title} />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label={fl('rentAmount', 'Nájemné (Kč/měsíc) *')}><input name="rentAmount" type="number" value={form.rentAmount} onChange={handleChange} placeholder="12 000" className={inputClass} required /></Field>
                <Field label={fl('utilityAmount', 'Zálohy na služby (Kč/měsíc)')}><input name="utilityAmount" type="number" value={form.utilityAmount} onChange={handleChange} placeholder="2 000" className={inputClass} /></Field>
                <Field label={fl('depositAmount', 'Kauce (Kč)')}><input name="depositAmount" type="number" value={form.depositAmount} onChange={handleChange} placeholder="24 000" className={inputClass} /></Field>
                <Field label={fl('paymentDay', 'Den splatnosti (1–31)')}><input name="paymentDay" type="number" min="1" max="31" value={form.paymentDay} onChange={handleChange} placeholder="15" className={inputClass} /></Field>
                <Field label={fl('bankAccount', 'Číslo účtu pronajímatele (IBAN/CZ)')}><input name="bankAccount" value={form.bankAccount} onChange={handleChange} placeholder="CZ65 0800 0000 1920 0014 5399" className={inputClass} /></Field>
              </div>
              {form.tier === 'complete' && (
                <div className="mt-8">
                  <h4 className="mb-4 text-base">
                    {{ cs: 'Smluvní pokuty (Rozšířený dokument)', en: 'Contractual penalties (extended document)', ua: 'Договірні штрафи (розширений документ)' }[builderLocale]}
                  </h4>
                  <div className="grid sm:grid-cols-3 gap-5">
                    <Field label={fl('minLatePenalty', 'Min. pokuta za den prodlení (Kč)')}><input name="minLatePenalty" type="number" value={form.minLatePenalty} onChange={handleChange} placeholder="200" className={inputClass} /></Field>
                    <Field label={fl('breachPenalty', 'Pokuta za porušení podmínek (Kč)')}><input name="breachPenalty" type="number" value={form.breachPenalty} onChange={handleChange} placeholder="20 000" className={inputClass} /></Field>
                    <Field label={fl('damagePenalty', 'Pokuta za poškození prostor (Kč)')}><input name="damagePenalty" type="number" value={form.damagePenalty} onChange={handleChange} placeholder="10 000" className={inputClass} /></Field>
                  </div>
                </div>
              )}
              {form.rentAmount && (
                <p className="mt-6 text-base text-sand">
                  {{ cs: 'Celkem měsíčně:', en: 'Total per month:', ua: 'Разом на місяць:' }[builderLocale]}{' '}
                  <strong className="tabular-nums text-cream">{(Number(form.rentAmount) + Number(form.utilityAmount || 0)).toLocaleString('cs-CZ')} Kč</strong>
                </p>
              )}
            </section>

            {/* 07 Podmínky */}
            <section className={cardClass}>
              <SectionTitle title={sec('s07', 'Podmínky podnájmu').title} />
              <div className="grid sm:grid-cols-2 gap-5 mb-5">
                <Field label={fl('maxOccupants', 'Max. počet osob v bytě')}><input name="maxOccupants" type="number" min="1" value={form.maxOccupants} onChange={handleChange} placeholder="2" className={inputClass} /></Field>
                <Field label={fl('keysCount', 'Počet klíčů předaných podnájemci')}><input name="keysCount" type="number" min="1" value={form.keysCount} onChange={handleChange} placeholder="2" className={inputClass} /></Field>
              </div>
              <div className="rows">
                <CheckRow name="allowPets" checked={form.allowPets} onChange={handleChange} label={fl('allowPets', 'Zvířata povolena')} hint={{ cs: 'Povoluje chov domácích zvířat v bytě.', en: 'Pets may be kept in the flat.', ua: 'Дозволяє утримувати домашніх тварин у квартирі.' }[builderLocale]} />
                <CheckRow name="allowSmoking" checked={form.allowSmoking} onChange={handleChange} label={fl('allowSmoking', 'Kouření povoleno')} hint={{ cs: 'Podnájemce smí kouřit v prostorách bytu.', en: 'The subtenant may smoke inside the flat.', ua: 'Піднаймач може курити у квартирі.' }[builderLocale]} />
                <CheckRow name="allowAirbnb" checked={form.allowAirbnb} onChange={handleChange} label={fl('allowAirbnb', 'Krátkodobý pronájem (Airbnb) povolen')} hint={{ cs: 'Podnájemce smí dále podnajímat byt třetím osobám. Vyžaduje souhlas vlastníka.', en: 'The subtenant may let the flat to third parties. The owner’s consent is required.', ua: 'Піднаймач може здавати квартиру третім особам. Потрібна згода власника.' }[builderLocale]} />
              </div>
            </section>

            {/* 08 Předávací protokol */}
            <section className={cardClass}>
              <SectionTitle title={sec('s08', 'Předávací protokol').title} subtitle={sec('s08', 'Předávací protokol', 'Stav bytu a vybavení při předání. Chrání obě strany při vrácení kauce.').subtitle} />
              <div className="space-y-4">
                <Field label={fl('equipmentList', 'Vybavení bytu (výčet)')}><textarea name="equipmentList" value={form.equipmentList} onChange={handleChange} placeholder={{ cs: 'Sporák, lednice, pračka, stůl, 2× židle…', en: 'Cooker, fridge, washing machine, table, 2 chairs…', ua: 'Плита, холодильник, пральна машина, стіл, 2 стільці…' }[builderLocale]} className={textareaClass} /></Field>
                <Field label={fl('knownDefects', 'Známé závady při předání')}><textarea name="knownDefects" value={form.knownDefects} onChange={handleChange} placeholder={{ cs: 'Poškrábaná podlaha v ložnici, chybějící klika u okna v kuchyni…', en: 'Scratched bedroom floor, missing handle on the kitchen window…', ua: 'Подряпана підлога у спальні, відсутня ручка на кухонному вікні…' }[builderLocale]} className={textareaClass} /></Field>
              </div>
            </section>

            {/* 09 Výběr balíčku */}
            <section className={cardClass}>
              <div className="mb-6">
                <Field label={fl('disputeResolution', 'Řešení sporů')}>
                  <select className={inputClass} name="disputeResolution" value={form.disputeResolution} onChange={handleChange} aria-label={fl('disputeResolution', 'Řešení sporů')}>
                    <option value="court">{fl('dispute_court', 'Obecný soud (výchozí)')}</option>
                    <option value="mediation">{fl('dispute_mediation', 'Mediace (zákon č. 202/2012 Sb.)')}</option>
                  </select>
                </Field>
              </div>
              <BuilderTierSelector
                contractType="sublease"
                locale={builderLocale}
                tier={form.tier}
                onTierChange={(tier) => setForm((prev) => ({ ...prev, tier }))}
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
              okText={{ cs: 'Podnájemní smlouva je v pořádku.', en: 'No missing details found.', ua: 'Відсутніх даних не виявлено.' }[builderLocale]}
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title={ui.form.documentLabel} labels={previewLabels} />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="sublease"
                locale={builderLocale}
                tier={form.tier}
                documentLabel={ui.form.documentLabel}
                onUpgrade={() => setForm((prev) => ({ ...prev, tier: 'complete' }))}
              />
              <BuilderIssuesNotice />
              {issues.length === 0 && (
                <BasicTierNotice contractType="sublease" tier={form.tier} data={form} locale={builderLocale} />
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
          contractType="sublease"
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

export default function PodnajemuPage({
  searchParams,
}: {
  searchParams: Promise<BuilderSearchParams>;
}) {
  const initialLocale = getBuilderLocaleFromSearchParams(use(searchParams));
  return (
    <LocalizedBuilderShell initialLocale={initialLocale}>
      <PodnajemuPageContent />
    </LocalizedBuilderShell>
  );
}

