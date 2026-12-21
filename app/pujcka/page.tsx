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
import { isValidMoney } from '@/lib/money';
import PaymentModal from '@/app/components/LazyPaymentModal';
import BuilderHeader from '@/app/components/BuilderHeader';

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

const inputClass =
  'w-full lg-field border border-white/[0.12] text-white rounded-xl px-4 py-3 outline-none placeholder:text-slate-400 focus:border-[#e8d092]/70 focus:ring-2 focus:ring-[#e8d092]/15 transition text-sm';
const textareaClass =
  'w-full min-h-[90px] resize-y lg-field border border-white/[0.12] text-white rounded-xl px-4 py-3 outline-none placeholder:text-slate-400 focus:border-[#e8d092]/70 focus:ring-2 focus:ring-[#e8d092]/15 transition text-sm';
const cardClass =
  'lg-card border border-white/[0.1] rounded-3xl p-6';
const labelClass = 'block text-xs font-bold uppercase tracking-[0.12em] text-slate-400 mb-1.5';

function SectionTitle({ index, title, subtitle }: { index: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <div className="text-[10px] font-black uppercase tracking-[0.22em] text-[#e8d092] mb-1">{index}</div>
      <h2 className="text-lg font-black text-white tracking-tight">{title}</h2>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
  );
}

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
      warnings.push({ text: 'Úrok přesahuje 15 % p.a. — hrozí neplatnost pro lichvu (§ 1796 OZ, NS 32 Cdo 2234/2021). Doporučujeme max. 15 % p.a.', level: 'high' });
    }
    return {
      score: Math.max(0, score),
      warnings,
      label: score >= 80 ? 'Dobré nastavení' : score >= 50 ? 'Průměrná ochrana' : 'Doporučená doplnění',
    };
  }, [formData]);

  const previewSections = useMemo(() => {
    try {
      if (!formData.lenderName) return [];
      return buildContractSections({ ...formData, contractType: 'loan' } as StoredContractData);
    } catch {
      return [];
    }
  }, [formData]);

  const scoreColor = riskScore.score >= 80 ? 'text-emerald-400' : riskScore.score >= 50 ? 'text-amber-400' : 'text-red-400';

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
    <main className="min-h-screen bg-transparent text-slate-200 pb-20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(245,158,11,0.07),transparent_30%)] pointer-events-none" />

      <BuilderHeader docType="Smlouva o zápůjčce — § 2390 OZ" note="Platba zabezpečena přes Stripe" badge={formData.tier === 'complete' ? '199 Kč' : '99 Kč'} />

      <ContractLandingSection
        badge="§ 2390 a násl. občanského zákoníku"
        h1Main="Smlouva o"
        h1Accent="zápůjčce online"
        subtitle="Vytvořte smlouvu o zápůjčce peněz nebo jiné věci. Dokument jasně stanoví výši půjčené částky, podmínky vrácení, úroky a sankce za prodlení — a chrání věřitele i dlužníka."
        benefits={[
          { icon: '⚖️', text: 'Sestaveno dle § 2390–2394 OZ — smlouva o zápůjčce' },
          { icon: '📄', text: 'PDF ke stažení ihned po ověřené platbě' },
          { icon: '💰', text: 'Pokrývá jednorázové splacení i splátkový kalendář' },
          { icon: '🔒', text: 'Smluvní úroky, sankce za prodlení a způsob platby' },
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
          { q: 'Musím jako věřitel zdanit úroky?', a: 'Úroky z půjčky jsou příjmem věřitele a podléhají dani z příjmů. Při půjčce v rodině nad 1 000 Kč doporučujeme konzultaci s daňovým poradcem.' },
          { q: 'Je bezúročná půjčka v pořádku?', a: 'Ano, zákon bezúročnou zápůjčku umožňuje. Pokud není sjednán úrok, nevzniká věřiteli nárok na jeho úhradu.' },
          { q: 'Co se stane, pokud dlužník nesplácí?', a: 'Věřitel má právo vymáhat dluh soudní cestou. Písemná smlouva o zápůjčce je zásadním důkazem při soudním řízení. Smluvní pokuta za prodlení může usnadnit vymáhání.' },
          { q: 'Dostanu dokument ihned po zaplacení?', a: 'Ano, PDF je k dispozici ke stažení okamžitě po dokončení platby.' },
        ]}
        ctaLabel="Vytvořit smlouvu o zápůjčce"
        formId="formular"
        guideHref="/pujcka-smlouva"
        guideLabel="Průvodce smlouvou o zápůjčce — úroky, splátkový kalendář a zajištění"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left column */}
          <div className="lg:col-span-7 space-y-6">

            {/* Form container */}
            <div id="formular">
              <div className="mb-6 border-t border-white/[0.08] pt-8">
                <h2 className="text-lg font-black text-white uppercase tracking-wide">Vyplňte údaje dokumentu</h2>
                <p className="text-sm text-slate-400 mt-1">Všechna povinná pole jsou označena *</p>
              </div>

              <div className="mb-6 rounded-2xl border border-amber-500/20 bg-amber-500/5 px-5 py-4 text-xs leading-relaxed text-slate-400">
                <span className="font-bold text-amber-400">Upozornění:</span>{' '}
                Tato šablona je určena pro soukromé zápůjčky mezi fyzickými nebo právnickými osobami (§ 2390 OZ).
                Pokud půjčujete peníze podnikatelsky nebo opakovaně za odměnu, může se na vás vztahovat zákon č. 257/2016 Sb.
                o spotřebitelském úvěru, který vyžaduje licenci ČNB a splnění přísných informačních povinností.
                V takovém případě doporučujeme konzultaci s právníkem.
              </div>

              {/* 01 Věřitel */}
              <section className={cardClass}>
                <SectionTitle index="01" title="Věřitel (půjčující)" subtitle="Osoba nebo firma, která peníze poskytuje." />
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="f-loan-lender-name" className={labelClass}>Jméno / název *</label>
                    <input id="f-loan-lender-name" name="lenderName" value={formData.lenderName} onChange={e => set('lenderName', e.target.value)} placeholder="Jan Novák" aria-label="Jméno / název *" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-lender-id" className={labelClass}>Rodné číslo / IČO</label>
                    <input id="f-loan-lender-id" value={formData.lenderId} onChange={e => set('lenderId', e.target.value)} placeholder="760101/1234" aria-label="Rodné číslo / IČO" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-lender-addr" className={labelClass}>Adresa / sídlo</label>
                    <input id="f-loan-lender-addr" value={formData.lenderAddress} onChange={e => set('lenderAddress', e.target.value)} placeholder="Ulice 1, Praha 1" aria-label="Adresa / sídlo" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-lender-email" className={labelClass}>E-mail</label>
                    <input id="f-loan-lender-email" type="email" value={formData.lenderEmail} onChange={e => set('lenderEmail', e.target.value)} placeholder="jan@email.cz" aria-label="E-mail" className={inputClass} />
                  </div>
                </div>
              </section>

              {/* 02 Dlužník */}
              <section className={cardClass}>
                <SectionTitle index="02" title="Dlužník (přijímající)" subtitle="Osoba nebo firma, která peníze přijímá." />
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="f-loan-borrower-name" className={labelClass}>Jméno / název *</label>
                    <input id="f-loan-borrower-name" name="borrowerName" value={formData.borrowerName} onChange={e => set('borrowerName', e.target.value)} placeholder="Petra Svobodová" aria-label="Jméno / název *" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-borrower-id" className={labelClass}>Rodné číslo / IČO</label>
                    <input id="f-loan-borrower-id" value={formData.borrowerId} onChange={e => set('borrowerId', e.target.value)} placeholder="900315/5678" aria-label="Rodné číslo / IČO" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-borrower-addr" className={labelClass}>Adresa / sídlo</label>
                    <input id="f-loan-borrower-addr" value={formData.borrowerAddress} onChange={e => set('borrowerAddress', e.target.value)} placeholder="Dlouhá 5, Brno" aria-label="Adresa / sídlo" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-borrower-email" className={labelClass}>E-mail</label>
                    <input id="f-loan-borrower-email" type="email" value={formData.borrowerEmail} onChange={e => set('borrowerEmail', e.target.value)} placeholder="petra@email.cz" aria-label="E-mail" className={inputClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="f-loan-borrower-bank" className={labelClass}>Číslo účtu dlužníka (pro převod)</label>
                    <input id="f-loan-borrower-bank" value={formData.borrowerBankAccount} onChange={e => set('borrowerBankAccount', e.target.value)} placeholder="CZ65 0800 0000 1920 0014 5399" aria-label="Číslo účtu dlužníka (pro převod)" className={inputClass} />
                  </div>
                </div>
              </section>

              {/* 03 Předmět zápůjčky */}
              <section className={cardClass}>
                <SectionTitle index="03" title="Výše a účel zápůjčky" />
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="f-loan-amount" className={labelClass}>Výše zápůjčky (Kč) *</label>
                    <input id="f-loan-amount" name="loanAmount" type="number" min="1" value={formData.loanAmount} onChange={e => set('loanAmount', e.target.value)} placeholder="50 000" aria-label="Výše zápůjčky (Kč) *" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-words" className={labelClass}>Slovně (pro smlouvu)</label>
                    <input id="f-loan-words" value={formData.loanAmountWords} onChange={e => set('loanAmountWords', e.target.value)} placeholder="padesát tisíc korun českých" aria-label="Slovně (pro smlouvu)" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="f-loan-transfer" className={labelClass}>Způsob předání</label>
                    <select id="f-loan-transfer" value={formData.transferMethod} onChange={e => set('transferMethod', e.target.value)} aria-label="Způsob předání" className={inputClass}>
                      <option value="transfer">Bankovním převodem</option>
                      <option value="cash">V hotovosti</option>
                    </select>
                  </div>
                  {formData.transferMethod === 'transfer' && (
                    <div>
                      <label htmlFor="f-loan-disburse-days" className={labelClass}>Odeslat do (pracovní dny)</label>
                      <input id="f-loan-disburse-days" type="number" min="0" value={formData.disbursementDays} onChange={e => set('disbursementDays', e.target.value)} placeholder="5" aria-label="Odeslat do pracovních dnů" className={inputClass} />
                    </div>
                  )}
                  <div>
                    <label htmlFor="f-loan-interest" className={labelClass}>Úroková sazba (% p.a.)</label>
                    <input id="f-loan-interest" type="number" min="0" step="0.1" value={formData.interestRate} onChange={e => set('interestRate', e.target.value)} placeholder="0" aria-label="Úroková sazba (% p.a.)" className={inputClass} />
                    {Number(formData.interestRate) < 0
                      ? <p className="text-xs text-red-400 font-medium mt-1">⚠ Úroková sazba nemůže být záporná.</p>
                      : Number(formData.interestRate) > 15
                        ? <p className="text-xs text-red-400 font-medium mt-1">⚠ Nad 15 % p.a. hrozí neplatnost pro lichvu (§ 1796 OZ). Doporučujeme max. 15 %.</p>
                        : <p className="text-xs text-slate-400 mt-1">Bezúročná zápůjčka = 0 %</p>
                    }
                  </div>
                  {Number(formData.interestRate) > 0 && (
                    <>
                      <div>
                        <label htmlFor="f-loan-interest-pay" className={labelClass}>Splatnost úroků</label>
                        <select id="f-loan-interest-pay" value={formData.interestPayment} onChange={e => set('interestPayment', e.target.value)} aria-label="Splatnost úroků" className={inputClass}>
                          <option value="end">Jednorázově při splacení</option>
                          <option value="monthly">Měsíčně spolu s jistinou</option>
                        </select>
                      </div>
                      <div>
                        <label htmlFor="f-loan-prepay-fee" className={labelClass}>Poplatek za předčasné splacení (%)</label>
                        <input id="f-loan-prepay-fee" type="number" min="0" step="0.1" value={formData.prepaymentFee} onChange={e => set('prepaymentFee', e.target.value)} placeholder="0" aria-label="Poplatek za předčasné splacení" className={inputClass} />
                      </div>
                    </>
                  )}
                  <div className="sm:col-span-2">
                    <label htmlFor="f-loan-purpose" className={labelClass}>Účel zápůjčky (dobrovolné)</label>
                    <input id="f-loan-purpose" value={formData.loanPurpose} onChange={e => set('loanPurpose', e.target.value)} placeholder="Nákup vozidla, rekonstrukce bytu, provozní náklady…" aria-label="Účel zápůjčky (dobrovolné)" className={inputClass} />
                  </div>
                </div>
              </section>

              {/* 04 Splácení */}
              <section className={cardClass}>
                <SectionTitle index="04" title="Způsob splácení" />
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    {(['lump_sum', 'installments'] as const).map(type => (
                      <button
                        key={type}
                        type="button"
                        data-field-name="repaymentType"
                        data-field-value={type}
                        onClick={() => set('repaymentType', type)}
                        className={`p-4 rounded-2xl border text-left transition ${formData.repaymentType === type ? 'border-[#c9a852]/60 bg-[#c9a852]/[0.08]' : 'lg-card border-white/[0.1] hover:border-[#e8d092]/35'}`}>
                        <div className="font-bold text-white text-sm mb-1">{type === 'lump_sum' ? 'Jednorázově' : 'Ve splátkách'}</div>
                        <div className="text-xs text-slate-400">
                          {type === 'lump_sum' ? 'Celá částka splatná k jednomu datu.' : 'Pravidelné měsíční splátky.'}
                        </div>
                      </button>
                    ))}
                  </div>
                  {formData.repaymentType === 'lump_sum' && (
                    <div>
                      <label htmlFor="f-loan-repay-date" className={labelClass}>Datum splatnosti *</label>
                      <input id="f-loan-repay-date" name="repaymentDate" type="date" value={formData.repaymentDate} onChange={e => set('repaymentDate', e.target.value)} aria-label="Datum splatnosti *" className={inputClass} />
                    </div>
                  )}
                  {formData.repaymentType === 'installments' && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="f-loan-inst-count" className={labelClass}>Počet splátek</label>
                        <input id="f-loan-inst-count" name="installmentCount" type="number" min="1" value={formData.installmentCount} onChange={e => set('installmentCount', e.target.value)} placeholder="12" aria-label="Počet splátek" className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor="f-loan-inst-amount" className={labelClass}>Výše splátky (Kč)</label>
                        <input id="f-loan-inst-amount" name="installmentAmount" type="number" min="1" value={formData.installmentAmount} onChange={e => set('installmentAmount', e.target.value)} placeholder="4 500" aria-label="Výše splátky (Kč)" className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor="f-loan-payday" className={labelClass}>Den splatnosti splátky</label>
                        <input id="f-loan-payday" type="number" min="1" max="31" value={formData.paymentDay} onChange={e => set('paymentDay', e.target.value)} placeholder="15" aria-label="Den splatnosti splátky" className={inputClass} />
                      </div>
                      <div>
                        <label htmlFor="f-loan-first-date" className={labelClass}>Datum 1. splátky</label>
                        <input id="f-loan-first-date" type="date" value={formData.firstPaymentDate} onChange={e => set('firstPaymentDate', e.target.value)} aria-label="Datum 1. splátky" className={inputClass} />
                      </div>
                    </div>
                  )}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="f-loan-bank" className={labelClass}>Číslo účtu pro splácení</label>
                      <input id="f-loan-bank" value={formData.bankAccount} onChange={e => set('bankAccount', e.target.value)} placeholder="CZ65 0800 0000 1920 0014 5399" aria-label="Číslo účtu pro splácení" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="f-loan-vs" className={labelClass}>Variabilní symbol</label>
                      <input id="f-loan-vs" value={formData.variableSymbol} onChange={e => set('variableSymbol', e.target.value)} placeholder="20260001" aria-label="Variabilní symbol" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="f-loan-late-rate" className={labelClass}>Úrok z prodlení (% denně)</label>
                      <input id="f-loan-late-rate" type="number" min="0" step="0.001" value={formData.latePenaltyRate} onChange={e => set('latePenaltyRate', e.target.value)} placeholder="0.05" aria-label="Úrok z prodlení (% denně)" className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor="f-loan-min-penalty" className={labelClass}>Minimální pokuta za prodlení (Kč)</label>
                      <input id="f-loan-min-penalty" type="number" min="0" value={formData.minLatePenalty} onChange={e => set('minLatePenalty', e.target.value)} placeholder="100" aria-label="Minimální pokuta za prodlení" className={inputClass} />
                    </div>
                  </div>
                </div>
              </section>

              {/* 05 Zajištění */}
              <section className={cardClass}>
                <SectionTitle index="05" title="Zajištění pohledávky" subtitle="Doporučujeme u částek nad 50 000 Kč." />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  {(['none', 'guarantee', 'pledge', 'bill'] as const).map(type => {
                    const labels = { none: 'Žádné', guarantee: 'Ručitel', pledge: 'Zástava', bill: 'Směnka' };
                    return (
                      <button
                        key={type}
                        type="button"
                        data-field-name="securityType"
                        data-field-value={type}
                        onClick={() => set('securityType', type)}
                        className={`p-3 rounded-xl border text-sm font-semibold transition ${formData.securityType === type ? 'border-[#c9a852] bg-[#c9a852]/[0.08] text-white' : 'lg-card border-white/[0.1] text-slate-300 hover:border-[#e8d092]/35'}`}>
                        {labels[type]}
                      </button>
                    );
                  })}
                </div>
                {formData.securityType === 'guarantee' && (
                  <>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClass}>Jméno ručitele</label>
                        <input name="guarantorName" value={formData.guarantorName} onChange={e => set('guarantorName', e.target.value)} placeholder="Tomáš Kovář" aria-label="Jméno ručitele" className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>Rodné číslo / IČO ručitele</label>
                        <input value={formData.guarantorId} onChange={e => set('guarantorId', e.target.value)} placeholder="850505/1234" aria-label="Rodné číslo / IČO ručitele" className={inputClass} />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Adresa ručitele</label>
                        <input value={formData.guarantorAddress} onChange={e => set('guarantorAddress', e.target.value)} placeholder="Náměstí 5, Ostrava" aria-label="Adresa ručitele" className={inputClass} />
                      </div>
                    </div>
                    <div className="mt-4 rounded-xl bg-amber-500/5 border border-amber-500/20 px-4 py-3 text-xs text-amber-300 leading-relaxed">
                      ℹ Ručitel přijímá ručení samostatným podpisem. Smlouva bude vyhotovena ve <strong>třech stejnopisech</strong> — věřitel, vydlužitel i ručitel obdrží po jednom. Ručitel musí být s obsahem smlouvy seznámen před podpisem.
                    </div>
                  </>
                )}
                {formData.securityType === 'pledge' && (
                  <div>
                    <label className={labelClass}>Popis zástavy</label>
                    <textarea value={formData.pledgeDescription} onChange={e => set('pledgeDescription', e.target.value)} placeholder="Osobní automobil VW Golf, SPZ: 1AB 2345, VIN: WV1234…" aria-label="Popis zástavy" className={textareaClass} />
                  </div>
                )}
              </section>

              {/* Řešení sporů */}
              <section className={cardClass}>
                <div className="mb-4">
                  <div className="text-xs font-black uppercase tracking-widest text-slate-400 mb-3">Řešení sporů</div>
                  <select aria-label="Obecný soud (výchozí)" className={inputClass} name="disputeResolution" value={formData.disputeResolution} onChange={(e) => setFormData(p => ({ ...p, disputeResolution: e.target.value as 'court' | 'mediation' }))}>
                    <option value="court">Obecný soud (výchozí)</option>
                    <option value="mediation">Mediace (zákon č. 202/2012 Sb.)</option>
                  </select>
                </div>
              </section>

              {/* 06 Vyberte úroveň zpracování dokumentu */}
              <section className={cardClass}>
                <SectionTitle index="06" title="Vyberte úroveň zpracování dokumentu" subtitle="Zvolte úroveň ochrany dle výše zápůjčky." />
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

          {/* Right sidebar */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
            {/* Watermarked document preview */}
            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title="Smlouva o zápůjčce" />
            )}

            {/* Risk analysis */}
            <div className={cardClass}>
              <div className="text-[10px] font-black uppercase tracking-widest text-[#e8d092] mb-4">Analýza smlouvy</div>
              <div className="flex items-center gap-4 mb-4">
                <div className={`text-5xl font-black ${scoreColor}`}>{riskScore.score}</div>
                <div>
                  <div className={`font-bold ${scoreColor}`}>{riskScore.label}</div>
                  <div className="text-xs text-slate-400">ze 100 bodů</div>
                </div>
              </div>
              {riskScore.warnings.length === 0
                ? <p className="text-sm text-emerald-400">✓ Smlouva o zápůjčce je v pořádku.</p>
                : <ul className="space-y-2">{riskScore.warnings.map((w, i) => (
                    <li key={i} className={`text-xs rounded-lg px-3 py-2 ${w.level === 'high' ? 'bg-red-500/10 text-red-300' : 'bg-amber-500/10 text-amber-300'}`}>
                      {w.level === 'high' ? '⚠ ' : '▲ '}{w.text}
                    </li>
                  ))}</ul>
              }
            </div>

            {/* Payment card */}
            <div className={cardClass}>
              <BuilderCheckoutSummary
                contractType="loan"
                tier={formData.tier}
                documentLabel="Smlouva o zápůjčce"
                onUpgrade={() => setFormData((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />

              {/* GDPR */}
                              {/* Tlačítko generování */}
                <button
                  data-builder-generate=""
                  onClick={() => setShowPreviewModal(true)}
                  className="w-full py-5 bg-gradient-to-r from-[#b38d44] via-[#c9a852] to-[#e8d092] text-[#0a0c12] font-black text-base rounded-full hover:brightness-[1.06] transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_14px_36px_-12px_rgba(201,168,82,0.55)] active:scale-[0.98] uppercase tracking-tight"
                >
                  Vygenerovat smlouvu →
                </button>

                <p className="mt-3 text-center text-[11px] text-slate-400">
                  Zobrazí se náhled dokumentu připraveného k odemčení
                </p>
            </div>
          </div>
        </div>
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



