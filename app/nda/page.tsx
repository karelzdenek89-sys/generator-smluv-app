'use client';

import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import { useMemo } from 'react';
import ContractPreview from '@/app/components/ContractPreview';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice, { ExtendedOnlyNote } from '@/app/components/BasicTierNotice';
import { BuilderIssuesNotice, BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { checkoutErrorMessage, leaveCheckout, requestCheckoutUrl } from '@/lib/checkout-client';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import { buildContractSections } from '@/lib/contracts';
import type { StoredContractData } from '@/lib/contracts';
import PaymentModal from '@/app/components/LazyPaymentModal';
import BuilderHeader from '@/app/components/BuilderHeader';
import {
  BuilderCheckoutPanel,
  BuilderFormHeading,
  BuilderReview,
  CheckRow,
  ChoiceButtons,
  Field,
  SectionTitle,
  builderAsideClass,
  builderLayoutClass,
  builderSectionClass,
} from '@/app/components/BuilderFormParts';

import { getNonCompeteIssue } from '@/lib/non-compete';

/** Bez těchto údajů objednávka neprojde; právě ony nesou hvězdičku. */
const REQUIRED_FIELDS = [
  'disclosingName', 'receivingName', 'confidentialInfoDesc', 'nonCompetePeriod', 'nonCompeteScope', 'nonCompeteTerritory',
] as const;

type NdaFormData = {
  ndaType: 'unilateral' | 'bilateral';
  disclosingName: string;
  disclosingId: string;
  disclosingAddress: string;
  disclosingEmail: string;
  receivingName: string;
  receivingId: string;
  receivingAddress: string;
  receivingEmail: string;
  confidentialInfoDesc: string;
  purposeOfDisclosure: string;
  ndaDuration: string;
  confidentialityAfterTermination: string;
  penaltyAmount: string;
  nonSolicitation: boolean;
  nonSolicitationPeriod: string;
  nonCompete: boolean;
  nonCompetePeriod: string;
  nonCompeteScope: string;
  nonCompeteTerritory: string;
  specialInfoCategories: string;
  notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

const inputClass = 'site-input';
const textareaClass = 'site-textarea';
const cardClass = builderSectionClass;

export default function NdaBuilderPage() {
  const [formData, setFormData] = useBuilderDraft<NdaFormData>({
    ndaType: 'unilateral',
    disclosingName: '',
    disclosingId: '',
    disclosingAddress: '',
    disclosingEmail: '',
    receivingName: '',
    receivingId: '',
    receivingAddress: '',
    receivingEmail: '',
    confidentialInfoDesc: '',
    purposeOfDisclosure: '',
    ndaDuration: '3 let',
    confidentialityAfterTermination: '5 let',
    penaltyAmount: '100000',
    nonSolicitation: false,
    nonSolicitationPeriod: '12 měsíců',
    nonCompete: false,
    nonCompetePeriod: '24 měsíců',
    nonCompeteScope: '',
    nonCompeteTerritory: 'Česká republika',
    specialInfoCategories: '',
    notaryUpsell: false,
    tier: 'basic' as const,
    disputeResolution: 'court' as const,
  });

  const set = (field: keyof NdaFormData, value: string | boolean) =>
    setFormData((p) => ({ ...p, [field]: value }));

  const riskAnalysis = useMemo(() => {
    let score = 100;
    const warnings: { text: string; level: 'high' | 'medium' | 'low' }[] = [];
    if (!formData.disclosingId || !formData.receivingId) {
      score -= 12;
      warnings.push({ text: 'Doplňte identifikační údaje jedné ze stran. Vymahatelnost může být oslabena.', level: 'medium' });
    }
    if (!formData.confidentialInfoDesc.trim()) {
      score -= 20;
      warnings.push({ text: 'Doplňte popis důvěrných informací. Smlouva bez vymezení předmětu je nevymahatelná.', level: 'high' });
    }
    if (!formData.purposeOfDisclosure.trim()) {
      score -= 10;
      warnings.push({ text: 'Doporučujeme vyplnit účel sdílení informací. Bez účelu je rozsah závazku nejasný.', level: 'medium' });
    }
    if (!formData.penaltyAmount || Number(formData.penaltyAmount) < 50000) {
      score -= 8;
      warnings.push({ text: 'Doporučujeme smluvní pokutu nad 50 000 Kč pro reálnou motivaci k dodržování mlčenlivosti.', level: 'low' });
    }
    if (formData.ndaType === 'bilateral' && (!formData.receivingAddress || !formData.disclosingAddress)) {
      score -= 5;
      warnings.push({ text: 'U oboustranné NDA doplňte adresy obou stran pro úplnost identifikace smluvních stran.', level: 'low' });
    }
    score = Math.max(0, Math.min(100, score));
    return {
      score,
      warnings,
      label: score >= 85 ? 'Dobré nastavení' : score >= 65 ? 'Průměrná ochrana' : 'Doporučená doplnění',
    };
  }, [formData]);

  const previewSections = useMemo(() => {
    try {
      if (!formData.disclosingName) return [];
      return buildContractSections({ ...formData, contractType: 'nda' } as StoredContractData);
    } catch {
      return [];
    }
  }, [formData]);

  const nonCompeteIssue = getNonCompeteIssue(formData);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!formData.disclosingName.trim()) list.push({ field: 'disclosingName', label: 'jméno poskytující strany' });
    if (!formData.receivingName.trim()) list.push({ field: 'receivingName', label: 'jméno přijímající strany' });
    if (!formData.confidentialInfoDesc.trim()) list.push({ field: 'confidentialInfoDesc', label: 'popis důvěrných informací' });
    if (nonCompeteIssue) list.push({ field: nonCompeteIssue.field, label: 'zákaz konkurence', message: nonCompeteIssue.message });
    return list;
  }, [formData, nonCompeteIssue]);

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

  const handleSubmit = async (addOns: string[], authorization: CheckoutAuthorization) => {
    if (issues.length > 0) {
      setShowPreviewModal(false);
      checkForm();
      return;
    }
    setPaymentError(null);
    setIsProcessing(true);
    try {
      leaveCheckout(await requestCheckoutUrl({
        contractType: 'nda',
        deliveryEmail: authorization.deliveryEmail,
        consent: authorization.consent,
        analyticsConsentGranted: authorization.analyticsConsentGranted,
        analyticsAttribution: authorization.analyticsAttribution,
        tier: formData.tier,
        addOns,
        notaryUpsell: formData.tier !== 'basic',
        payload: formData,
      }));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error));
      setIsProcessing(false);
    }
  };

  return (
    <BuilderIssuesProvider value={issuesState}>
      <main className="site-page contract-builder pb-24">

        <BuilderHeader docType="NDA — § 1746 odst. 2 OZ" note="Platba zabezpečena přes Stripe" badge="od 99 Kč" />

        <ContractLandingSection
          badge="§ 1746 odst. 2 občanského zákoníku"
          h1Main="NDA — smlouva o"
          h1Accent="mlčenlivosti online"
          subtitle="Vytvořte smlouvu o mlčenlivosti (NDA) pro ochranu důvěrných informací při obchodní spolupráci, jednáních nebo sdílení interních dat. Pokrývá rozsah důvěrných informací, dobu trvání závazku i sankce za porušení."
          benefits={[
            { text: 'Chrání obchodní tajemství, technická řešení i klientská data' },
            { text: 'Sestaveno dle § 1746 OZ a § 504 OZ (obchodní tajemství)' },
            { text: 'PDF ke stažení ihned po ověřené platbě' },
            { text: 'Pokrývá jednostranné i vzájemné NDA, zákaz konkurence' },
          ]}
          contents={[
            'Identifikaci stran (sdělující a přijímající strana)',
            'Definici důvěrných informací a jejich rozsahu',
            'Povinnosti přijímající strany (účel, uchování, omezení)',
            'Výjimky z mlčenlivosti (veřejně dostupné informace)',
            'Dobu trvání závazku mlčenlivosti',
            'Smluvní pokutu za porušení mlčenlivosti',
            'Volitelný zákaz konkurence (non-compete)',
            'Závěrečná ustanovení a vyšší moc',
          ]}
          whenSuitable={[
            'Před obchodním jednáním, kde sdílíte citlivé informace',
            'Při zadávání projektu externistovi nebo dodavateli',
            'Při představení produktu nebo investorovi',
            'Kdykoli potřebujete ochranu interních dat, algoritmů nebo klientských databází',
          ]}
          whenOther={[
            { label: 'Smlouva o spolupráci', href: '/spoluprace', text: 'Pokud potřebujete mlčenlivost jako součást širšího smluvního rámce spolupráce.' },
            { label: 'Smlouva o poskytování služeb', href: '/sluzby', text: 'Pokud sdílíte informace v rámci servisního nebo dodavatelského vztahu.' },
          ]}
          faq={[
            { q: 'Co je NDA a kdy ho potřebuji?', a: 'NDA (Non-Disclosure Agreement) neboli smlouva o mlčenlivosti zavazuje příjemce informací k jejich utajení. Potřebujete ji vždy, když sdílíte citlivé informace — obchodní plány, technická řešení, klientské databáze — s někým, kdo není vázán jiným závazkem.' },
            { q: 'Jaký je rozdíl mezi jednostranným a vzájemným NDA?', a: 'Jednostranné NDA zavazuje pouze jednu stranu (typicky příjemce informací). Vzájemné NDA zavazuje obě strany — vhodné, pokud obě strany sdílejí citlivé informace navzájem.' },
            { q: 'Jak dlouho může závazek mlčenlivosti trvat?', a: 'Zákon pevný limit nestanoví. Závazek uzavřený bez vážného důvodu na dobu delší než deset let ale lze po deseti letech navrhnout soudu ke zrušení (§ 2000 OZ). Doporučujeme 2–5 let pro obchodní informace, u obchodního tajemství může být závazek sjednán bez časového omezení.' },
            { q: 'Je NDA vymahatelné?', a: 'Ano, při porušení závazku má sdělující strana právo na náhradu škody a při sjednané smluvní pokutě i na její zaplacení. Písemná forma je pro vymahatelnost zásadní.' },
            { q: 'Dostanu dokument ihned po zaplacení?', a: 'Ano, PDF je k dispozici ke stažení okamžitě po dokončení platby.' },
          ]}
          ctaLabel="Vytvořit smlouvu o mlčenlivosti"
          formId="formular"
          guideHref="/nda-smlouva"
          guideLabel="Průvodce NDA — jednostranná vs. oboustranná mlčenlivost a rozsah závazku"
        />

        <div className={builderLayoutClass}>
          <div className="min-w-0">

            {/* Form container */}
            <div id="formular">
              <BuilderFormHeading title="Vyplňte údaje dokumentu" hint="Všechna povinná pole jsou označena *" />

              {/* 01 Typ NDA */}
              <section className={cardClass}>
                <SectionTitle title="Typ NDA" />
                <ChoiceButtons
                  label="Typ NDA"
                  hideLabel
                  value={formData.ndaType}
                  onChange={(type) => set('ndaType', type)}
                  options={[
                    { value: 'unilateral', label: 'Jednostranná', hint: 'Jedna strana sdílí informace druhé.' },
                    { value: 'bilateral', label: 'Oboustranná', hint: 'Obě strany si vzájemně sdílejí informace.' },
                  ]}
                />
              </section>

              {/* 02 Poskytující strana */}
              <section className={cardClass}>
                <SectionTitle title="Poskytující strana" subtitle="Strana, která sdílí důvěrné informace." />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Jméno / název *">
                    <input name="disclosingName" value={formData.disclosingName} onChange={e => set('disclosingName', e.target.value)} placeholder="Acme s.r.o." aria-label="Jméno / název *" className={inputClass} />
                  </Field>
                  <Field label="IČO / rodné číslo">
                    <input value={formData.disclosingId} onChange={e => set('disclosingId', e.target.value)} placeholder="12345678" aria-label="IČO / rodné číslo" className={inputClass} />
                  </Field>
                  <Field label="Sídlo / adresa">
                    <input value={formData.disclosingAddress} onChange={e => set('disclosingAddress', e.target.value)} placeholder="Václavské nám. 1, Praha 1" aria-label="Sídlo / adresa" className={inputClass} />
                  </Field>
                  <Field label="E-mail">
                    <input type="email" value={formData.disclosingEmail} onChange={e => set('disclosingEmail', e.target.value)} placeholder="kontakt@acme.cz" aria-label="E-mail" className={inputClass} />
                  </Field>
                </div>
              </section>

              {/* 03 Přijímající strana */}
              <section className={cardClass}>
                <SectionTitle title="Přijímající strana" subtitle="Strana, která přijímá a chrání důvěrné informace." />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Jméno / název *">
                    <input name="receivingName" value={formData.receivingName} onChange={e => set('receivingName', e.target.value)} placeholder="Jan Novák" aria-label="Jméno / název *" className={inputClass} />
                  </Field>
                  <Field label="IČO / rodné číslo">
                    <input value={formData.receivingId} onChange={e => set('receivingId', e.target.value)} placeholder="850101/1234" aria-label="IČO / rodné číslo" className={inputClass} />
                  </Field>
                  <Field label="Sídlo / adresa">
                    <input value={formData.receivingAddress} onChange={e => set('receivingAddress', e.target.value)} placeholder="Dlouhá 5, Brno" aria-label="Sídlo / adresa" className={inputClass} />
                  </Field>
                  <Field label="E-mail">
                    <input type="email" value={formData.receivingEmail} onChange={e => set('receivingEmail', e.target.value)} placeholder="jan.novak@email.cz" aria-label="E-mail" className={inputClass} />
                  </Field>
                </div>
              </section>

              {/* 04 Předmět a účel */}
              <section className={cardClass}>
                <SectionTitle title="Předmět a účel NDA" subtitle="Přesné vymezení chráněných informací je klíčem k vymahatelnosti." />
                <div className="space-y-4">
                  <Field label="Popis důvěrných informací *" hint="Čím přesnější popis, tím silnější ochrana v případě sporu.">
                    <textarea name="confidentialInfoDesc" value={formData.confidentialInfoDesc} onChange={e => set('confidentialInfoDesc', e.target.value)}
                      aria-label="Obchodní strategie, cenové kalkulace, zdrojové kódy, databáze zákazníků, výrobní postupy…"
                      className={textareaClass} />
                  </Field>
                  <Field label="Účel sdílení informací">
                    <textarea name="purposeOfDisclosure" value={formData.purposeOfDisclosure} onChange={e => set('purposeOfDisclosure', e.target.value)}
                      aria-label="Hodnocení potenciální obchodní spolupráce / vývoj softwarového produktu / due diligence…"
                      className={textareaClass} />
                  </Field>
                  <Field label="Zvláštní kategorie chráněných informací (volitelné)">
                    <input value={formData.specialInfoCategories} onChange={e => set('specialInfoCategories', e.target.value)}
                      placeholder="Osobní údaje, zdravotní záznamy, finanční data…" aria-label="Zvláštní kategorie chráněných informací" className={inputClass} />
                  </Field>
                </div>
              </section>

              {/* 05 Podmínky NDA */}
              <section className={cardClass}>
                <SectionTitle title="Podmínky a sankce" />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Doba trvání NDA">
                    <input value={formData.ndaDuration} onChange={e => set('ndaDuration', e.target.value)} placeholder="3 let" aria-label="Doba trvání NDA" className={inputClass} />
                  </Field>
                  <Field label="Důvěrnost po ukončení">
                    <input value={formData.confidentialityAfterTermination} onChange={e => set('confidentialityAfterTermination', e.target.value)} placeholder="5 let" aria-label="Důvěrnost po ukončení" className={inputClass} />
                  </Field>
                  <Field label="Smluvní pokuta (Kč)" hint="Min. 50 000 Kč pro reálnou odstrašující hodnotu.">
                    <input type="number" value={formData.penaltyAmount} onChange={e => set('penaltyAmount', e.target.value)} placeholder="100 000" aria-label="Smluvní pokuta (Kč)" className={inputClass} />
                  </Field>
                </div>
              </section>

              {/* 06 Volitelné doložky */}
              <section className={cardClass}>
                <SectionTitle title="Volitelné doložky" subtitle="Sjednejte ochranu důvěrných kontaktů nebo zákaz konkurence." />
                <ExtendedOnlyNote tier={formData.tier} />
                <div className="rows">
                  <CheckRow checked={formData.nonSolicitation} onChange={e => set('nonSolicitation', e.target.checked)} label="Zákaz zneužití důvěrných kontaktů na klienty" />
                  {formData.nonSolicitation && (
                    <div className="pb-4 pl-8 pt-4">
                      <Field label="Doba ochrany kontaktů po skončení smlouvy">
                        <input value={formData.nonSolicitationPeriod} onChange={e => set('nonSolicitationPeriod', e.target.value)} placeholder="12 měsíců" aria-label="Doba ochrany kontaktů po skončení smlouvy" className={inputClass} />
                      </Field>
                    </div>
                  )}
                  <CheckRow checked={formData.nonCompete} onChange={e => set('nonCompete', e.target.checked)} label="Zákaz konkurence" />
                  {formData.nonCompete && (
                    <div className="space-y-4 pb-4 pl-8 pt-4">
                      <Field label="Délka zákazu konkurence *" hint="Celkem nejvýše 5 let od účinnosti doložky (§ 2975 OZ).">
                        <input name="nonCompetePeriod" value={formData.nonCompetePeriod} onChange={e => set('nonCompetePeriod', e.target.value)} placeholder="24 měsíců" aria-label="Délka zákazu konkurence" className={inputClass} />
                      </Field>
                      <Field label="Zakázaná činnost / odvětví *">
                        <input name="nonCompeteScope" value={formData.nonCompeteScope} onChange={e => set('nonCompeteScope', e.target.value)} placeholder="Vývoj CRM softwaru pro pojišťovny v ČR" aria-label="Zakázaná činnost / odvětví" className={inputClass} />
                      </Field>
                      <Field label="Územní rozsah *">
                        <input name="nonCompeteTerritory" value={formData.nonCompeteTerritory} onChange={e => set('nonCompeteTerritory', e.target.value)} placeholder="Česká republika" aria-label="Územní rozsah" className={inputClass} />
                      </Field>
                    </div>
                  )}
                </div>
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

              {/* 07 Vyberte úroveň zpracování dokumentu */}
              <section className={cardClass}>
                <BuilderTierSelector
                  contractType="nda"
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
              verdict={riskAnalysis.label}
              score={riskAnalysis.score}
              warnings={riskAnalysis.warnings}
              okText="NDA je v pořádku."
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title="Smlouva o mlčenlivosti (NDA)" />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="nda"
                tier={formData.tier}
                documentLabel="NDA smlouva"
                onUpgrade={() => setFormData((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              <BuilderIssuesNotice />
              {issues.length === 0 && (
                <BasicTierNotice contractType="nda" tier={formData.tier} data={formData} />
              )}
              <button
                type="button"
                data-builder-generate=""
                onClick={openCheckout}
                className="site-button-primary w-full"
              >
                Vygenerovat smlouvu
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
          title="Smlouva o mlčenlivosti (NDA)"
          tier={formData.tier}
          onTierChange={(t) => setFormData((prev) => ({ ...prev, tier: t }))}
          contractType="nda"
          onPay={handleSubmit}
          contractData={formData}
          error={paymentError}
          isProcessing={isProcessing}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </BuilderIssuesProvider>
  );
}

