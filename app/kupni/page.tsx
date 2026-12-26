'use client';

import React, { useMemo } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import ContractPreview from '@/app/components/ContractPreview';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BasicTierNotice from '@/app/components/BasicTierNotice';
import { BuilderIssuesNotice, BuilderIssuesProvider, useBuilderCheckout, type BuilderIssue } from '@/app/components/BuilderIssues';
import { checkoutErrorMessage, leaveCheckout, requestCheckoutUrl } from '@/lib/checkout-client';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import { buildContractSections } from '@/lib/contracts';
import type { StoredContractData } from '@/lib/contracts';
import PaymentModal from '@/app/components/LazyPaymentModal';
import { isCashOverLimit, isValidMoney } from '@/lib/money';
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
  'sellerName', 'buyerName', 'itemDescription', 'carVIN', 'price',
] as const;

type FormData = {
  sellerName: string; sellerId: string; sellerAddress: string; sellerEmail: string; sellerPhone: string; sellerBankAccount: string;
  buyerName: string; buyerId: string; buyerAddress: string; buyerEmail: string; buyerPhone: string;
  buyerType: 'consumer' | 'business';
  itemType: 'general' | 'electronics' | 'car';
  itemDescription: string; serialNumber: string; carMake: string; carModel: string; carVIN: string; carPlate: string; carYear: string; carMileage: string;
  price: string; currency: string; priceWords: string; paymentMethod: 'cash' | 'transfer' | 'escrow'; paymentDays: string; variableSymbol: string;
  itemCondition: string; knownDefects: string; handoverDate: string; handoverPlace: string; warrantyMonths: string;
  contractDate: string;
  notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

const inputClass = 'site-input';
const cardClass = builderSectionClass;

export default function KupniPage() {
  const [form, setForm] = useBuilderDraft<FormData>({
    sellerName: '', sellerId: '', sellerAddress: '', sellerEmail: '', sellerPhone: '', sellerBankAccount: '',
    buyerName: '', buyerId: '', buyerAddress: '', buyerEmail: '', buyerPhone: '',
    buyerType: 'consumer',
    itemType: 'general', itemDescription: '', serialNumber: '', carMake: '', carModel: '', carVIN: '', carPlate: '', carYear: '', carMileage: '',
    price: '', currency: 'Kč', priceWords: '', paymentMethod: 'transfer', paymentDays: '5', variableSymbol: '',
    itemCondition: '', knownDefects: '', handoverDate: '', handoverPlace: '', warrantyMonths: '',
    contractDate: '', notaryUpsell: false,
    tier: 'basic' as const,
    disputeResolution: 'court' as const,
  });

  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setForm(p => ({ ...p, [name]: val }));
  };

  const cashOverLimit = form.paymentMethod === 'cash' && isCashOverLimit(form.price, form.currency);

  const risk = useMemo(() => {
    let score = 100;
    const warnings: { text: string; level: 'high' | 'medium' | 'low' }[] = [];
    if (!form.sellerId || !form.buyerId) { score -= 20; warnings.push({ text: 'Doplňte identifikační údaje pro úplnost smlouvy.', level: 'high' }); }
    if (!form.price) { score -= 25; warnings.push({ text: 'Doplňte kupní cenu — jde o podstatnou náležitost smlouvy.', level: 'high' }); }
    if (cashOverLimit) { score -= 25; warnings.push({ text: 'Platba v hotovosti nad 270 000 Kč není možná. Zvolte bankovní převod.', level: 'high' }); }
    if (!form.handoverDate) { score -= 10; warnings.push({ text: 'Doporučujeme doplnit datum předání věci.', level: 'medium' }); }
    if (form.itemType === 'car' && !form.carVIN) { score -= 15; warnings.push({ text: 'Doplňte VIN vozidla pro jednoznačnou identifikaci.', level: 'high' }); }
    if (!form.knownDefects) { score -= 8; warnings.push({ text: 'Doporučujeme uvést stav věci nebo konkrétní vady.', level: 'low' }); }
    const label = score >= 85 ? 'Dobré nastavení' : score >= 65 ? 'Průměrná ochrana' : 'Doporučená doplnění';
    return { score: Math.max(0, score), warnings, label };
  }, [form, cashOverLimit]);

  const previewSections = useMemo(() => {
    try {
      if (!form.sellerName && !form.buyerName) return [];
      return buildContractSections({ ...form, contractType: 'general_sale' } as StoredContractData);
    } catch {
      return [];
    }
  }, [form]);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!form.sellerName?.trim()) list.push({ field: 'sellerName', label: 'jméno prodávajícího' });
    if (!form.buyerName?.trim()) list.push({ field: 'buyerName', label: 'jméno kupujícího' });
    if (form.itemType !== 'car' && !form.itemDescription?.trim()) list.push({ field: 'itemDescription', label: 'popis předmětu prodeje' });
    if (form.itemType === 'car' && !form.carVIN?.trim()) list.push({ field: 'carVIN', label: 'VIN vozidla' });
    if (!isValidMoney(form.price)) list.push({ field: 'price', label: 'kupní cena' });
    if (cashOverLimit) list.push({ field: 'paymentMethod', label: 'způsob platby', message: 'Platba v hotovosti nad 270 000 Kč není možná. Zvolte bankovní převod.' });
    return list;
  }, [form, cashOverLimit]);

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
      leaveCheckout(await requestCheckoutUrl({ contractType: 'general_sale', deliveryEmail: authorization.deliveryEmail, consent: authorization.consent, analyticsConsentGranted: authorization.analyticsConsentGranted, analyticsAttribution: authorization.analyticsAttribution, tier: form.tier, addOns, notaryUpsell: form.tier !== 'basic', payload: { ...form, contractType: 'general_sale' } }));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error));
      setIsProcessing(false);
    }
  };

  return (
    <BuilderIssuesProvider value={issuesState}>
      <main className="site-page contract-builder pb-24">
        <BuilderHeader docType="Kupní smlouva — § 2079 OZ" />

        {/* ═══════════════════════════════════════════════════
          LANDING SECTION (hero, obsah, FAQ)
          ═══════════════════════════════════════════════════ */}
        <ContractLandingSection
          badge="§ 2079 občanského zákoníku"
          h1Main="Kupní smlouva na"
          h1Accent="movitou věc"
          h1Suffix="online"
          subtitle="Vytvořte kupní smlouvu pro soukromý prodej nábytku, elektroniky, jízdního kola, sportovního vybavení nebo jiné movité věci. Dokument přesně zachycuje prodávajícího, kupujícího, stav věci, kupní cenu a podmínky předání."
          benefits={[
            { text: 'Sestaveno dle § 2079 OZ — kupní smlouva na movitou věc' },
            { text: 'Vhodné pro nábytek, elektroniku, kolo, sportovní vybavení i zboží' },
            { text: 'Kupní cena, stav věci, vady a podmínky předání v jednom dokumentu' },
            { text: 'Profesionální PDF ke stažení ihned po zaplacení' },
          ]}
          contents={[
            'Identifikaci prodávajícího a kupujícího',
            'Přesný popis prodávané věci včetně stavu',
            'Kupní cenu a způsob úhrady',
            'Ujednání o stavu věci a prohlášení o vadách',
            'Datum a místo předání',
            'Záruční podmínky a odpovědnost za vady',
            'Závěrečná ustanovení, GDPR a vyšší moc',
          ]}
          whenSuitable={[
            'Soukromý prodej nábytku, elektroniky nebo domácích spotřebičů',
            'Prodej jízdního kola, sportovního vybavení nebo hobby vybavení',
            'Prodej použitého zboží mezi fyzickými osobami',
            'Případy, kde je třeba písemně doložit kupní cenu a stav věci',
          ]}
          whenOther={[
            { label: 'Kupní smlouva na auto', href: '/auto', text: 'Pro prodej osobního automobilu, motocyklu nebo jiného motorového vozidla — specializovaný dokument s VIN, STK a emisemi.' },
          ]}
          faq={[
            { q: 'Pro jaké situace je tato kupní smlouva vhodná?', a: 'Je určena pro soukromý prodej movité věci — například nábytku, elektroniky, kola, sportovního vybavení nebo jiných použitých věcí mezi fyzickými osobami.' },
            { q: 'Je tato varianta vhodná i pro prodej auta?', a: 'Ne — pro prodej motorového vozidla doporučujeme specializovanou kupní smlouvu na auto, která pokrývá VIN, STK, emise a historii vozidla.' },
            { q: 'Musím smlouvu uzavřít písemně?', a: 'Zákon písemnou formu kupní smlouvy u movité věci výslovně nevyžaduje, ale silně ji doporučujeme. Písemná smlouva je rozhodujícím důkazem v případě sporu o stav věci, cenu nebo podmínky předání.' },
            { q: 'Dostanu dokument ihned po zaplacení?', a: 'Ano, PDF je k dispozici ke stažení okamžitě po dokončení platby.' },
            { q: 'Co mám uvést do popisu předmětu?', a: 'Čím přesnější popis, tím silnější smlouva. Uveďte název, výrobce, model, rok výroby, barvu, rozměry nebo jiné identifikační znaky. Zároveň uveďte stav věci a všechny známé vady.' },
          ]}
          ctaLabel="Vytvořit kupní smlouvu na movitou věc"
          formId="formular"
          guideHref="/kupni-smlouva"
          guideLabel="Průvodce kupní smlouvou — co musí obsahovat, záruky a nejčastější chyby"
        />

        {/* ═══════════════════════════════════════════════════
          FORMULÁŘ + SIDEBAR
          ═══════════════════════════════════════════════════ */}
        <div className={builderLayoutClass}>
          <div id="formular" className="min-w-0">
            <BuilderFormHeading title="Vyplňte údaje smlouvy" hint="Všechna povinná pole jsou označena *" />
            {/* Prodávající */}
            <section className={cardClass}>
              <SectionTitle title="Prodávající" subtitle="Přesná identifikace zajišťuje vymahatelnost smlouvy." />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Jméno / název firmy *"><input className={inputClass} name="sellerName" value={form.sellerName} onChange={set} placeholder="Jan Novák" required /></Field>
                <Field label="Datum nar. / IČO *"><input className={inputClass} name="sellerId" value={form.sellerId} onChange={set} placeholder="01.01.1980 nebo 12345678" /></Field>
                <Field label="Adresa / sídlo *"><input className={inputClass} name="sellerAddress" value={form.sellerAddress} onChange={set} placeholder="Ulice 1, Praha 1" /></Field>
                <Field label="E-mail"><input className={inputClass} name="sellerEmail" value={form.sellerEmail} onChange={set} type="email" placeholder="jan@email.cz" /></Field>
                <Field label="Telefon"><input type="tel" className={inputClass} name="sellerPhone" value={form.sellerPhone} onChange={set} placeholder="+420 600 000 000" /></Field>
                <Field label="Číslo účtu (pro převod)"><input className={inputClass} name="sellerBankAccount" value={form.sellerBankAccount} onChange={set} placeholder="123456789/0800" /></Field>
              </div>
            </section>

            {/* Kupující */}
            <section className={cardClass}>
              <SectionTitle title="Kupující" />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Jméno / název firmy *"><input className={inputClass} name="buyerName" value={form.buyerName} onChange={set} placeholder="Marie Svobodová" required /></Field>
                <Field label="Datum nar. / IČO *"><input className={inputClass} name="buyerId" value={form.buyerId} onChange={set} placeholder="01.01.1985 nebo 87654321" /></Field>
                <Field label="Adresa / sídlo *"><input className={inputClass} name="buyerAddress" value={form.buyerAddress} onChange={set} placeholder="Ulice 5, Brno" /></Field>
                <Field label="E-mail"><input className={inputClass} name="buyerEmail" value={form.buyerEmail} onChange={set} type="email" placeholder="marie@email.cz" /></Field>
                <Field label="Telefon"><input type="tel" className={inputClass} name="buyerPhone" value={form.buyerPhone} onChange={set} placeholder="+420 700 000 000" /></Field>
                <Field label="Typ kupujícího">
                  <select className={inputClass} name="buyerType" value={form.buyerType} onChange={set}>
                    <option value="consumer">Spotřebitel / nepodnikatel</option>
                    <option value="business">Podnikatel / firma</option>
                  </select>
                </Field>
              </div>
            </section>

            {/* Předmět */}
            <section className={cardClass}>
              <SectionTitle title="Předmět prodeje" subtitle="Co prodáváte? Čím přesnější popis, tím silnější smlouva." />
              <div className="space-y-4">
                <Field label="Typ předmětu">
                  <select className={inputClass} name="itemType" value={form.itemType} onChange={set}>
                    <option value="general">Obecná movitá věc (nábytek, kolo, zboží…)</option>
                    <option value="electronics">Elektronika / stroje</option>
                    <option value="car">Motorové vozidlo</option>
                  </select>
                </Field>
                {form.itemType !== 'car' && (
                  <>
                    <Field label="Popis předmětu *"><textarea className="site-textarea" name="itemDescription" value={form.itemDescription} onChange={set} placeholder="Např. Dřevěná zahradní lavička, hnědá, rozměry 180×60 cm, rok výroby 2022" required /></Field>
                    {form.itemType === 'electronics' && <Field label="Výrobní / sériové číslo"><input className={inputClass} name="serialNumber" value={form.serialNumber} onChange={set} placeholder="SN1234567890" /></Field>}
                  </>
                )}
                {form.itemType === 'car' && (
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label="Značka *"><input className={inputClass} name="carMake" value={form.carMake} onChange={set} placeholder="Škoda" /></Field>
                    <Field label="Model *"><input className={inputClass} name="carModel" value={form.carModel} onChange={set} placeholder="Octavia" /></Field>
                    <Field label="VIN *"><input className={inputClass} name="carVIN" value={form.carVIN} onChange={set} placeholder="TMBZZZ1Z0M1234567" /></Field>
                    <Field label="SPZ"><input className={inputClass} name="carPlate" value={form.carPlate} onChange={set} placeholder="1AB 2345" /></Field>
                    <Field label="Rok výroby"><input className={inputClass} name="carYear" value={form.carYear} onChange={set} placeholder="2019" /></Field>
                    <Field label="Stav tachometru (km)"><input className={inputClass} name="carMileage" value={form.carMileage} onChange={set} placeholder="85 000" /></Field>
                  </div>
                )}
                <Field label="Stav předmětu">
                  <select className={inputClass} name="itemCondition" value={form.itemCondition} onChange={set}>
                    <option value="">— vyberte —</option>
                    <option value="Nový, nepoužitý">Nový, nepoužitý</option>
                    <option value="Výborný stav">Výborný stav (jako nový)</option>
                    <option value="Dobrý stav">Dobrý stav (drobné opotřebení)</option>
                    <option value="Použitý — funkční stav">Použitý — funkční stav</option>
                    <option value="Vyžaduje opravu">Vyžaduje opravu</option>
                  </select>
                </Field>
                <Field label="Známé vady" hint="Pokud žádné nejsou, napište „bez vad“.">
                  <textarea className="site-textarea" name="knownDefects" value={form.knownDefects} onChange={set} placeholder="Např. Škrábance na levém boku, jinak bez vad" />
                </Field>
              </div>
            </section>

            {/* Cena */}
            <section className={cardClass}>
              <SectionTitle title="Kupní cena a platba" />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Kupní cena *"><input className={inputClass} name="price" value={form.price} onChange={set} type="number" placeholder="15000" required /></Field>
                <Field label="Měna"><select className={inputClass} name="currency" value={form.currency} onChange={set}><option>Kč</option><option>EUR</option></select></Field>
                <Field label="Cena slovy"><input className={inputClass} name="priceWords" value={form.priceWords} onChange={set} placeholder="patnáct tisíc korun českých" /></Field>
                <Field label="Způsob úhrady">
                  <select className={inputClass} name="paymentMethod" value={form.paymentMethod} onChange={set}>
                    <option value="transfer">Bankovní převod</option>
                    <option value="cash">Hotovost při předání</option>
                    <option value="escrow">Notářská/advokátní úschova</option>
                  </select>
                </Field>
                {cashOverLimit && (
                  <p role="alert" className="text-sm leading-6 text-red-400">Platba v hotovosti nad 270 000 Kč není možná. Zvolte bankovní převod.</p>
                )}
                {form.paymentMethod === 'transfer' && <Field label="Splatnost (pracovní dny)"><input className={inputClass} name="paymentDays" value={form.paymentDays} onChange={set} placeholder="5" /></Field>}
                {form.paymentMethod === 'transfer' && <Field label="Variabilní symbol"><input className={inputClass} name="variableSymbol" value={form.variableSymbol} onChange={set} placeholder="20260001" /></Field>}
              </div>
            </section>

            {/* Předání a záruka */}
            <section className={cardClass}>
              <SectionTitle title="Předání a záruka" />
              <div className="grid sm:grid-cols-2 gap-5">
                <Field label="Datum předání"><input className={inputClass} name="handoverDate" value={form.handoverDate} onChange={set} type="date" /></Field>
                <Field label="Místo předání"><input className={inputClass} name="handoverPlace" value={form.handoverPlace} onChange={set} placeholder="Praha, adresa prodávajícího" /></Field>
                <Field label="Záruka (měsíce)" hint="Prázdné nebo 0 = jen zákonná práva z vad"><input className={inputClass} name="warrantyMonths" value={form.warrantyMonths} onChange={set} type="number" placeholder="0" /></Field>
                <Field label="Datum smlouvy"><input className={inputClass} name="contractDate" value={form.contractDate} onChange={set} type="date" /></Field>
              </div>
            </section>

            {/* Komplexní balíček */}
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
                contractType="general_sale"
                tier={form.tier}
                onTierChange={(tier) =>
                  setForm((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                }
              />
            </section>
          </div>

          <aside className={builderAsideClass}>
            <BuilderReview
              title="Analýza smlouvy"
              verdict={risk.label}
              score={risk.score}
              warnings={risk.warnings}
              okText="Smlouva je kompletní a silná."
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title="Kupní smlouva" />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="general_sale"
                tier={form.tier}
                documentLabel="Kupní smlouva"
                onUpgrade={() => setForm((prev) => ({ ...prev, tier: 'complete', notaryUpsell: true }))}
              />
              {!isProcessing && (
                <BuilderMissing
                  title="Před platbou vyplňte:"
                  items={[
                    !form.sellerName && 'Jméno prodávajícího',
                    !form.buyerName && 'Jméno kupujícího',
                    !form.price && 'Kupní cena',
                  ]}
                />
              )}
              <BuilderIssuesNotice />
              {issues.length === 0 && (
                <BasicTierNotice contractType="general_sale" tier={form.tier} data={form} />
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
          title="Kupní smlouva"
          tier={form.tier}
          onTierChange={(t) => setForm((prev) => ({ ...prev, tier: t }))}
          contractType="general_sale"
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

