'use client';

import { cooperationIssues } from '@/lib/payment-issues';
import React, { useMemo } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import ContractPreview from '@/app/components/ContractPreview';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { BuilderIssuesNotice, BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { checkoutErrorMessage, leaveCheckout, requestCheckoutUrl } from '@/lib/checkout-client';
import { DATE_ORDER_MESSAGE, isEndBeforeStart, isUnfinishedYear } from '@/lib/date-order';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import { buildContractSections } from '@/lib/contracts';
import type { StoredContractData } from '@/lib/contracts';
import PaymentModal from '@/app/components/LazyPaymentModal';
import BuilderUserRoleField from '@/app/components/partners/BuilderUserRoleField';
import type { PartnerUserRole } from '@/lib/partners/types';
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
  builderSectionClass,
} from '@/app/components/BuilderFormParts';

/** Bez těchto údajů objednávka neprojde; právě ony nesou hvězdičku. */
const REQUIRED_FIELDS = [
  'partyAName', 'partyBName', 'cooperationScope',
] as const;

type FormData = {
  partnerUserRole: PartnerUserRole;
  partyAName: string; partyAId: string; partyAAddress: string; partyAEmail: string;
  partyBName: string; partyBId: string; partyBAddress: string; partyBEmail: string;
  cooperationScope: string; cooperationDetails: string; cooperationGoal: string;
  partyAContribution: string; partyBContribution: string;
  revenueModel: 'revenue_share' | 'fixed_fee' | 'custom';
  revenueShareA: string; revenueShareB: string; fixedFee: string; revenueDesc: string; settlementPeriod: string;
  ipSharing: 'joint' | 'partyA' | 'separate';
  coordinatorName: string;
  durationType: 'fixed' | 'indefinite'; startDate: string; endDate: string; noticePeriod: string;
  nonCompete: boolean; nonCompetePeriod: string; ndaPenalty: string;
  contractDate: string; notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

const inputClass = 'site-input';
const cardClass = builderSectionClass;

export default function SpolupraceePage() {
  const [form, setForm] = useBuilderDraft<FormData>({
    partnerUserRole: 'unknown',
    partyAName: '', partyAId: '', partyAAddress: '', partyAEmail: '',
    partyBName: '', partyBId: '', partyBAddress: '', partyBEmail: '',
    cooperationScope: '', cooperationDetails: '', cooperationGoal: '',
    partyAContribution: '', partyBContribution: '',
    revenueModel: 'revenue_share',
    revenueShareA: '50', revenueShareB: '50', fixedFee: '', revenueDesc: '', settlementPeriod: 'měsíčně',
    ipSharing: 'joint',
    coordinatorName: '',
    durationType: 'indefinite', startDate: '', endDate: '', noticePeriod: '3',
    nonCompete: false, nonCompetePeriod: '12', ndaPenalty: '100000',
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
    if (!form.cooperationScope) { score -= 25; warnings.push({ text: 'Doplňte předmět spolupráce — nejdůležitější část smlouvy.', level: 'high' }); }
    if (!form.partyAContribution || !form.partyBContribution) { score -= 15; warnings.push({ text: 'Doplňte příspěvky stran — může způsobit spory.', level: 'medium' }); }
    if (form.revenueModel === 'revenue_share' && Number(form.revenueShareA) + Number(form.revenueShareB) !== 100) { score -= 10; warnings.push({ text: 'Součet podílů na výnosech není 100 %.', level: 'high' }); }
    if (!form.notaryUpsell) { score -= 8; warnings.push({ text: 'Zvažte ochranu důvěrných informací a kontaktů.', level: 'medium' }); }
    return { score: Math.max(0, score), warnings, label: score >= 85 ? 'Silná smlouva' : score >= 65 ? 'Průměrná ochrana' : 'Doporučená doplnění' };
  }, [form]);

  const previewSections = useMemo(() => {
    try {
      if (!form.partyAName) return [];
      return buildContractSections({ ...form, contractType: 'cooperation' } as StoredContractData);
    } catch {
      return [];
    }
  }, [form]);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!form.partyAName?.trim()) list.push({ field: 'partyAName', label: 'jméno strany A' });
    if (!form.partyBName?.trim()) list.push({ field: 'partyBName', label: 'jméno strany B' });
    if (!form.cooperationScope?.trim()) list.push({ field: 'cooperationScope', label: 'popis spolupráce' });
    if (form.durationType === 'fixed' && isEndBeforeStart(form.startDate, form.endDate)) {
      list.push({ field: 'endDate', label: 'konec smlouvy', message: DATE_ORDER_MESSAGE.cs, quiet: isUnfinishedYear(form.endDate) });
    }
    list.push(...cooperationIssues(form, true));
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
      leaveCheckout(await requestCheckoutUrl({ contractType: 'cooperation', deliveryEmail: authorization.deliveryEmail, consent: authorization.consent, analyticsConsentGranted: authorization.analyticsConsentGranted, analyticsAttribution: authorization.analyticsAttribution, tier: form.tier, addOns, notaryUpsell: form.tier !== 'basic', payload: { ...form, contractType: 'cooperation' } }));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error));
      setIsProcessing(false);
    }
  };

  return (
    <BuilderIssuesProvider value={issuesState}>
      <main className="site-page contract-builder pb-24">
        <BuilderHeader docType="Smlouva o spolupráci — § 1746 odst. 2 OZ" />

        <ContractLandingSection
          badge="§ 1746 odst. 2 občanského zákoníku"
          h1Main="Smlouva o"
          h1Accent="spolupráci online"
          subtitle="Vytvořte smlouvu o spolupráci pro dlouhodobý obchodní vztah mezi OSVČ nebo firmami. Pokrývá rozdělení odpovědností, podíl na výnosech, duševní vlastnictví, mlčenlivost a podmínky ukončení."
          benefits={[
            { text: 'Inominátní smlouva dle § 1746 OZ — pro obchodní partnerství' },
            { text: 'Okamžité PDF ke stažení po zaplacení' },
            { text: 'Vhodné pro spolupráci OSVČ, freelancerů nebo firem' },
            { text: 'Pokrývá IP práva, příspěvky stran, rozdělení výnosů a exit klauzule' },
          ]}
          contents={[
            'Identifikaci obou spolupracujících stran',
            'Popis a rozsah spolupráce',
            'Příspěvky stran a způsob rozhodování',
            'Podíl na výnosech nebo honorář za spolupráci',
            'Vlastnictví duševního vlastnictví',
            'Závazek mlčenlivosti a volitelná ochrana kontaktů (rozšířená varianta)',
            'Podmínky ukončení a vypořádání (exit klauzule)',
            'Závěrečná ustanovení a vyšší moc',
          ]}
          whenSuitable={[
            'Dlouhodobá obchodní spolupráce dvou OSVČ nebo firem',
            'Společné projekty nebo výzkumné spolupráce',
            'Partnerství s podílem na výnosech nebo výsledcích',
            'Situace, kde je třeba jasně vymezit IP práva a mlčenlivost',
          ]}
          whenOther={[
            { label: 'Smlouva o dílo', href: '/smlouva-o-dilo', text: 'Pro jednorázové zhotovení konkrétního díla s předáním.' },
            { label: 'NDA (smlouva o mlčenlivosti)', href: '/nda', text: 'Pokud potřebujete pouze závazek mlčenlivosti bez dalšího smluvního rámce.' },
          ]}
          faq={[
            { q: 'Čím se smlouva o spolupráci liší od smlouvy o dílo?', a: 'Smlouva o spolupráci pokrývá dlouhodobý vztah s průběžným plněním a sdílenými cíli. Smlouva o dílo je zaměřena na jednorázový výsledek — dílo, které se zhotovuje a předává.' },
            { q: 'Je smlouva vhodná pro dvě fyzické osoby podnikající jako OSVČ?', a: 'Ano, smlouva je navržena právě pro spolupráci OSVČ nebo firem. Není vhodná pro vznik pracovního poměru.' },
            { q: 'Co jsou exit klauzule?', a: 'Ustanovení definující podmínky ukončení spolupráce — výpovědní doba, vypořádání pohledávek a další užívání společných výsledků.' },
            { q: 'Dostanu dokument ihned po zaplacení?', a: 'Ano, PDF je k dispozici ke stažení okamžitě po dokončení platby.' },
          ]}
          ctaLabel="Vytvořit smlouvu o spolupráci"
          formId="formular"
          guideHref="/blog/smlouva-o-spolupraci-2026"
          guideLabel="Průvodce smlouvou o spolupráci — podíl na výnosech, IP práva a exit"
        />

        <div className={builderLayoutClass}>
          <div className="min-w-0">

            <div id="formular">
              <BuilderFormHeading title="Vyplňte údaje dokumentu" hint="Všechna povinná pole jsou označena *" />
              <BuilderUserRoleField
                contractType="cooperation"
                locale="cs"
                value={form.partnerUserRole}
                onChange={(partnerUserRole) => setForm((current) => ({ ...current, partnerUserRole }))}
              />

              <section className={cardClass}>
                <SectionTitle title="Strana A" subtitle="Jedna ze spolupracujících stran (osoba nebo firma)." />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Jméno / název *"><input className={inputClass} name="partyAName" value={form.partyAName} onChange={set} placeholder="Jan Novák / ABC s.r.o." required /></Field>
                  <Field label="IČO / datum nar. *"><input className={inputClass} name="partyAId" value={form.partyAId} onChange={set} placeholder="12345678" /></Field>
                  <Field label="Adresa / sídlo *"><input className={inputClass} name="partyAAddress" value={form.partyAAddress} onChange={set} placeholder="Ulice 1, Praha" /></Field>
                  <Field label="E-mail"><input className={inputClass} name="partyAEmail" value={form.partyAEmail} onChange={set} type="email" placeholder="jan@firma.cz" /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Strana B" />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Jméno / název *"><input className={inputClass} name="partyBName" value={form.partyBName} onChange={set} placeholder="Marie Svobodová / XYZ s.r.o." required /></Field>
                  <Field label="IČO / datum nar. *"><input className={inputClass} name="partyBId" value={form.partyBId} onChange={set} placeholder="87654321" /></Field>
                  <Field label="Adresa / sídlo *"><input className={inputClass} name="partyBAddress" value={form.partyBAddress} onChange={set} placeholder="Ulice 5, Brno" /></Field>
                  <Field label="E-mail"><input className={inputClass} name="partyBEmail" value={form.partyBEmail} onChange={set} type="email" placeholder="marie@firma.cz" /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Předmět spolupráce" subtitle="Co budete společně dělat? Čím konkrétnější, tím lépe." />
                <div className="space-y-4">
                  <Field label="Oblast / popis spolupráce *">
                    <input className={inputClass} name="cooperationScope" value={form.cooperationScope} onChange={set} placeholder="Společný vývoj softwaru, marketingová kampaň, e-shop…" required />
                  </Field>
                  <Field label="Podrobný popis (nepovinné)">
                    <textarea className="site-textarea" name="cooperationDetails" value={form.cooperationDetails} onChange={set} placeholder="Strana A dodá technologické řešení, Strana B zajistí obchodní kanály…" />
                  </Field>
                  <Field label="Cíl spolupráce"><input className={inputClass} name="cooperationGoal" value={form.cooperationGoal} onChange={set} placeholder="Uvedení produktu na trh do Q3 2026" /></Field>
                  <Field label="Začátek spolupráce"><input className={inputClass} name="startDate" value={form.startDate} onChange={set} type="date" /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Příspěvky stran" subtitle="Co každá strana přináší — know-how, práce, peníze, kontakty. Vkládáte-li do spolupráce peníze nebo věci a dělíte si výnosy, může jít o společnost podle § 2716 OZ. K platnosti je pak nutný podepsaný soupis vkladů a za společné dluhy odpovídáte společně a nerozdílně (§ 2736 OZ)." />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label={`${form.partyAName || 'Strana A'} přispívá`}>
                    <textarea className="site-textarea" name="partyAContribution" value={form.partyAContribution} onChange={set} placeholder="Technologie, vývoj, pracovní kapacita…" />
                  </Field>
                  <Field label={`${form.partyBName || 'Strana B'} přispívá`}>
                    <textarea className="site-textarea" name="partyBContribution" value={form.partyBContribution} onChange={set} placeholder="Obchodní kanály, klientela, finance…" />
                  </Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Odměňování a rozdělení výnosů" />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Model odměňování">
                    <select className={inputClass} name="revenueModel" value={form.revenueModel} onChange={set}>
                      <option value="revenue_share">Podíl na výnosech (%)</option>
                      <option value="fixed_fee">Pevná odměna za spolupráci</option>
                      <option value="custom">Vlastní popis</option>
                    </select>
                  </Field>
                  {form.revenueModel === 'revenue_share' && (
                    <>
                      <Field label={`Podíl ${form.partyAName || 'Strany A'} (%)`}><input className={inputClass} name="revenueShareA" value={form.revenueShareA} onChange={set} type="number" min="0" max="100" step="any" /></Field>
                      <Field label={`Podíl ${form.partyBName || 'Strany B'} (%)`}><input className={inputClass} name="revenueShareB" value={form.revenueShareB} onChange={set} type="number" min="0" max="100" step="any" /></Field>
                      <Field label="Zúčtovací období"><input className={inputClass} name="settlementPeriod" value={form.settlementPeriod} onChange={set} placeholder="měsíčně" /></Field>
                    </>
                  )}
                  {form.revenueModel === 'fixed_fee' && <Field label={`Pevná odměna ${form.partyBName || 'Straně B'} (Kč/měsíc)`}><input className={inputClass} name="fixedFee" value={form.fixedFee} onChange={set} type="number" min="0.01" step="0.01" placeholder="20000" /></Field>}
                  {form.revenueModel === 'custom' && <div className="sm:col-span-2"><Field label="Popis odměňování"><textarea className="site-textarea" name="revenueDesc" value={form.revenueDesc} onChange={set} placeholder="Popište způsob odměňování…" /></Field></div>}
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Duševní vlastnictví a trvání" />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Práva k výsledkům spolupráce">
                    <select className={inputClass} name="ipSharing" value={form.ipSharing} onChange={set}>
                      <option value="joint">Obě strany (vzájemná licence)</option>
                      <option value="partyA">Strana A (výhradní licence)</option>
                      <option value="separate">Každý má práva k tomu, co vytvořil</option>
                    </select>
                  </Field>
                  <Field label="Koordinátor (nepovinné)"><input className={inputClass} name="coordinatorName" value={form.coordinatorName} onChange={set} placeholder="Jan Novák" /></Field>
                  <Field label="Trvání smlouvy">
                    <select className={inputClass} name="durationType" value={form.durationType} onChange={set}>
                      <option value="indefinite">Na dobu neurčitou</option>
                      <option value="fixed">Na dobu určitou</option>
                    </select>
                  </Field>
                  {form.durationType === 'fixed' ? <Field label="Konec smlouvy"><input className={inputClass} name="endDate" value={form.endDate} onChange={set} type="date" /></Field> : <Field label="Výpovědní doba (měsíce)"><input className={inputClass} name="noticePeriod" value={form.noticePeriod} onChange={set} type="number" /></Field>}
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Mlčenlivost a ochrana vztahů" />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Pokuta za porušení mlčenlivosti (Kč)">
                    <input className={inputClass} name="ndaPenalty" value={form.ndaPenalty} onChange={set} type="number" placeholder="100000" />
                  </Field>
                  <div className="sm:col-span-2">
                    <CheckRow name="nonCompete" checked={form.nonCompete} onChange={set} label="Zákaz zneužití důvěrných kontaktů na zákazníky" />
                  </div>
                  {form.nonCompete && (
                    <Field label="Doba ochrany po skončení (měsíce)">
                      <input className={inputClass} name="nonCompetePeriod" value={form.nonCompetePeriod} onChange={set} type="number" placeholder="12" />
                    </Field>
                  )}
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
                  contractType="cooperation"
                  tier={form.tier}
                  onTierChange={(tier) =>
                    setForm((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                  }
                />
              </section>
            </div>
          </div>

          <aside className={builderAsideClass}>
            <BuilderReview
              title="Analýza smlouvy"
              verdict={risk.label}
              score={risk.score}
              warnings={risk.warnings}
              okText="Smlouva o spolupráci je kompletní."
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title="Smlouva o spolupráci" />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="cooperation"
                tier={form.tier}
                documentLabel="Smlouva o spolupráci"
                onUpgrade={() => setForm((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              {!isProcessing && (
                <BuilderMissing
                  title="Před platbou vyplňte:"
                  items={[
                    !form.partyAName && 'Jméno strany A',
                    !form.partyBName && 'Jméno strany B',
                    !form.cooperationScope && 'Předmět spolupráce',
                  ]}
                />
              )}
              <BuilderIssuesNotice />
              {issues.length === 0 && (
                <BasicTierNotice contractType="cooperation" tier={form.tier} data={form} />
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
          title="Smlouva o spolupráci"
          tier={form.tier}
          onTierChange={(t) => setForm((prev) => ({ ...prev, tier: t }))}
          contractType="cooperation"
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

