'use client';

import { repaymentIssues } from '@/lib/payment-issues';
import React, { useMemo } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import ContractPreview from '@/app/components/ContractPreview';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { BuilderIssuesNotice, BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { checkoutErrorMessage, leaveCheckout, requestCheckoutUrl } from '@/lib/checkout-client';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import { buildContractSections } from '@/lib/contracts';
import type { StoredContractData } from '@/lib/contracts';
import PaymentModal from '@/app/components/LazyPaymentModal';
import { isValidMoney } from '@/lib/money';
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
  'creditorName', 'debtorName', 'debtAmount', 'debtDate', 'invoiceNumber', 'debtOriginCustom',
  'repaymentDate', 'firstPaymentDate', 'paymentDay', 'installmentAmount', 'installmentCount',
] as const;

type FormData = {
  creditorName: string; creditorId: string; creditorAddress: string; creditorEmail: string;
  debtorName: string; debtorId: string; debtorAddress: string; debtorEmail: string;
  debtAmount: string; currency: string; debtAmountWords: string;
  debtOrigin: 'loan' | 'invoice' | 'damage' | 'other'; debtOriginCustom: string;
  debtDate: string; invoiceNumber: string;
  interestRate: string;
  repaymentType: 'lump_sum' | 'installments'; repaymentDate: string;
  installmentCount: string; installmentAmount: string; firstPaymentDate: string; paymentDay: string;
  bankAccount: string; variableSymbol: string; latePenalty: string;
  contractDate: string; notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

const inputClass = 'site-input';
const cardClass = builderSectionClass;

export default function UznanidluhuPage() {
  const [form, setForm] = useBuilderDraft<FormData>({
    creditorName: '', creditorId: '', creditorAddress: '', creditorEmail: '',
    debtorName: '', debtorId: '', debtorAddress: '', debtorEmail: '',
    debtAmount: '', currency: 'Kč', debtAmountWords: '',
    debtOrigin: 'loan', debtOriginCustom: '', debtDate: '', invoiceNumber: '',
    interestRate: '',
    repaymentType: 'lump_sum', repaymentDate: '',
    installmentCount: '', installmentAmount: '', firstPaymentDate: '', paymentDay: '15',
    bankAccount: '', variableSymbol: '', latePenalty: '0,05',
    contractDate: '', notaryUpsell: false,
    tier: 'basic' as const,
    disputeResolution: 'court' as const,
  });

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value }));
  };

  const risk = useMemo(() => {
    let score = 100;
    const warnings: { text: string; level: 'high' | 'medium' | 'low' }[] = [];
    if (!form.debtorName || !form.debtorId) { score -= 20; warnings.push({ text: 'Doplňte identifikaci dlužníka — uznání dluhu musí být jednoznačné.', level: 'high' }); }
    if (!form.debtAmount) { score -= 25; warnings.push({ text: 'Doplňte výši dluhu — povinný údaj.', level: 'high' }); }
    if (!form.repaymentDate && form.repaymentType === 'lump_sum') { score -= 15; warnings.push({ text: 'Doplňte termín splacení.', level: 'high' }); }
    if (!form.bankAccount) { score -= 8; warnings.push({ text: 'Bez čísla účtu je platba obtížně doložitelná.', level: 'medium' }); }
    return { score: Math.max(0, score), warnings, label: score >= 85 ? 'Silné uznání dluhu' : score >= 65 ? 'Doporučená doplnění' : 'Doporučená doplnění' };
  }, [form]);

  const previewSections = useMemo(() => {
    try {
      if (!form.creditorName) return [];
      return buildContractSections({ ...form, contractType: 'debt_acknowledgment' } as StoredContractData);
    } catch {
      return [];
    }
  }, [form]);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!form.creditorName?.trim()) list.push({ field: 'creditorName', label: 'jméno věřitele' });
    if (!form.debtorName?.trim()) list.push({ field: 'debtorName', label: 'jméno dlužníka' });
    if (!isValidMoney(form.debtAmount)) list.push({ field: 'debtAmount', label: 'výše dluhu' });
    list.push(...repaymentIssues(form, 'debt', true));
    return list;
  }, [form]);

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
  } = useBuilderCheckout(issues, 'cs', { required: REQUIRED_FIELDS });

  const handlePayment = async (addOns: string[], authorization: CheckoutAuthorization) => {
    if (issues.length > 0) {
      setShowPreviewModal(false);
      checkForm();
      return;
    }
    setPaymentError(null);
    try {
      setIsProcessing(true);
      leaveCheckout(await requestCheckoutUrl({ contractType: 'debt_acknowledgment', deliveryEmail: authorization.deliveryEmail, consent: authorization.consent, analyticsConsentGranted: authorization.analyticsConsentGranted, analyticsAttribution: authorization.analyticsAttribution, tier: form.tier, addOns, notaryUpsell: form.tier !== 'basic', payload: { ...form, contractType: 'debt_acknowledgment' } }));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error));
      setIsProcessing(false);
    }
  };

  const landingProps = {
    badge: '§ 2053 a násl. občanského zákoníku',
    h1Main: 'Uznání dluhu',
    h1Accent: 'online',
    subtitle: 'Vytvořte uznání dluhu pro písemné potvrzení existujícího závazku a nastavení podmínek jeho splacení. Dokument posiluje právní pozici věřitele a uznáním začne běžet nová desetiletá promlčecí lhůta.',
    benefits: [
      { text: 'Sestaveno dle § 2053 OZ — uznání závazku co do důvodu a výše' },
      { text: 'Okamžité PDF ke stažení po zaplacení' },
      { text: 'Uznáním začne běžet nová desetiletá promlčecí lhůta (§ 639 OZ)' },
      { text: 'Pokrývá jednorázové splacení i splátkový kalendář' },
    ],
    contents: [
      'Identifikaci věřitele a dlužníka',
      'Výši a měnu dluhu',
      'Původ dluhu (zápůjčka, faktura, škoda, jiné)',
      'Potvrzení existence závazku dlužníkem',
      'Způsob splacení — jednorázově nebo ve splátkách',
      'Termín nebo splátkový kalendář',
      'Úrok a sankce za prodlení',
      'Závěrečná ustanovení, GDPR a vyšší moc',
    ],
    whenSuitable: [
      'Dluh existuje, ale chybí písemný doklad — obě strany si přejí situaci vyjasnit',
      'Blíží se promlčení dluhu — uznáním začne běžet nová promlčecí lhůta',
      'Věřitel chce písemný základ pro případné vymáhání pohledávky',
      'Dlužník souhlasí se splátkovým kalendářem a chce upravit podmínky splacení',
    ],
    whenOther: [
      { label: 'Smlouva o zápůjčce', href: '/pujcka', text: 'Pokud dluh teprve vzniká — peníze se teprve přenechávají dlužníkovi.' },
    ],
    faq: [
      { q: 'Jaký je rozdíl mezi uznáním dluhu a smlouvou o půjčce?', a: 'Smlouva o zápůjčce zakládá nový dluhový vztah. Uznání dluhu se používá, když dluh již existuje — dlužník pouze písemně potvrzuje, že dluh uznává, a sjednávají se podmínky splacení.' },
      { q: 'Jak uznání dluhu ovlivňuje promlčení?', a: 'Uznal-li dlužník dluh, promlčí se právo za deset let ode dne uznání. Určí-li v uznání i dobu, do které splní, běží lhůta od posledního dne této doby (§ 639 OZ).' },
      { q: 'Musí uznání dluhu podepsat obě strany?', a: 'Stačí podpis dlužníka — uznání dluhu je jednostranný právní akt. Podpis věřitele je doporučen pro potvrzení přijetí dokumentu, ale zákonem není vyžadován.' },
      { q: 'Co se stane, pokud dlužník nesplácí i přes uznání dluhu?', a: 'Věřitel může zahájit soudní vymáhání pohledávky. Písemné uznání dluhu je zásadním důkazem. Při pravomocném rozsudku může věřitel iniciovat exekuci.' },
      { q: 'Dostanu dokument ihned po zaplacení?', a: 'Ano, PDF je k dispozici ke stažení okamžitě po dokončení platby.' },
    ],
    ctaLabel: 'Vytvořit uznání dluhu',
    formId: 'formular',
    guideHref: '/uznani-dluhu-vzor',
    guideLabel: 'Průvodce uznáním dluhu — promlčení, splátkový kalendář a vymáhání',
  };

  return (
    <BuilderIssuesProvider value={issuesState}>
      <main className="site-page contract-builder pb-24">
        <BuilderHeader docType="Uznání dluhu — § 2053 OZ" />

        <ContractLandingSection {...landingProps} />

        <div className={builderLayoutClass}>
          <div id="formular" className="min-w-0">
            <BuilderFormHeading title="Vyplňte údaje dokumentu" hint="Všechna povinná pole jsou označena *" />
            <p className="mb-10 max-w-[65ch] text-sm leading-6 text-sand">
              Uznáním dluhu začne běžet nová desetiletá promlčecí lhůta (§ 639 OZ). Věřitel získává silný nástroj pro vymáhání.
            </p>
            <section className={cardClass}>
              <SectionTitle title="Věřitel" />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Jméno / název *"><input className={inputClass} name="creditorName" value={form.creditorName} onChange={set} placeholder="Pavel Horák" required /></Field>
                <Field label="Datum nar. / IČO *"><input className={inputClass} name="creditorId" value={form.creditorId} onChange={set} placeholder="01.01.1975" /></Field>
                <Field label="Adresa *"><input className={inputClass} name="creditorAddress" value={form.creditorAddress} onChange={set} placeholder="Ulice 1, Praha 4" /></Field>
                <Field label="E-mail"><input className={inputClass} name="creditorEmail" value={form.creditorEmail} onChange={set} type="email" placeholder="pavel@email.cz" /></Field>
              </div>
            </section>

            <section className={cardClass}>
              <SectionTitle title="Dlužník" subtitle="Dlužník podpisem uznává, že dluh existuje a zavazuje se ho splatit." />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Jméno / název *"><input className={inputClass} name="debtorName" value={form.debtorName} onChange={set} placeholder="Tomáš Procházka" required /></Field>
                <Field label="Datum nar. / IČO *"><input className={inputClass} name="debtorId" value={form.debtorId} onChange={set} placeholder="15.04.1988" /></Field>
                <Field label="Adresa *"><input className={inputClass} name="debtorAddress" value={form.debtorAddress} onChange={set} placeholder="Ulice 10, Brno" /></Field>
                <Field label="E-mail"><input className={inputClass} name="debtorEmail" value={form.debtorEmail} onChange={set} type="email" placeholder="tomas@email.cz" /></Field>
              </div>
            </section>

            <section className={cardClass}>
              <SectionTitle title="Výše a původ dluhu" />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label={`Výše dluhu (${form.currency}) *`}><input className={inputClass} name="debtAmount" value={form.debtAmount} onChange={set} type="number" min="0.01" step="0.01" placeholder="50000" required /></Field>
                <Field label="Měna"><select className={inputClass} name="currency" value={form.currency} onChange={set}><option>Kč</option><option>EUR</option></select></Field>
                <div className="sm:col-span-2"><Field label="Výše dluhu slovy"><input className={inputClass} name="debtAmountWords" value={form.debtAmountWords} onChange={set} placeholder={form.currency === 'EUR' ? 'padesát tisíc eur' : 'padesát tisíc korun českých'} /></Field></div>
                <Field label="Vznik dluhu">
                  <select className={inputClass} name="debtOrigin" value={form.debtOrigin} onChange={set}>
                    <option value="loan">Půjčka / zápůjčka</option>
                    <option value="invoice">Nezaplacená faktura</option>
                    <option value="damage">Náhrada škody</option>
                    <option value="other">Jiné</option>
                  </select>
                </Field>
                <Field label={form.debtOrigin === 'invoice' ? 'Datum faktury' : form.debtOrigin === 'loan' ? 'Datum smlouvy o zápůjčce' : 'Datum vzniku dluhu'}><input className={inputClass} name="debtDate" value={form.debtDate} onChange={set} type="date" /></Field>
                {form.debtOrigin === 'invoice' && <div className="sm:col-span-2"><Field label="Číslo faktury"><input className={inputClass} name="invoiceNumber" value={form.invoiceNumber} onChange={set} placeholder="2026001" /></Field></div>}
                {form.debtOrigin !== 'loan' && <div className="sm:col-span-2"><Field label={form.debtOrigin === 'invoice' ? 'Fakturované plnění' : 'Popis vzniku dluhu'}><input className={inputClass} name="debtOriginCustom" value={form.debtOriginCustom} onChange={set} placeholder="Popište konkrétní plnění nebo událost" /></Field></div>}
                <div className="sm:col-span-2"><Field label="Úrok z prodlení (% p.a.; prázdné nebo 0 = zákonná výše)"><input className={inputClass} name="interestRate" value={form.interestRate} onChange={set} type="number" placeholder="0" /></Field></div>
              </div>
            </section>

            <section className={cardClass}>
              <SectionTitle title="Způsob a termín splacení" />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Způsob splácení">
                  <select className={inputClass} name="repaymentType" value={form.repaymentType} onChange={set}>
                    <option value="lump_sum">Jednorázové splacení</option>
                    <option value="installments">Splátky</option>
                  </select>
                </Field>
                {form.repaymentType === 'lump_sum' && <Field label="Datum splatnosti *"><input className={inputClass} name="repaymentDate" value={form.repaymentDate} onChange={set} type="date" /></Field>}
                {form.repaymentType === 'installments' && (
                  <>
                    <Field label="Počet splátek"><input className={inputClass} name="installmentCount" value={form.installmentCount} onChange={set} type="number" placeholder="12" /></Field>
                    <Field label={`Výše splátky (${form.currency})`} hint="Poslední splátka dorovná zbývající dluh."><input className={inputClass} name="installmentAmount" value={form.installmentAmount} onChange={set} type="number" min="0.01" step="0.01" placeholder="5000" /></Field>
                    <Field label="První splátka"><input className={inputClass} name="firstPaymentDate" value={form.firstPaymentDate} onChange={set} type="date" /></Field>
                    <Field label="Splatnost (den v měsíci)"><input className={inputClass} name="paymentDay" value={form.paymentDay} onChange={set} type="number" /></Field>
                  </>
                )}
                <Field label="Číslo účtu věřitele"><input className={inputClass} name="bankAccount" value={form.bankAccount} onChange={set} placeholder="123456789/0800" /></Field>
                <Field label="Variabilní symbol"><input className={inputClass} name="variableSymbol" value={form.variableSymbol} onChange={set} placeholder="20260001" /></Field>
                <div className="sm:col-span-2"><Field label="Smluvní pokuta za prodlení (% z dlužné částky/den)"><input className={inputClass} name="latePenalty" value={form.latePenalty} onChange={set} placeholder="0,05" /></Field></div>
              </div>
            </section>

            <section className={cardClass}>

              {/* Řešení sporů */}
              <div className="mb-6">
                <Field label="Řešení sporů">
                  <select className={inputClass} name="disputeResolution" value={form.disputeResolution} onChange={set} aria-label="Řešení sporů">
                    <option value="court">Obecný soud (výchozí)</option>
                    <option value="mediation">Mediace (zákon č. 202/2012 Sb.)</option>
                  </select>
                </Field>
              </div>
              <BuilderTierSelector
                contractType="debt_acknowledgment"
                tier={form.tier}
                onTierChange={(tier) =>
                  setForm((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                }
              />
            </section>
          </div>

          <aside className={builderAsideClass}>
            <BuilderReview
              title="Analýza dokumentu"
              verdict={risk.label}
              score={risk.score}
              warnings={risk.warnings}
              okText="Uznání dluhu je kompletní."
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title="Uznání dluhu" />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="debt_acknowledgment"
                tier={form.tier}
                documentLabel="Uznání dluhu"
                onUpgrade={() => setForm((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              {!isProcessing && (
                <BuilderMissing
                  title="Před platbou vyplňte:"
                  items={[
                    !form.creditorName && 'Jméno věřitele',
                    !form.debtorName && 'Jméno dlužníka',
                    !form.debtAmount && 'Výše dluhu',
                  ]}
                />
              )}
              <BuilderIssuesNotice />
              {issues.length === 0 && (
                <BasicTierNotice contractType="debt_acknowledgment" tier={form.tier} data={form} />
              )}
              <button
                type="button"
                data-builder-generate=""
                onClick={openCheckout}
                className="site-button-primary w-full"
              >
                Vygenerovat uznání dluhu
              </button>
              <p className="mt-3 text-center text-sm leading-6 text-sand-dim">
                V dalším kroku uvidíte konečnou cenu a podmínky
              </p>
            </BuilderCheckoutPanel>
          </aside>
        </div>
      </main>
      {showPreviewModal && (
        <PaymentModal
          sections={previewSections}
          title="Uznání dluhu"
          tier={form.tier}
          onTierChange={(t) => setForm((prev) => ({ ...prev, tier: t }))}
          contractType="debt_acknowledgment"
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

