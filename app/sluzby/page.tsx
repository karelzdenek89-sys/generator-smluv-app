'use client';

import React, { useMemo } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import ContractPreview from '@/app/components/ContractPreview';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { BuilderIssuesNotice, BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { isValidMoney } from '@/lib/money';
import { checkoutErrorMessage, leaveCheckout, requestCheckoutUrl } from '@/lib/checkout-client';
import { DATE_ORDER_MESSAGE, isEndBeforeStart, isUnfinishedYear } from '@/lib/date-order';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import { buildContractSections } from '@/lib/contracts';
import type { StoredContractData } from '@/lib/contracts';
import PaymentModal from '@/app/components/LazyPaymentModal';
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
  'providerName', 'clientName', 'serviceDescription', 'hourlyRate', 'monthlyFee', 'totalPrice',
] as const;

type FormData = {
  providerName: string; providerIco: string; providerAddress: string; providerEmail: string; providerPhone: string;
  clientName: string; clientId: string; clientAddress: string; clientEmail: string;
  serviceDescription: string; serviceDetails: string; deliverables: string;
  startDate: string; durationType: 'fixed' | 'indefinite'; endDate: string; noticePeriod: string;
  pricingType: 'hourly' | 'monthly_flat' | 'lump_sum';
  hourlyRate: string; monthlyFee: string; totalPrice: string; payDay: string;
  invoicePeriod: string; invoiceDueDays: string; lateInterest: string;
  vatPayer: 'yes' | 'no'; penaltyRate: string;
  ipOwnership: 'client' | 'provider';
  uptime: string; responseTime: string; acceptanceDays: string; slaDiscount: string; maxDiscount: string; confidentialityPenalty: string;
  contractDate: string; notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

const inputClass = 'site-input';
const cardClass = builderSectionClass;

export default function SluzbyPage() {
  const [form, setForm] = useBuilderDraft<FormData>({
    providerName: '', providerIco: '', providerAddress: '', providerEmail: '', providerPhone: '',
    clientName: '', clientId: '', clientAddress: '', clientEmail: '',
    serviceDescription: '', serviceDetails: '', deliverables: '',
    startDate: '', durationType: 'indefinite', endDate: '', noticePeriod: '1',
    pricingType: 'monthly_flat',
    hourlyRate: '', monthlyFee: '', totalPrice: '', payDay: '15',
    invoicePeriod: 'měsíčně', invoiceDueDays: '14', lateInterest: '0,05',
    vatPayer: 'no', penaltyRate: '0,05',
    ipOwnership: 'client',
    uptime: '99', responseTime: '4', acceptanceDays: '10', slaDiscount: '5', maxDiscount: '15', confidentialityPenalty: '50000',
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
    if (!form.serviceDescription) { score -= 25; warnings.push({ text: 'Doplňte popis služeb — nejdůležitější část smlouvy.', level: 'high' }); }
    if (!form.providerIco && !form.clientId) { score -= 15; warnings.push({ text: 'Doplňte identifikaci stran (IČO/datum nar.).', level: 'high' }); }
    if (!form.hourlyRate && !form.monthlyFee && !form.totalPrice) { score -= 20; warnings.push({ text: 'Doplňte cenu — smlouva je nekompletní.', level: 'high' }); }
    if (!form.deliverables) { score -= 8; warnings.push({ text: 'Bez specifikace výstupů mohou vzniknout spory o plnění.', level: 'medium' }); }
    return { score: Math.max(0, score), warnings, label: score >= 85 ? 'Silná smlouva' : score >= 65 ? 'Průměrná ochrana' : 'Doporučená doplnění' };
  }, [form]);

  const previewSections = useMemo(() => {
    try {
      if (!form.providerName) return [];
      return buildContractSections({ ...form, contractType: 'service' } as StoredContractData);
    } catch {
      return [];
    }
  }, [form]);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!form.providerName?.trim()) list.push({ field: 'providerName', label: 'název poskytovatele' });
    if (!form.clientName?.trim()) list.push({ field: 'clientName', label: 'název objednatele' });
    if (!form.serviceDescription?.trim()) list.push({ field: 'serviceDescription', label: 'popis služeb' });
    if (form.durationType === 'fixed' && isEndBeforeStart(form.startDate, form.endDate)) {
      list.push({ field: 'endDate', label: 'konec smlouvy', message: DATE_ORDER_MESSAGE.cs, quiet: isUnfinishedYear(form.endDate) });
    }
    const priceField = ({ hourly: 'hourlyRate', monthly_flat: 'monthlyFee', lump_sum: 'totalPrice' } as const)[form.pricingType];
    if (!isValidMoney(form[priceField])) list.push({ field: priceField, label: 'cena' });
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
      leaveCheckout(await requestCheckoutUrl({ contractType: 'service', deliveryEmail: authorization.deliveryEmail, consent: authorization.consent, analyticsConsentGranted: authorization.analyticsConsentGranted, analyticsAttribution: authorization.analyticsAttribution, tier: form.tier, addOns, notaryUpsell: form.tier !== 'basic', payload: { ...form, contractType: 'service' } }));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error));
      setIsProcessing(false);
    }
  };

  return (
    <BuilderIssuesProvider value={issuesState}>
      <main className="site-page contract-builder pb-24">
        <BuilderHeader docType="Smlouva o poskytování služeb — § 1746 OZ" />

        <ContractLandingSection
          badge="§ 1746 odst. 2 občanského zákoníku"
          h1Main="Smlouva o poskytování"
          h1Accent="služeb online"
          subtitle="Vytvořte smlouvu o poskytování služeb pro kontinuální nebo opakovanou spolupráci mezi poskytovatelem a klientem. Vhodné pro freelancery, OSVČ i firmy — pokrývá cenu, fakturaci, IP práva a podmínky ukončení."
          benefits={[
            { text: 'Inominátní smlouva dle § 1746 OZ — flexibilní základ pro B2B i B2C' },
            { text: 'Okamžité PDF ke stažení po zaplacení' },
            { text: 'Pokrývá hodinovou i paušální cenu, fakturaci a IP práva' },
            { text: 'Jasně vymezená odpovědnost, výpovědní podmínky a sankce' },
          ]}
          contents={[
            'Identifikaci poskytovatele a klienta',
            'Popis poskytovaných služeb a výstupů',
            'Cenu služeb (hodinová sazba nebo měsíční paušál)',
            'Fakturační cyklus a splatnost',
            'Vlastnictví duševního vlastnictví vzniklého při plnění',
            'Výpovědní dobu a podmínky ukončení smlouvy',
            'Smluvní pokuty a sankce za prodlení',
            'Závěrečná ustanovení a vyšší moc',
          ]}
          whenSuitable={[
            'Kontinuální nebo opakovaná spolupráce s OSVČ nebo firmou',
            'Marketing, grafický design, programování nebo jiné odborné služby na fakturu',
            'Vztahy, kde je klíčové ošetřit duševní vlastnictví a podmínky ukončení',
            'B2B smlouvy bez vzniku pracovněprávního vztahu',
          ]}
          whenOther={[
            { label: 'Smlouva o dílo', href: '/smlouva-o-dilo', text: 'Pro jednorázové výsledky — zhotovení konkrétního díla s předáním a akceptací (stavba, vývoj softwaru jako projekt).' },
            { label: 'Dohoda o provedení práce (DPP)', href: '/dpp', text: 'Pokud jde o fyzickou osobu vykonávající práci v pracovněprávním vztahu do 300 hodin ročně.' },
          ]}
          faq={[
            { q: 'Jaký je rozdíl mezi smlouvou o službách a smlouvou o dílo?', a: 'Smlouva o poskytování služeb pokrývá průběžné nebo opakované plnění (měsíční paušál za marketing, IT správu apod.). Smlouva o dílo je zaměřena na konkrétní výsledek — dílo, které se předává a přijímá (dokončená stavba, webová stránka).' },
            { q: 'Je smlouva vhodná i pro zahraniční klienty?', a: 'Dokument je sestaven dle českého práva. Pro zahraniční vztahy doporučujeme doplnit ujednání o rozhodném právu a jurisdikci.' },
            { q: 'Kdo vlastní výstupy — já nebo klient?', a: 'Závisí na smluvním ujednání. Formulář umožňuje zvolit, zda klient získá k výstupům výhradní, nebo nevýhradní licenci. Bez explicitního ujednání může být situace sporná.' },
            { q: 'Dostanu dokument ihned po zaplacení?', a: 'Ano, PDF je k dispozici ke stažení okamžitě po dokončení platby.' },
          ]}
          ctaLabel="Vytvořit smlouvu o službách"
          formId="formular"
          guideHref="/smlouva-o-sluzbach"
          guideLabel="Průvodce smlouvou o službách — SLA, IP práva, mlčenlivost a paušál"
        />

        <div className={builderLayoutClass}>
          <div className="min-w-0">

            <div id="formular">
              <BuilderFormHeading title="Vyplňte údaje dokumentu" hint="Všechna povinná pole jsou označena *" />

              <section className={cardClass}>
                <SectionTitle title="Poskytovatel služeb" subtitle="Freelancer, agentura nebo firma poskytující služby." />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Jméno / název *"><input className={inputClass} name="providerName" value={form.providerName} onChange={set} placeholder="Jan Novák, webdesigner" required /></Field>
                  <Field label="IČO (OSVČ/firma)"><input inputMode="numeric" className={inputClass} name="providerIco" value={form.providerIco} onChange={set} placeholder="12345678" /></Field>
                  <Field label="Adresa / sídlo *"><input className={inputClass} name="providerAddress" value={form.providerAddress} onChange={set} placeholder="Ulice 1, Praha 5" /></Field>
                  <Field label="E-mail *"><input className={inputClass} name="providerEmail" value={form.providerEmail} onChange={set} type="email" placeholder="jan@studio.cz" /></Field>
                  <Field label="Telefon"><input type="tel" className={inputClass} name="providerPhone" value={form.providerPhone} onChange={set} placeholder="+420 600 000 000" /></Field>
                  <Field label="Plátce DPH">
                    <select className={inputClass} name="vatPayer" value={form.vatPayer} onChange={set}>
                      <option value="no">Neplátce DPH</option>
                      <option value="yes">Plátce DPH</option>
                    </select>
                  </Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle
                  title="Objednatel"
                  subtitle="Je-li objednatel spotřebitel a smlouva se uzavírá na dálku nebo mimo provozovnu, musí před podpisem dostat informace podle § 1820 OZ včetně poučení o právu odstoupit (zpravidla do 14 dnů, § 1829 OZ). Smlouva toto poučení neobsahuje."
                />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Jméno / název *"><input className={inputClass} name="clientName" value={form.clientName} onChange={set} placeholder="XYZ s.r.o." required /></Field>
                  <Field label="IČO / datum nar. *"><input className={inputClass} name="clientId" value={form.clientId} onChange={set} placeholder="87654321" /></Field>
                  <Field label="Adresa / sídlo *"><input className={inputClass} name="clientAddress" value={form.clientAddress} onChange={set} placeholder="Náměstí 5, Brno" /></Field>
                  <Field label="E-mail"><input className={inputClass} name="clientEmail" value={form.clientEmail} onChange={set} type="email" placeholder="info@firma.cz" /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Předmět a rozsah služeb" subtitle="Čím přesnější, tím menší riziko sporů o rozsah plnění." />
                <div className="space-y-4">
                  <Field label="Název / popis služeb *">
                    <textarea className="site-textarea" name="serviceDescription" value={form.serviceDescription} onChange={set} placeholder="Správa sociálních sítí, tvorba obsahu, SEO optimalizace…" required />
                  </Field>
                  <Field label="Podrobná specifikace">
                    <textarea className="site-textarea" name="serviceDetails" value={form.serviceDetails} onChange={set} placeholder="2× týdně příspěvky na Instagram a Facebook, měsíční report, 4 blogové články/měsíc…" />
                  </Field>
                  <Field label="Výstupy / dodávky (co konkrétně objednatel dostane)">
                    <input className={inputClass} name="deliverables" value={form.deliverables} onChange={set} placeholder="Reporty, zdrojové soubory, přístup k analytics…" />
                  </Field>
                  <Field label="Zahájení služeb"><input className={inputClass} name="startDate" value={form.startDate} onChange={set} type="date" /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Trvání smlouvy" />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Typ smlouvy">
                    <select className={inputClass} name="durationType" value={form.durationType} onChange={set}>
                      <option value="indefinite">Na dobu neurčitou</option>
                      <option value="fixed">Na dobu určitou</option>
                    </select>
                  </Field>
                  {form.durationType === 'fixed'
                    ? <Field label="Konec smlouvy"><input className={inputClass} name="endDate" value={form.endDate} onChange={set} type="date" /></Field>
                    : <Field label="Výpovědní doba (měsíce)"><input className={inputClass} name="noticePeriod" value={form.noticePeriod} onChange={set} type="number" /></Field>
                  }
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Cena a fakturace" />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Model ceny">
                    <select className={inputClass} name="pricingType" value={form.pricingType} onChange={set}>
                      <option value="monthly_flat">Měsíční paušál</option>
                      <option value="hourly">Hodinová sazba</option>
                      <option value="lump_sum">Pevná cena za projekt</option>
                    </select>
                  </Field>
                  {form.pricingType === 'hourly' && <Field label="Sazba (Kč/hod.)"><input className={inputClass} name="hourlyRate" value={form.hourlyRate} onChange={set} type="number" placeholder="1500" /></Field>}
                  {form.pricingType === 'monthly_flat' && <Field label="Měsíční paušál (Kč)"><input className={inputClass} name="monthlyFee" value={form.monthlyFee} onChange={set} type="number" placeholder="20000" /></Field>}
                  {form.pricingType === 'lump_sum' && <Field label="Celková cena (Kč)"><input className={inputClass} name="totalPrice" value={form.totalPrice} onChange={set} type="number" placeholder="80000" /></Field>}
                  {form.pricingType === 'monthly_flat' && <Field label="Splatnost (den v měsíci)"><input className={inputClass} name="payDay" value={form.payDay} onChange={set} type="number" /></Field>}
                  <Field label="Fakturační období"><input className={inputClass} name="invoicePeriod" value={form.invoicePeriod} onChange={set} placeholder="měsíčně" /></Field>
                  {form.pricingType !== 'monthly_flat' && <Field label="Splatnost faktur (dní)"><input className={inputClass} name="invoiceDueDays" value={form.invoiceDueDays} onChange={set} type="number" /></Field>}
                  <Field label="Úrok z prodlení (% denně)"><input className={inputClass} name="lateInterest" value={form.lateInterest} onChange={set} placeholder="0,05" /></Field>
                  <Field label="Pokuta za pozdní plnění (% denně)"><input className={inputClass} name="penaltyRate" value={form.penaltyRate} onChange={set} placeholder="0,05" /></Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Duševní vlastnictví" />
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="Práva k výstupům">
                    <select className={inputClass} name="ipOwnership" value={form.ipOwnership} onChange={set}>
                      <option value="client">Výhradní licence objednateli</option>
                      <option value="provider">Nevýhradní licence objednateli</option>
                    </select>
                  </Field>
                </div>
              </section>

              {form.tier === 'complete' && (
                <section className={cardClass}>
                  <SectionTitle title="SLA a mlčenlivost (Rozšířený dokument)" subtitle="Volitelné parametry úrovně služby a pokuta za porušení mlčenlivosti." />
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label="Dostupnost služby (%)"><input className={inputClass} name="uptime" type="number" min="0" max="100" value={form.uptime} onChange={set} placeholder="99" /></Field>
                    <Field label="Reakční doba na incident (hodiny)"><input className={inputClass} name="responseTime" type="number" value={form.responseTime} onChange={set} placeholder="4" /></Field>
                    <Field label="Akceptační lhůta (prac. dnů)"><input className={inputClass} name="acceptanceDays" type="number" value={form.acceptanceDays} onChange={set} placeholder="10" /></Field>
                    <Field label="Sleva při porušení SLA (% z měs. ceny)"><input className={inputClass} name="slaDiscount" type="number" value={form.slaDiscount} onChange={set} placeholder="5" /></Field>
                    <Field label="Maximální sleva (% z měs. ceny)"><input className={inputClass} name="maxDiscount" type="number" value={form.maxDiscount} onChange={set} placeholder="15" /></Field>
                    <Field label="Pokuta za porušení mlčenlivosti (Kč)" hint="Za každý případ porušení. Bez pokuty nechte prázdné."><input className={inputClass} name="confidentialityPenalty" type="number" min="1" value={form.confidentialityPenalty} onChange={set} placeholder="50000" /></Field>
                  </div>
                </section>
              )}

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
                  contractType="service"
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
              okText="Smlouva je kompletní."
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title="Smlouva o poskytování služeb" />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="service"
                tier={form.tier}
                documentLabel="Smlouva o službách"
                onUpgrade={() => setForm((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              {!isProcessing && (
                <BuilderMissing
                  title="Před platbou vyplňte:"
                  items={[
                    !form.providerName && 'Jméno poskytovatele',
                    !form.clientName && 'Jméno objednatele',
                    !form.serviceDescription && 'Popis služeb',
                  ]}
                />
              )}
              <BuilderIssuesNotice />
              {issues.length === 0 && (
                <BasicTierNotice contractType="service" tier={form.tier} data={form} />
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
          title="Smlouva o poskytování služeb"
          tier={form.tier}
          onTierChange={(t) => setForm((prev) => ({ ...prev, tier: t }))}
          contractType="service"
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

