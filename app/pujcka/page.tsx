'use client';

import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import { useState, useMemo } from 'react';
import ContractPreview from '@/app/components/ContractPreview';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import { buildContractSections } from '@/lib/contracts';
import type { StoredContractData } from '@/lib/contracts';
import { isCashOverLimit, isValidMoney } from '@/lib/money';
import PaymentModal from '@/app/components/LazyPaymentModal';
import BuilderHeader from '@/app/components/BuilderHeader';
import {
  BuilderCheckoutPanel,
  BuilderFormHeading,
  BuilderReview,
  ChoiceButtons,
  Field,
  SectionTitle,
  builderAsideClass,
  builderLayoutClass,
  builderSectionClass,
} from '@/app/components/BuilderFormParts';

type RepaymentType = 'lump_sum' | 'installments';

type LoanFormData = {
  lenderName: string;
  lenderId: string;
  lenderAddress: string;
  lenderEmail: string;

  borrowerName: string;
  borrowerId: string;
  borrowerAddress: string;
  borrowerEmail: string;
  borrowerBankAccount: string;

  loanAmount: string;
  loanAmountWords: string;
  loanPurpose: string;
  transferMethod: 'transfer' | 'cash';
  disbursementDays: string;

  interestRate: string;
  interestPayment: 'monthly' | 'end';
  repaymentType: RepaymentType;
  repaymentDate: string;
  installmentCount: string;
  installmentAmount: string;
  paymentDay: string;
  firstPaymentDate: string;
  bankAccount: string;
  variableSymbol: string;
  latePenaltyRate: string;
  minLatePenalty: string;
  prepaymentFee: string;

  securityType: 'none' | 'guarantee' | 'pledge' | 'bill';
  guarantorName: string;
  guarantorId: string;
  guarantorAddress: string;
  pledgeDescription: string;

  notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

const inputClass = 'site-input';
const textareaClass = 'site-textarea';
const cardClass = builderSectionClass;

export default function LoanBuilderPage() {
  const [formData, setFormData] = useBuilderDraft<LoanFormData>({
    lenderName: '',
    lenderId: '',
    lenderAddress: '',
    lenderEmail: '',
    borrowerName: '',
    borrowerId: '',
    borrowerAddress: '',
    borrowerEmail: '',
    borrowerBankAccount: '',
    loanAmount: '',
    loanAmountWords: '',
    loanPurpose: '',
    transferMethod: 'transfer',
    disbursementDays: '5',
    interestRate: '0',
    interestPayment: 'end',
    repaymentType: 'lump_sum',
    repaymentDate: '',
    installmentCount: '12',
    installmentAmount: '',
    paymentDay: '15',
    firstPaymentDate: '',
    bankAccount: '',
    variableSymbol: '',
    latePenaltyRate: '0.05',
    minLatePenalty: '100',
    prepaymentFee: '',
    securityType: 'none',
    guarantorName: '',
    guarantorId: '',
    guarantorAddress: '',
    pledgeDescription: '',
    notaryUpsell: false,
    tier: 'basic' as const,
    disputeResolution: 'court' as const,
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const set = (field: keyof LoanFormData, value: string | boolean) =>
    setFormData((p) => ({ ...p, [field]: value }));

  const cashOverLimit = formData.transferMethod === 'cash' && isCashOverLimit(formData.loanAmount);

  const riskScore = useMemo(() => {
    let score = 100;
    const warnings: { text: string; level: 'high' | 'medium' | 'low' }[] = [];
    if (!formData.lenderName || !formData.borrowerName) {
      score -= 20;
      warnings.push({ text: 'Doplňte jména smluvních stran.', level: 'high' });
    }
    if (!formData.lenderId || !formData.borrowerId) {
      score -= 15;
      warnings.push({ text: 'Doporučujeme vyplnit rodné číslo / IČO obou stran.', level: 'medium' });
    }
    if (!formData.loanAmount || Number(formData.loanAmount) <= 0) {
      score -= 25;
      warnings.push({ text: 'Zadejte kladnou výši zápůjčky.', level: 'high' });
    }
    if (!formData.repaymentDate && formData.repaymentType === 'lump_sum') {
      score -= 15;
      warnings.push({ text: 'Doplňte datum splatnosti jednorázové splátky.', level: 'high' });
    }
    if (formData.securityType === 'none' && Number(formData.loanAmount) > 50000) {
      score -= 10;
      warnings.push({ text: 'U částky nad 50 000 Kč doporučujeme zajistit pohledávku (ručitel, zástava).', level: 'medium' });
    }
    if (!formData.bankAccount) {
      score -= 5;
      warnings.push({ text: 'Doporučujeme vyplnit číslo účtu pro splácení.', level: 'low' });
    }
    if (String(formData.interestRate ?? '').trim() !== '' && Number(formData.interestRate) < 0) {
      score -= 25;
      warnings.push({ text: 'Úroková sazba nemůže být záporná.', level: 'high' });
    } else if (Number(formData.interestRate) > 15) {
      score -= 20;
      warnings.push({ text: 'Úrok přesahuje 15 % p.a. Zákon pevnou hranici nestanoví, ale nepřiměřeně vysoký úrok může být v rozporu s dobrými mravy, případně lichvou (§ 1796 OZ).', level: 'high' });
    }
    if (cashOverLimit) {
      score -= 25;
      warnings.push({ text: 'Platba v hotovosti nad 270 000 Kč není možná. Zvolte bankovní převod.', level: 'high' });
    }
    return {
      score: Math.max(0, score),
      warnings,
      label: score >= 80 ? 'Dobré nastavení' : score >= 50 ? 'Průměrná ochrana' : 'Doporučená doplnění',
    };
  }, [formData, cashOverLimit]);

  const previewSections = useMemo(() => {
    try {
      if (!formData.lenderName) return [];
      return buildContractSections({ ...formData, contractType: 'loan' } as StoredContractData);
    } catch {
      return [];
    }
  }, [formData]);

  const handleSubmit = async (addOns: string[], authorization: CheckoutAuthorization) => {
    const missing: string[] = [];
    if (!formData.lenderName?.trim()) missing.push('jméno věřitele');
    if (!formData.borrowerName?.trim()) missing.push('jméno vydlužitele');
    if (!isValidMoney(formData.loanAmount)) missing.push('výši zápůjčky');
    if (String(formData.interestRate ?? '').trim() !== '' && Number(formData.interestRate) < 0) missing.push('nezápornou úrokovou sazbu');
    if (formData.repaymentType === 'lump_sum' && !formData.repaymentDate) missing.push('datum splatnosti');
    if (formData.repaymentType === 'installments' && (!formData.installmentCount || !formData.installmentAmount)) missing.push('počet a výši splátek');
    if (formData.securityType === 'guarantee' && !formData.guarantorName?.trim()) missing.push('jméno ručitele');
    if (missing.length > 0) { alert(`Smlouva o zápůjčce vyžaduje: ${missing.join(', ')}.`); return; }
    if (cashOverLimit) { alert('Platba v hotovosti nad 270 000 Kč není možná. Zvolte bankovní převod.'); return; }
    setIsProcessing(true);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractType: 'loan',
          deliveryEmail: authorization.deliveryEmail,
          consent: authorization.consent,
          analyticsConsentGranted: authorization.analyticsConsentGranted,
          analyticsAttribution: authorization.analyticsAttribution,
          tier: formData.tier,
          addOns,
          notaryUpsell: formData.tier !== 'basic',
          payload: formData,
        }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert('Chyba při přesměrování na platbu.');
    } catch {
      alert('Nepodařilo se vytvořit platbu. Zkuste to prosím znovu.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <main className="site-page contract-builder pb-24">

        <BuilderHeader docType="Smlouva o zápůjčce — § 2390 OZ" note="Platba zabezpečena přes Stripe" badge={formData.tier === 'complete' ? '199 Kč' : '99 Kč'} />

        <ContractLandingSection
          badge="§ 2390 a násl. občanského zákoníku"
          h1Main="Smlouva o"
          h1Accent="zápůjčce online"
          subtitle="Vytvořte smlouvu o zápůjčce peněz nebo jiné věci. Dokument jasně stanoví výši půjčené částky, podmínky vrácení, úroky a sankce za prodlení — a chrání věřitele i dlužníka."
          benefits={[
            { text: 'Sestaveno dle § 2390–2394 OZ — smlouva o zápůjčce' },
            { text: 'PDF ke stažení ihned po ověřené platbě' },
            { text: 'Pokrývá jednorázové splacení i splátkový kalendář' },
            { text: 'Smluvní úroky, sankce za prodlení a způsob platby' },
          ]}
          contents={[
            'Identifikaci věřitele a dlužníka',
            'Výši půjčené částky',
            'Úrokovou sazbu (nebo bezúročná zápůjčka)',
            'Způsob splacení — jednorázově nebo ve splátkách',
            'Termín splacení nebo splátkový kalendář',
            'Sankce za prodlení se splácením',
            'Bankovní účet a variabilní symbol',
            'Závěrečná ustanovení, GDPR a vyšší moc',
          ]}
          whenSuitable={[
            'Půjčka peněz mezi fyzickými osobami (přátelé, rodina)',
            'Zápůjčka s dohodnutým splátkovým kalendářem',
            'Bezúročná nebo úročená zápůjčka',
            'Situace, kde je třeba písemně doložit vznik dluhového závazku',
          ]}
          whenOther={[
            { label: 'Uznání dluhu', href: '/uznani-dluhu', text: 'Pokud dluh již existuje a potřebujete jej písemně potvrdit a nastavit podmínky splacení.' },
          ]}
          faq={[
            { q: 'Jaký je rozdíl mezi smlouvou o zápůjčce a uznáním dluhu?', a: 'Smlouva o zápůjčce zakládá nový dluhový vztah — věřitel přenechá peníze dlužníkovi a ten se zavazuje je vrátit. Uznání dluhu se používá, když dluh již existuje a dlužník jeho existenci písemně potvrzuje.' },
            { q: 'Musím jako věřitel zdanit úroky?', a: 'Ano, úroky jsou příjmem věřitele a podléhají dani z příjmů (§ 8 zákona o daních z příjmů). U bezúročné zápůjčky se posuzuje prospěch dlužníka: od příbuzných uvedených v § 4a písm. m) je osvobozen, jinak jen do 100 000 Kč ročně od téhož věřitele.' },
            { q: 'Je bezúročná půjčka v pořádku?', a: 'Ano, zákon bezúročnou zápůjčku umožňuje. Pokud není sjednán úrok, nevzniká věřiteli nárok na jeho úhradu.' },
            { q: 'Co se stane, pokud dlužník nesplácí?', a: 'Věřitel má právo vymáhat dluh soudní cestou. Písemná smlouva o zápůjčce je zásadním důkazem při soudním řízení. Smluvní pokuta za prodlení může usnadnit vymáhání.' },
            { q: 'Dostanu dokument ihned po zaplacení?', a: 'Ano, PDF je k dispozici ke stažení okamžitě po dokončení platby.' },
          ]}
          ctaLabel="Vytvořit smlouvu o zápůjčce"
          formId="formular"
          guideHref="/pujcka-smlouva"
          guideLabel="Průvodce smlouvou o zápůjčce — úroky, splátkový kalendář a zajištění"
        />

        <div className={builderLayoutClass}>
          <div className="min-w-0">

            {/* Form container */}
            <div id="formular">
              <BuilderFormHeading title="Vyplňte údaje dokumentu" hint="Všechna povinná pole jsou označena *" />

              <p className="mb-10 max-w-[65ch] text-sm leading-6 text-sand-dim">
                Upozornění: Tato šablona je určena pro soukromé zápůjčky mezi fyzickými nebo právnickými osobami (§ 2390 OZ). Pokud půjčujete peníze podnikatelsky nebo opakovaně za odměnu, může se na vás vztahovat zákon č. 257/2016 Sb. o spotřebitelském úvěru, který vyžaduje licenci ČNB a splnění přísných informačních povinností.
                V takovém případě doporučujeme konzultaci s právníkem.
              </p>

              {/* 01 Věřitel */}
              <section className={cardClass}>
                <SectionTitle title="Věřitel (půjčující)" subtitle="Osoba nebo firma, která peníze poskytuje." />
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="f-loan-lender-name" className="site-form-label">Jméno / název *</label>
                    <input id="f-loan-lender-name" name="lenderName" value={formData.lenderName} onChange={e => set('lenderName', e.target.value)} placeholder="Jan Novák" aria-label="Jméno / název *" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-lender-id" className="site-form-label">Rodné číslo / IČO</label>
                    <input id="f-loan-lender-id" value={formData.lenderId} onChange={e => set('lenderId', e.target.value)} placeholder="760101/1234" aria-label="Rodné číslo / IČO" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-lender-addr" className="site-form-label">Adresa / sídlo</label>
                    <input id="f-loan-lender-addr" value={formData.lenderAddress} onChange={e => set('lenderAddress', e.target.value)} placeholder="Ulice 1, Praha 1" aria-label="Adresa / sídlo" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-lender-email" className="site-form-label">E-mail</label>
                    <input id="f-loan-lender-email" type="email" value={formData.lenderEmail} onChange={e => set('lenderEmail', e.target.value)} placeholder="jan@email.cz" aria-label="E-mail" className={inputClass} />
                  </div>
                </div>
              </section>

              {/* 02 Dlužník */}
              <section className={cardClass}>
                <SectionTitle title="Dlužník (přijímající)" subtitle="Osoba nebo firma, která peníze přijímá." />
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="f-loan-borrower-name" className="site-form-label">Jméno / název *</label>
                    <input id="f-loan-borrower-name" name="borrowerName" value={formData.borrowerName} onChange={e => set('borrowerName', e.target.value)} placeholder="Petra Svobodová" aria-label="Jméno / název *" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-borrower-id" className="site-form-label">Rodné číslo / IČO</label>
                    <input id="f-loan-borrower-id" value={formData.borrowerId} onChange={e => set('borrowerId', e.target.value)} placeholder="900315/5678" aria-label="Rodné číslo / IČO" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-borrower-addr" className="site-form-label">Adresa / sídlo</label>
                    <input id="f-loan-borrower-addr" value={formData.borrowerAddress} onChange={e => set('borrowerAddress', e.target.value)} placeholder="Dlouhá 5, Brno" aria-label="Adresa / sídlo" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-borrower-email" className="site-form-label">E-mail</label>
                    <input id="f-loan-borrower-email" type="email" value={formData.borrowerEmail} onChange={e => set('borrowerEmail', e.target.value)} placeholder="petra@email.cz" aria-label="E-mail" className={inputClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="f-loan-borrower-bank" className="site-form-label">Číslo účtu dlužníka (pro převod)</label>
                    <input id="f-loan-borrower-bank" value={formData.borrowerBankAccount} onChange={e => set('borrowerBankAccount', e.target.value)} placeholder="CZ65 0800 0000 1920 0014 5399" aria-label="Číslo účtu dlužníka (pro převod)" className={inputClass} />
                  </div>
                </div>
              </section>

              {/* 03 Předmět zápůjčky */}
              <section className={cardClass}>
                <SectionTitle title="Výše a účel zápůjčky" />
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="f-loan-amount" className="site-form-label">Výše zápůjčky (Kč) *</label>
                    <input id="f-loan-amount" name="loanAmount" type="number" min="1" value={formData.loanAmount} onChange={e => set('loanAmount', e.target.value)} placeholder="50 000" aria-label="Výše zápůjčky (Kč) *" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-words" className="site-form-label">Slovně (pro smlouvu)</label>
                    <input id="f-loan-words" value={formData.loanAmountWords} onChange={e => set('loanAmountWords', e.target.value)} placeholder="padesát tisíc korun českých" aria-label="Slovně (pro smlouvu)" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-transfer" className="site-form-label">Způsob předání</label>
                    <select id="f-loan-transfer" value={formData.transferMethod} onChange={e => set('transferMethod', e.target.value)} aria-label="Způsob předání" className={inputClass}>
                      <option value="transfer">Bankovním převodem</option>
                      <option value="cash">V hotovosti</option>
                    </select>
                    {cashOverLimit && (
                      <p role="alert" className="text-sm leading-6 text-red-400">Platba v hotovosti nad 270 000 Kč není možná. Zvolte bankovní převod.</p>
                    )}
                  </div>
                  {formData.transferMethod === 'transfer' && (
                    <div>
                      <label htmlFor="f-loan-disburse-days" className="site-form-label">Odeslat do (pracovní dny)</label>
                      <input id="f-loan-disburse-days" type="number" min="0" value={formData.disbursementDays} onChange={e => set('disbursementDays', e.target.value)} placeholder="5" aria-label="Odeslat do pracovních dnů" className={inputClass} />
                    </div>
                  )}
                  <div>
                    <label htmlFor="f-loan-interest" className="site-form-label">Úroková sazba (% p.a.)</label>
                    <input id="f-loan-interest" type="number" min="0" step="0.1" value={formData.interestRate} onChange={e => set('interestRate', e.target.value)} placeholder="0" aria-label="Úroková sazba (% p.a.)" className={inputClass} />
                    {Number(formData.interestRate) < 0
                      ? <p role="alert" className="mt-1.5 text-sm leading-6 text-red-400">Úroková sazba nemůže být záporná.</p>
                      : Number(formData.interestRate) > 15
                        ? <p role="alert" className="mt-1.5 text-sm leading-6 text-red-400">Zákon pevnou hranici nestanoví, ale nepřiměřeně vysoký úrok může být v rozporu s dobrými mravy, případně lichvou (§ 1796 OZ).</p>
                        : <p className="mt-1.5 text-sm leading-6 text-sand-dim">Bezúročná zápůjčka = 0 %</p>
                    }
                  </div>
                  {Number(formData.interestRate) > 0 && (
                    <>
                      <div>
                        <label htmlFor="f-loan-interest-pay" className="site-form-label">Splatnost úroků</label>
                        <select id="f-loan-interest-pay" value={formData.interestPayment} onChange={e => set('interestPayment', e.target.value)} aria-label="Splatnost úroků" className={inputClass}>
                          <option value="end">Jednorázově při splacení</option>
                          <option value="monthly">Měsíčně spolu s jistinou</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="f-loan-prepay-fee" className="site-form-label">Poplatek za předčasné splacení (%)</label>
                        <input id="f-loan-prepay-fee" type="number" min="0" step="0.1" value={formData.prepaymentFee} onChange={e => set('prepaymentFee', e.target.value)} placeholder="0" aria-label="Poplatek za předčasné splacení" className={inputClass} />
                      </div>
                    </>
                  )}
                  <div className="sm:col-span-2">
                    <label htmlFor="f-loan-purpose" className="site-form-label">Účel zápůjčky (dobrovolné)</label>
                    <input id="f-loan-purpose" value={formData.loanPurpose} onChange={e => set('loanPurpose', e.target.value)} placeholder="Nákup vozidla, rekonstrukce bytu, provozní náklady…" aria-label="Účel zápůjčky (dobrovolné)" className={inputClass} />
                  </div>
                </div>
              </section>

              {/* 04 Splácení */}
              <section className={cardClass}>
                <SectionTitle title="Způsob splácení" />
                <div className="space-y-4">
                  <ChoiceButtons
                    label="Způsob splácení"
                    hideLabel
                    fieldName="repaymentType"
                    value={formData.repaymentType}
                    onChange={(type) => set('repaymentType', type)}
                    options={[
                      { value: 'lump_sum', label: 'Jednorázově', hint: 'Celá částka splatná k jednomu datu.' },
                      { value: 'installments', label: 'Ve splátkách', hint: 'Pravidelné měsíční splátky.' },
                    ]}
                  />
                  {formData.repaymentType === 'lump_sum' && (
                    <div>
                      <label htmlFor="f-loan-repay-date" className="site-form-label">Datum splatnosti *</label>
                      <input id="f-loan-repay-date" name="repaymentDate" type="date" value={formData.repaymentDate} onChange={e => set('repaymentDate', e.target.value)} aria-label="Datum splatnosti *" className={inputClass} />
                    </div>
                  )}
                  {formData.repaymentType === 'installments' && (
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div>
                        <label htmlFor="f-loan-inst-count" className="site-form-label">Počet splátek</label>
                        <input id="f-loan-inst-count" name="installmentCount" type="number" min="1" value={formData.installmentCount} onChange={e => set('installmentCount', e.target.value)} placeholder="12" aria-label="Počet splátek" className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor="f-loan-inst-amount" className="site-form-label">Výše splátky (Kč)</label>
                        <input id="f-loan-inst-amount" name="installmentAmount" type="number" min="1" value={formData.installmentAmount} onChange={e => set('installmentAmount', e.target.value)} placeholder="4 500" aria-label="Výše splátky (Kč)" className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor="f-loan-payday" className="site-form-label">Den splatnosti splátky</label>
                        <input id="f-loan-payday" type="number" min="1" max="31" value={formData.paymentDay} onChange={e => set('paymentDay', e.target.value)} placeholder="15" aria-label="Den splatnosti splátky" className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor="f-loan-first-date" className="site-form-label">Datum 1. splátky</label>
                        <input id="f-loan-first-date" type="date" value={formData.firstPaymentDate} onChange={e => set('firstPaymentDate', e.target.value)} aria-label="Datum 1. splátky" className={inputClass} />
                      </div>
                    </div>
                  )}
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="f-loan-bank" className="site-form-label">Číslo účtu pro splácení</label>
                      <input id="f-loan-bank" value={formData.bankAccount} onChange={e => set('bankAccount', e.target.value)} placeholder="CZ65 0800 0000 1920 0014 5399" aria-label="Číslo účtu pro splácení" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="f-loan-vs" className="site-form-label">Variabilní symbol</label>
                      <input id="f-loan-vs" value={formData.variableSymbol} onChange={e => set('variableSymbol', e.target.value)} placeholder="20260001" aria-label="Variabilní symbol" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="f-loan-late-rate" className="site-form-label">Smluvní pokuta za prodlení (% z dlužné částky denně)</label>
                      <input id="f-loan-late-rate" type="number" min="0" step="0.001" value={formData.latePenaltyRate} onChange={e => set('latePenaltyRate', e.target.value)} placeholder="0.05" aria-label="Smluvní pokuta za prodlení (% z dlužné částky denně)" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="f-loan-min-penalty" className="site-form-label">Minimální pokuta za prodlení (Kč)</label>
                      <input id="f-loan-min-penalty" type="number" min="0" value={formData.minLatePenalty} onChange={e => set('minLatePenalty', e.target.value)} placeholder="100" aria-label="Minimální pokuta za prodlení" className={inputClass} />
                    </div>
                  </div>
                </div>
              </section>

              {/* 05 Zajištění */}
              <section className={cardClass}>
                <SectionTitle title="Zajištění pohledávky" subtitle="Doporučujeme u částek nad 50 000 Kč." />
                <div className="mb-6">
                  <ChoiceButtons
                    label="Zajištění pohledávky"
                    hideLabel
                    fieldName="securityType"
                    value={formData.securityType}
                    onChange={(type) => set('securityType', type)}
                    options={[
                      { value: 'none', label: 'Žádné' },
                      { value: 'guarantee', label: 'Ručitel' },
                      { value: 'pledge', label: 'Zástava' },
                      { value: 'bill', label: 'Směnka' },
                    ]}
                  />
                </div>
                {formData.securityType === 'guarantee' && (
                  <>
                    <div className="grid sm:grid-cols-2 gap-5">
                      <Field label="Jméno ručitele">
                        <input name="guarantorName" value={formData.guarantorName} onChange={e => set('guarantorName', e.target.value)} placeholder="Tomáš Kovář" aria-label="Jméno ručitele" className={inputClass} />
                      </Field>
                      <Field label="Rodné číslo / IČO ručitele">
                        <input value={formData.guarantorId} onChange={e => set('guarantorId', e.target.value)} placeholder="850505/1234" aria-label="Rodné číslo / IČO ručitele" className={inputClass} />
                      </Field>
                      <div className="sm:col-span-2">
                        <Field label="Adresa ručitele">
                          <input value={formData.guarantorAddress} onChange={e => set('guarantorAddress', e.target.value)} placeholder="Náměstí 5, Ostrava" aria-label="Adresa ručitele" className={inputClass} />
                        </Field>
                      </div>
                    </div>
                    <p className="mt-6 max-w-[65ch] text-sm leading-6 text-sand">
                      Ručitel přijímá ručení samostatným podpisem. Smlouva bude vyhotovena ve <strong>třech stejnopisech</strong> — věřitel, vydlužitel i ručitel obdrží po jednom. Ručitel musí být s obsahem smlouvy seznámen před podpisem.
                    </p>
                  </>
                )}
                {formData.securityType === 'pledge' && (
                  <Field label="Popis zástavy">
                    <textarea value={formData.pledgeDescription} onChange={e => set('pledgeDescription', e.target.value)} placeholder="Osobní automobil VW Golf, SPZ: 1AB 2345, VIN: WV1234…" aria-label="Popis zástavy" className={textareaClass} />
                  </Field>
                )}
              </section>

              {/* Řešení sporů */}
              <section className={cardClass}>
                <div className="mb-4">
                  <Field label="Řešení sporů">
                    <select aria-label="Řešení sporů" className={inputClass} name="disputeResolution" value={formData.disputeResolution} onChange={(e) => setFormData(p => ({ ...p, disputeResolution: e.target.value as 'court' | 'mediation' }))}>
                      <option value="court">Obecný soud (výchozí)</option>
                      <option value="mediation">Mediace (zákon č. 202/2012 Sb.)</option>
                    </select>
                  </Field>
                </div>
              </section>

              {/* 06 Vyberte úroveň zpracování dokumentu */}
              <section className={cardClass}>
                <BuilderTierSelector
                  contractType="loan"
                  tier={formData.tier}
                  onTierChange={(tier) =>
                    setFormData((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                  }
                />
              </section>
            </div>
          </div>

          <aside className={builderAsideClass}>
            <BuilderReview
              title="Analýza smlouvy"
              verdict={riskScore.label}
              score={riskScore.score}
              warnings={riskScore.warnings}
              okText="Smlouva o zápůjčce je v pořádku."
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title="Smlouva o zápůjčce" />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="loan"
                tier={formData.tier}
                documentLabel="Smlouva o zápůjčce"
                onUpgrade={() => setFormData((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              <button
                type="button"
                data-builder-generate=""
                onClick={() => setShowPreviewModal(true)}
                className="site-button-primary w-full"
              >
                Vygenerovat smlouvu
              </button>
              <p className="mt-3 text-center text-sm leading-6 text-sand-dim">
                Zobrazí se náhled dokumentu připraveného k odemčení
              </p>
            </BuilderCheckoutPanel>
          </aside>
        </div>
      </main>
      {showPreviewModal && (
        <PaymentModal
          sections={previewSections}
          title="Smlouva o zápůjčce"
          tier={formData.tier}
          onTierChange={(t) => setFormData((prev) => ({ ...prev, tier: t }))}
          contractType="loan"
          onPay={handleSubmit}
          isProcessing={isProcessing}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </>
  );
}

