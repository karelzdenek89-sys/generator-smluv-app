'use client';

import { useMemo } from 'react';
import Link from 'next/link';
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
import { isCashOverLimit, isValidMoney } from '@/lib/money';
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

/** Bez těchto údajů objednávka neprojde; právě ony nesou hvězdičku. */
const REQUIRED_FIELDS = [
  'donorName', 'doneeName', 'amount', 'carVIN', 'thingDescription', 'reservationDescription',
] as const;

type GiftType = 'money' | 'car' | 'property' | 'thing';
type TransferMethod = 'cash' | 'transfer';

type FormDataType = {
  giftType: GiftType;
  donorName: string;
  donorId: string;
  donorAddress: string;
  donorEmail: string;
  doneeName: string;
  doneeId: string;
  doneeAddress: string;
  doneeEmail: string;
  amount: string;
  amountWords: string;
  currency: string;
  transferMethod: TransferMethod;
  bankAccount: string;
  carMake: string;
  carModel: string;
  carVIN: string;
  carPlate: string;
  carYear: string;
  carMileage: string;
  thingDescription: string;
  giftDate: string;
  withReservation: boolean;
  reservationDescription: string;
  conditionDeadline: string;
  notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

export default function GiftContractPage() {
  const [formData, setFormData] = useBuilderDraft<FormDataType>({
    giftType: 'money',
    donorName: '',
    donorId: '',
    donorAddress: '',
    donorEmail: '',
    doneeName: '',
    doneeId: '',
    doneeAddress: '',
    doneeEmail: '',
    amount: '',
    amountWords: '',
    currency: 'Kč',
    transferMethod: 'cash' as const,
    bankAccount: '',
    carMake: '',
    carModel: '',
    carVIN: '',
    carPlate: '',
    carYear: '',
    carMileage: '',
    thingDescription: '',
    giftDate: new Date().toISOString().split('T')[0],
    withReservation: false,
    reservationDescription: '',
    conditionDeadline: '',
    notaryUpsell: false,
    tier: 'basic' as const,
    disputeResolution: 'court' as const,
  });

  // Rozpracovaný formulář ze starší verze mohl mít předevolenou nemovitost.
  const isPropertyGift = formData.giftType === 'property';
  const updateField = (field: keyof FormDataType, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const inputClass = 'site-input';
  const textareaClass = 'site-textarea';
  const cardClass = builderSectionClass;

  const cashOverLimit = formData.giftType === 'money' && formData.transferMethod === 'cash' && isCashOverLimit(formData.amount, formData.currency);

  const riskAnalysis = useMemo(() => {
    let score = 100;
    const warnings: string[] = [];

    if (!formData.donorName.trim() || !formData.doneeName.trim()) {
      score -= 25;
      warnings.push('Doporučujeme doplnit jména dárce a obdarovaného.');
    }
    if (!formData.donorId.trim() || !formData.doneeId.trim()) {
      score -= 15;
      warnings.push('Doporučujeme vyplnit rodné číslo / datum narození.');
    }
    if (!formData.giftDate) {
      score -= 10;
      warnings.push('Doporučujeme doplnit datum darování.');
    }

    if (formData.giftType === 'money' && !formData.amount) {
      score -= 30;
      warnings.push('Doporučujeme doplnit darovanou částku.');
    }
    if (formData.giftType === 'car' && (!formData.carVIN || !formData.carMake)) {
      score -= 25;
      warnings.push('Doporučujeme doplnit základní údaje o vozidle (VIN, značka).');
    }
    if (formData.giftType === 'thing' && !formData.thingDescription.trim()) {
      score -= 20;
      warnings.push('Doporučujeme doplnit popis darované věci.');
    }

    if (cashOverLimit) {
      score -= 25;
      warnings.push('Platba v hotovosti nad 270 000 Kč není možná. Zvolte bankovní převod.');
    }

    if (score < 0) score = 0;
    return { score, warnings };
  }, [formData, cashOverLimit]);

  const previewSections = useMemo(() => {
    try {
      if (formData.giftType === 'property' || !formData.donorName) return [];
      return buildContractSections({ ...formData, contractType: 'gift' } as StoredContractData);
    } catch {
      return [];
    }
  }, [formData]);

  const issues = useMemo(() => {
    const list: BuilderIssue[] = [];
    if (!formData.donorName.trim()) list.push({ field: 'donorName', label: 'jméno dárce' });
    if (!formData.doneeName.trim()) list.push({ field: 'doneeName', label: 'jméno obdarovaného' });
    if (formData.giftType === 'money' && !isValidMoney(formData.amount)) list.push({ field: 'amount', label: 'darovaná částka' });
    if (formData.giftType === 'car' && !formData.carVIN.trim()) list.push({ field: 'carVIN', label: 'VIN vozidla' });
    if (formData.giftType === 'thing' && !formData.thingDescription.trim()) list.push({ field: 'thingDescription', label: 'popis darované věci' });
    if (cashOverLimit) list.push({ field: 'transferMethod', label: 'způsob předání peněz', message: 'Platba v hotovosti nad 270 000 Kč není možná. Zvolte bankovní převod.' });
    if (formData.withReservation && !formData.reservationDescription.trim()) list.push({ field: 'reservationDescription', label: 'popis podmínky daru' });
    return list;
  }, [formData, cashOverLimit]);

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
    if (isPropertyGift) return;
    if (issues.length > 0) {
      setShowPreviewModal(false);
      checkForm();
      return;
    }
    setPaymentError(null);
    try {
      setIsProcessing(true);

      const payload = {
        ...formData,
        contractType: 'gift' as const,
      };

      leaveCheckout(await requestCheckoutUrl({
        contractType: 'gift',
        deliveryEmail: authorization.deliveryEmail,
        consent: authorization.consent,
        analyticsConsentGranted: authorization.analyticsConsentGranted,
        analyticsAttribution: authorization.analyticsAttribution,
        tier: formData.tier,
        addOns,
        notaryUpsell: formData.tier !== 'basic',
        payload,
      }));
    } catch (error) {
      setPaymentError(checkoutErrorMessage(error));
      setIsProcessing(false);
    }
  };

  return (
    <BuilderIssuesProvider value={issuesState}>
      <main className="site-page contract-builder pb-24">
        <BuilderHeader docType="Darovací smlouva — § 2055 OZ" />

        <ContractLandingSection
          badge="§ 2055 a násl. občanského zákoníku"
          h1Main="Darovací smlouva"
          h1Accent="online"
          subtitle="Vytvořte darovací smlouvu pro darování peněz, vozidla nebo jiné movité věci. Dokument jasně vymezuje předmět daru, darování bez odměny a podmínky převodu."
          benefits={[
            { text: 'Pokrývá darování peněz, vozidla i jiné movité věci' },
            { text: 'Sestaveno dle § 2055 OZ — bezplatný převod vlastnického práva' },
            { text: 'PDF ke stažení ihned po ověřené platbě' },
            { text: 'Volitelná podmínka daru' },
          ]}
          contents={[
            'Identifikaci dárce a obdarovaného',
            'Přesný popis předmětu daru (peníze, věc, vozidlo)',
            'Potvrzení bezplatnosti převodu vlastnického práva',
            'Datum darování a podmínky předání',
            'Volitelnou podmínku daru a právo dar odvolat (§ 2068 a násl. OZ)',
            'Závěrečná ustanovení, GDPR a vyšší moc',
          ]}
          whenSuitable={[
            'Darování peněz (finanční dar v rodině nebo blízkým)',
            'Darování vozidla (auto, motocykl)',
            'Darování movité věci (nábytek, elektronika, starožitnosti)',
            'Situace, kde je třeba písemně doložit bezplatný převod movitého majetku',
          ]}
          whenOther={[
            { label: 'Kupní smlouva na movitou věc', href: '/kupni', text: 'Pokud za věc obdržíte úplatu — darování je vždy bezplatné.' },
            { label: 'Kupní smlouva na vozidlo', href: '/auto', text: 'Pokud vozidlo prodáváte za kupní cenu, nikoli darujete.' },
          ]}
          faq={[
            { q: 'Lze vytvořit smlouvu pro darování nemovitosti?', a: 'Generátor je určený pro peníze, vozidla a jiné movité věci. Smlouvu pro darování nemovitosti a zápis do katastru doporučujeme připravit s advokátem.' },
            { q: 'Musí být darovací smlouva písemná?', a: 'U movitých věcí předaných ihned písemná forma nutná není. Doporučujeme ji vždy — zejména u vyšší hodnoty daru (peníze, vozidlo), kde je dobré mít doložitelný právní základ.' },
            { q: 'Platí se daň z darování?', a: 'Dary od příbuzných v přímé linii, sourozenců, strýců, tet, synovců, neteří, manžela a dalších osob uvedených v § 10 odst. 3 písm. c) zákona o daních z příjmů jsou osvobozeny. U ostatních je osvobozen příležitostný dar, pokud dary od téhož dárce nepřesáhnou 50 000 Kč ročně. Osvobozený dar nad 5 000 000 Kč je třeba oznámit finančnímu úřadu (§ 38v téhož zákona).' },
            { q: 'Lze dar odvolat?', a: 'Ano, ze dvou důvodů: pro nouzi dárce (§ 2068 a násl. OZ) a pro nevděk, ublížil-li obdarovaný dárci úmyslně nebo z hrubé nedbalosti a zjevně tím porušil dobré mravy (§ 2072 a násl. OZ). Těchto práv se dárce nemůže předem vzdát (§ 2076 OZ).' },
            { q: 'Dostanu dokument ihned po zaplacení?', a: 'Ano, PDF je k dispozici ke stažení okamžitě po dokončení platby.' },
          ]}
          ctaLabel="Vytvořit darovací smlouvu"
          formId="formular"
          guideHref="/darovaci-smlouva"
          guideLabel="Průvodce darovací smlouvou — peníze, auto a odvolání daru"
        />

        <div className={builderLayoutClass}>
          <div id="formular" className="min-w-0">
            <BuilderFormHeading title="Vyplňte údaje dokumentu" hint="Všechna povinná pole jsou označena *" />
            <section className={cardClass}>
              <SectionTitle title="Co darujete?" />
              <ChoiceButtons
                label="Co darujete?"
                hideLabel
                fieldName="giftType"
                value={formData.giftType}
                onChange={(type) => updateField('giftType', type)}
                options={[
                  { value: 'money', label: 'Peníze' },
                  { value: 'car', label: 'Auto' },
                  { value: 'thing', label: 'Movitá věc' },
                ]}
              />
              <p className="mt-4 max-w-[65ch] text-sm leading-6 text-sand-dim">
                Darování domu, bytu nebo pozemku vyžaduje samostatnou smlouvu pro zápis do katastru.
                Přečtěte si <Link href="/darovaci-smlouva" className="link-gold-elegant">průvodce darováním</Link>.
              </p>
              {isPropertyGift && (
                <p role="status" className="mt-3 max-w-[65ch] text-sm leading-6 text-cream">
                  Rozpracovanou smlouvu pro nemovitost už v generátoru nelze objednat. Pokud darujete něco jiného, zvolte druh daru výše.
                </p>
              )}
            </section><div className="grid md:grid-cols-2 gap-8">
              <section className={cardClass}>
                <SectionTitle title="Dárce" />
                <div className="space-y-4">
                  <Field label="Celé jméno">
                    <input
                      name="donorName"
                      type="text"
                      aria-label="Celé jméno"
                      className={inputClass}
                      value={formData.donorName}
                      onChange={(e) => updateField('donorName', e.target.value)}
                    />
                  </Field>
                  <Field label="Rodné číslo / Datum narození">
                    <input
                      type="text"
                      aria-label="Rodné číslo / Datum narození"
                      className={inputClass}
                      value={formData.donorId}
                      onChange={(e) => updateField('donorId', e.target.value)}
                    />
                  </Field>
                  <Field label="Trvalé bydliště">
                    <input
                      type="text"
                      aria-label="Trvalé bydliště"
                      className={inputClass}
                      value={formData.donorAddress}
                      onChange={(e) => updateField('donorAddress', e.target.value)}
                    />
                  </Field>
                  <Field label="E-mail (nepovinné)">
                    <input
                      type="email"
                      aria-label="E-mail dárce"
                      className={inputClass}
                      value={formData.donorEmail}
                      onChange={(e) => updateField('donorEmail', e.target.value)}
                    />
                  </Field>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Obdarovaný" />
                <div className="space-y-4">
                  <Field label="Celé jméno">
                    <input
                      name="doneeName"
                      type="text"
                      aria-label="Celé jméno"
                      className={inputClass}
                      value={formData.doneeName}
                      onChange={(e) => updateField('doneeName', e.target.value)}
                    />
                  </Field>
                  <Field label="Rodné číslo / Datum narození">
                    <input
                      type="text"
                      aria-label="Rodné číslo / Datum narození"
                      className={inputClass}
                      value={formData.doneeId}
                      onChange={(e) => updateField('doneeId', e.target.value)}
                    />
                  </Field>
                  <Field label="Trvalé bydliště">
                    <input
                      type="text"
                      aria-label="Trvalé bydliště"
                      className={inputClass}
                      value={formData.doneeAddress}
                      onChange={(e) => updateField('doneeAddress', e.target.value)}
                    />
                  </Field>
                  <Field label="E-mail (nepovinné)">
                    <input
                      type="email"
                      aria-label="E-mail obdarovaného"
                      className={inputClass}
                      value={formData.doneeEmail}
                      onChange={(e) => updateField('doneeEmail', e.target.value)}
                    />
                  </Field>
                </div>
              </section>
            </div><section className={cardClass}>
              <SectionTitle title="Specifikace daru" />

              {formData.giftType === 'money' && (
                <div className="space-y-5">
                  <div className="grid md:grid-cols-2 gap-5">
                    <Field label="Darovaná částka">
                      <input
                        name="amount"
                        type="number"
                        aria-label="Darovaná částka"
                        className={inputClass}
                        value={formData.amount}
                        onChange={(e) => updateField('amount', e.target.value)}
                      />
                    </Field>
                    <Field label="Měna">
                      <input
                        type="text"
                        aria-label="Měna"
                        className={inputClass}
                        value={formData.currency}
                        onChange={(e) => updateField('currency', e.target.value)}
                      />
                    </Field>
                  </div>
                  <Field label="Částka slovy (nepovinné)">
                    <input
                      type="text"
                      placeholder="např. padesát tisíc korun českých"
                      aria-label="Částka slovy"
                      className={inputClass}
                      value={formData.amountWords}
                      onChange={(e) => updateField('amountWords', e.target.value)}
                    />
                  </Field>
                  <ChoiceButtons
                    label="Způsob předání peněz"
                    fieldName="transferMethod"
                    value={formData.transferMethod}
                    onChange={(method) => updateField('transferMethod', method)}
                    options={[
                      { value: 'cash', label: 'V hotovosti při podpisu' },
                      { value: 'transfer', label: 'Bankovním převodem' },
                    ]}
                  />
                  {formData.transferMethod === 'transfer' && (
                    <Field label="Číslo účtu obdarovaného" hint="Nepovinné, lze doplnit při podpisu.">
                      <input
                        type="text"
                        aria-label="Číslo účtu obdarovaného"
                        className={inputClass}
                        value={formData.bankAccount}
                        onChange={(e) => updateField('bankAccount', e.target.value)}
                      />
                    </Field>
                  )}
                </div>
              )}

              {formData.giftType === 'car' && (
                <div className="grid md:grid-cols-2 gap-5">
                  <Field label="Značka">
                    <input
                      type="text"
                      aria-label="Značka"
                      className={inputClass}
                      value={formData.carMake}
                      onChange={(e) => updateField('carMake', e.target.value)}
                    />
                  </Field>
                  <Field label="Model">
                    <input
                      type="text"
                      aria-label="Model"
                      className={inputClass}
                      value={formData.carModel}
                      onChange={(e) => updateField('carModel', e.target.value)}
                    />
                  </Field>
                  <Field label="VIN kód">
                    <input
                      name="carVIN"
                      type="text"
                      aria-label="VIN kód"
                      className={inputClass}
                      value={formData.carVIN}
                      onChange={(e) => updateField('carVIN', e.target.value)}
                    />
                  </Field>
                  <Field label="SPZ">
                    <input
                      type="text"
                      aria-label="SPZ"
                      className={inputClass}
                      value={formData.carPlate}
                      onChange={(e) => updateField('carPlate', e.target.value)}
                    />
                  </Field>
                  <Field label="Rok výroby">
                    <input
                      type="text"
                      aria-label="Rok výroby"
                      className={inputClass}
                      value={formData.carYear}
                      onChange={(e) => updateField('carYear', e.target.value)}
                    />
                  </Field>
                  <Field label="Stav tachometru (km)">
                    <input
                      type="number"
                      aria-label="Stav tachometru"
                      className={inputClass}
                      value={formData.carMileage}
                      onChange={(e) => updateField('carMileage', e.target.value)}
                    />
                  </Field>
                </div>
              )}

              {formData.giftType === 'thing' && (
                <Field label="Podrobný popis darované věci...">
                  <textarea
                    name="thingDescription"
                    aria-label="Podrobný popis darované věci..."
                    className={textareaClass}
                    value={formData.thingDescription}
                    onChange={(e) => updateField('thingDescription', e.target.value)}
                  />
                </Field>
              )}
            </section>

            <section className={`${cardClass} space-y-6`}>
              <Field label="Datum darování">
                <input
                  type="date"
                  aria-label="Datum darování"
                  className={inputClass}
                  value={formData.giftDate}
                  onChange={(e) => updateField('giftDate', e.target.value)}
                />
              </Field>

              <CheckRow
                checked={formData.withReservation}
                onChange={(e) => updateField('withReservation', e.target.checked)}
                label="Daruji s podmínkou (doživotní užívání, renta apod.)"
              />

              {formData.withReservation && (
                <div className="space-y-3">
                  <Field label="Popis podmínky">
                    <textarea
                      name="reservationDescription"
                      aria-label="Popis podmínky"
                      className={textareaClass}
                      value={formData.reservationDescription}
                      onChange={(e) => updateField('reservationDescription', e.target.value)}
                    />
                  </Field>
                  <Field label="Lhůta pro splnění podmínky" hint="Nepovinné; u trvalé podmínky nechte prázdné.">
                    <input
                      type="date"
                      aria-label="Lhůta pro splnění podmínky"
                      className={inputClass}
                      value={formData.conditionDeadline}
                      onChange={(e) => updateField('conditionDeadline', e.target.value)}
                    />
                  </Field>
                </div>
              )}

            </section>

            {/* Řešení sporů */}
            <section className={cardClass}>
              <Field label="Řešení sporů">
                <select aria-label="Řešení sporů" className={inputClass} name="disputeResolution" value={formData.disputeResolution} onChange={(e) => setFormData(p => ({ ...p, disputeResolution: e.target.value as 'court' | 'mediation' }))}>
                  <option value="court">Obecný soud (výchozí)</option>
                  <option value="mediation">Mediace (zákon č. 202/2012 Sb.)</option>
                </select>
              </Field>
            </section>

            {/* Vyberte úroveň zpracování dokumentu */}
            <section className={cardClass}>
              <BuilderTierSelector
                contractType="gift"
                tier={formData.tier}
                onTierChange={(tier) => updateField('tier', tier)}
              />
            </section>
          </div>

          <aside className={builderAsideClass}>
            <BuilderReview
              title="Kontrola údajů"
              verdict={riskAnalysis.score >= 85 ? 'Silná smlouva' : riskAnalysis.score >= 65 ? 'Průměrná ochrana' : 'Doplňte údaje'}
              score={riskAnalysis.score}
              warnings={riskAnalysis.warnings.map((text) => ({ text }))}
              okText="Hlavní údaje jsou vyplněné."
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title="Darovací smlouva" />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="gift"
                tier={formData.tier}
                documentLabel="Darovací smlouva"
                onUpgrade={() => updateField('tier', 'complete')}
              />
              <BuilderIssuesNotice />
              {issues.length === 0 && (
                <BasicTierNotice contractType="gift" tier={formData.tier} data={formData} />
              )}
              <button
                type="button"
                data-builder-generate=""
                disabled={isPropertyGift}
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
      {showPreviewModal && !isPropertyGift && (
        <PaymentModal
          sections={previewSections}
          title="Darovací smlouva"
          tier={formData.tier}
          onTierChange={(t) => setFormData((prev) => ({ ...prev, tier: t }))}
          contractType="gift"
          onPay={handlePayment}
          contractData={formData}
          error={paymentError}
          isProcessing={isProcessing}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </BuilderIssuesProvider>
  );
}

