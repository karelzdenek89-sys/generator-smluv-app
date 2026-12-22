'use client';

import { useEffect, useMemo, useState } from 'react';
import type { CheckoutAuthorization } from '@/lib/checkout-authorization';
import { useBuilderDraft } from '@/lib/use-builder-draft';
import ContractPreview from '@/app/components/ContractPreview';
import ContractLandingSection from '@/app/components/ContractLandingSection';
import BuilderCheckoutSummary from '@/app/components/BuilderCheckoutSummary';
import BuilderTierSelector from '@/app/components/BuilderTierSelector';
import { buildContractSections } from '@/lib/contracts';
import type { StoredContractData } from '@/lib/contracts';
import PaymentModal from '@/app/components/LazyPaymentModal';
import { isValidMoney } from '@/lib/money';
import {
  getThematicPackageConfig,
  isThematicPackageAvailable,
} from '@/lib/packages';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { getPackageUpsellCopy } from '@/lib/i18n/package-upsell';
import BuilderUserRoleField from '@/app/components/partners/BuilderUserRoleField';
import type { PartnerUserRole } from '@/lib/partners/types';
import BuilderHeader from '@/app/components/BuilderHeader';
import {
  BuilderCheckoutPanel,
  BuilderFormHeading,
  BuilderPackageActive,
  BuilderPackageFold,
  BuilderReview,
  CheckRow,
  ChoiceButtons,
  Field,
  SectionTitle,
  builderAsideClass,
  builderLayoutClass,
  builderSectionClass,
} from '@/app/components/BuilderFormParts';
import WorkPrefillDialog from './WorkPrefillDialog';

type PaymentType = 'after_completion' | 'with_deposit' | 'milestones';

type WorkContractData = {
  partnerUserRole: PartnerUserRole;
  clientName: string;
  clientAddress: string;
  clientRegNo: string;
  clientId?: string;
  clientEmail: string;

  contractorName: string;
  contractorAddress: string;
  contractorRegNo: string;
  contractorId?: string;
  contractorEmail: string;

  workTitle: string;
  workDescription: string;
  workLocation: string;
  technicalSpecs: string;
  milestones: string;
  materialBy: 'contractor' | 'client' | 'both';

  priceAmount: string;
  currency: string;
  vatIncluded: boolean;
  vatNonPayer: boolean;
  paymentType: PaymentType;
  depositAmount: string;
  depositDueDays: string;
  finalPaymentDays: string;
  invoiceDueDays: string;
  bankAccount: string;
  variableSymbol: string;

  startDate: string;
  endDate: string;

  warrantyMonths: string;
  delayPenaltyPerDay: string;
  defectPenaltyPercent: string;
  clientPenaltyPerDay: string;
  maxPenaltyPercent: string;

  insuranceRequired: boolean;
  insuranceLimit: string;
  handoverProtocol: boolean;
  withdrawalRight: boolean;
  ipAssignment: 'client' | 'contractor';
  notaryUpsell: boolean;
  tier: 'basic' | 'complete';
  disputeResolution: 'court' | 'mediation';
};

const defaultData: WorkContractData = {
  partnerUserRole: 'unknown',
  clientName: '',
  clientAddress: '',
  clientRegNo: '',
  clientEmail: '',
  contractorName: '',
  contractorAddress: '',
  contractorRegNo: '',
  contractorEmail: '',
  workTitle: '',
  workDescription: '',
  workLocation: '',
  technicalSpecs: '',
  milestones: '',
  materialBy: 'contractor',
  priceAmount: '',
  currency: 'Kč',
  vatIncluded: false,
  vatNonPayer: false,
  paymentType: 'after_completion',
  depositAmount: '',
  depositDueDays: '5',
  finalPaymentDays: '14',
  invoiceDueDays: '14',
  bankAccount: '',
  variableSymbol: '',
  startDate: '',
  endDate: '',
  warrantyMonths: '24',
  delayPenaltyPerDay: '0.05',
  defectPenaltyPercent: '10',
  clientPenaltyPerDay: '0.05',
  maxPenaltyPercent: '20',
  insuranceRequired: true,
  insuranceLimit: '',
  handoverProtocol: true,
  withdrawalRight: false,
  ipAssignment: 'client',
  notaryUpsell: false,
  tier: 'basic' as const,
  disputeResolution: 'court' as const,
};

export default function WorkContractPage() {
  const [formData, setFormData, draftReady] = useBuilderDraft<WorkContractData>(defaultData);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [packageKeyFromUrl, setPackageKeyFromUrl] = useState<string | null>(null);
  const [aresStatus, setAresStatus] = useState<{ client?: string; contractor?: string }>({});
  const [aresLoading, setAresLoading] = useState<{ client?: boolean; contractor?: boolean }>({});
  const updateField = (field: keyof WorkContractData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAresLookup = async (role: 'client' | 'contractor') => {
    const rawIco = (role === 'client' ? formData.clientRegNo : formData.contractorRegNo).replace(/\s+/g, '');
    if (!/^\d{8}$/.test(rawIco)) {
      setAresStatus((prev) => ({ ...prev, [role]: 'Zadejte platné 8místné IČO.' }));
      return;
    }
    setAresLoading((prev) => ({ ...prev, [role]: true }));
    setAresStatus((prev) => ({ ...prev, [role]: undefined }));
    try {
      const res = await fetch(`/api/ares?ico=${encodeURIComponent(rawIco)}`);
      const data = (await res.json()) as { ok?: boolean; name?: string; address?: string; error?: string };
      if (!res.ok || !data.ok) {
        setAresStatus((prev) => ({ ...prev, [role]: data.error || 'Subjekt nebyl v ARES nalezen.' }));
        return;
      }
      setFormData((prev) =>
        role === 'client'
          ? {
              ...prev,
              clientRegNo: rawIco,
              clientName: data.name || prev.clientName,
              clientAddress: data.address || prev.clientAddress,
            }
          : {
              ...prev,
              contractorRegNo: rawIco,
              contractorName: data.name || prev.contractorName,
              contractorAddress: data.address || prev.contractorAddress,
            },
      );
      setAresStatus((prev) => ({ ...prev, [role]: 'Ověřeno v ARES (MFČR)' }));
    } catch {
      setAresStatus((prev) => ({ ...prev, [role]: 'Registr ARES je dočasně nedostupný.' }));
    } finally {
      setAresLoading((prev) => ({ ...prev, [role]: false }));
    }
  };

  useEffect(() => {
    setPackageKeyFromUrl(new URLSearchParams(window.location.search).get('package'));
  }, []);

  // Balíček z URL smí projít jen tehdy, patří-li ke smlouvě o dílo a je-li
  // zapnutý. Server tutéž podmínku vynucuje znovu v /api/checkout — tohle je
  // pouze prezentační vrstva, nikoli autorita nad cenou.
  const packageConfig = useMemo(() => {
    const candidate = getThematicPackageConfig(packageKeyFromUrl);
    if (!candidate || candidate.contractType !== 'work_contract') return null;
    return isThematicPackageAvailable(candidate.key) ? candidate : null;
  }, [packageKeyFromUrl]);
  const isWorkOrderPackage = packageConfig?.key === 'work_order';
  // Zakázka Plus je česky-only produkt; builder nemá cizojazyčnou variantu,
  // takže se nabídka bere z české sady. Modul je jediným zdrojem znění.
  const workOrderUpsell = getPackageUpsellCopy('work_order', 'cs');

  useEffect(() => {
    if (!isWorkOrderPackage) return;
    setFormData((current) =>
      current.tier === 'complete' && current.notaryUpsell
        ? current
        : { ...current, tier: 'complete', notaryUpsell: true },
    );
  }, [isWorkOrderPackage, setFormData]);

  const inputClass = 'site-input';
  const textareaClass = 'site-textarea';
  const cardClass = builderSectionClass;

  const riskAnalysis = useMemo(() => {
    let score = 100;
    const warnings: { text: string; level: 'high' | 'medium' | 'low' }[] = [];

    if (!formData.clientName.trim() || !formData.contractorName.trim()) {
      score -= 20;
      warnings.push({ text: 'Doplňte jména smluvních stran.', level: 'high' });
    }

    if (!formData.contractorRegNo.trim()) {
      score -= 15;
      warnings.push({ text: 'Doplňte IČO zhotovitele – riziko sporu o identitu.', level: 'high' });
    }

    if (!formData.workDescription.trim() || formData.workDescription.trim().length < 30) {
      score -= 25;
      warnings.push({ text: 'Doplňte předmět díla – nedostatečně specifikován.', level: 'high' });
    }

    if (!formData.priceAmount || Number(formData.priceAmount) <= 0) {
      score -= 25;
      warnings.push({ text: 'Zadejte kladnou celkovou cenu díla.', level: 'high' });
    }

    if (!formData.endDate) {
      score -= 15;
      warnings.push({ text: 'Doplňte termín dokončení díla.', level: 'high' });
    }

    if (formData.paymentType === 'with_deposit') {
      if (!formData.depositAmount || Number(formData.depositAmount) <= 0) {
        score -= 10;
        warnings.push({ text: 'Doplňte kladnou výši zálohy.', level: 'medium' });
      } else if (Number(formData.priceAmount) > 0 && Number(formData.depositAmount) > Number(formData.priceAmount)) {
        score -= 25;
        warnings.push({ text: 'Výše zálohy nesmí převyšovat celkovou cenu díla.', level: 'high' });
      }
    }

    if (Number(formData.delayPenaltyPerDay) < 0.01) {
      score -= 8;
      warnings.push({ text: 'Nízká nebo žádná smluvní pokuta za prodlení.', level: 'medium' });
    }

    if (String(formData.warrantyMonths ?? '').trim() !== '' && Number(formData.warrantyMonths) < 0) {
      score -= 25;
      warnings.push({ text: 'Záruční doba nemůže být záporná.', level: 'high' });
    } else if (Number(formData.warrantyMonths) < 24) {
      score -= 5;
      warnings.push({ text: 'Záruka kratší než 24 měsíců – zvažte prodloužení.', level: 'medium' });
    }

    return { score: Math.max(0, score), warnings, label: score >= 85 ? 'Silná smlouva' : score >= 65 ? 'Průměrná ochrana' : 'Doporučená doplnění' };
  }, [formData]);

  const previewSections = useMemo(() => {
    try {
      if (!formData.clientName) return [];
      return buildContractSections({
        ...formData,
        contractType: 'work_contract',
        packageKey: packageConfig?.key ?? null,
      } as StoredContractData);
    } catch {
      return [];
    }
  }, [formData, packageConfig?.key]);

  const handleSubmit = async (addOns: string[], authorization: CheckoutAuthorization) => {
    const missing: string[] = [];
    if (!formData.clientName?.trim()) missing.push('jméno objednatele');
    if (!formData.contractorName?.trim()) missing.push('jméno zhotovitele');
    if (!formData.workTitle?.trim()) missing.push('název díla');
    if (!formData.workDescription?.trim()) missing.push('popis díla');
    if (!isValidMoney(formData.priceAmount)) missing.push('cenu díla');
    if (formData.paymentType === 'with_deposit' && formData.depositAmount.trim() !== '') {
      if (!isValidMoney(formData.depositAmount)) {
        missing.push('kladnou výši zálohy');
      } else if (Number(formData.depositAmount) > Number(formData.priceAmount)) {
        missing.push('zálohu nepřevyšující celkovou cenu díla');
      }
    }
    if (String(formData.warrantyMonths ?? '').trim() !== '' && Number(formData.warrantyMonths) < 0) {
      missing.push('nezápornou záruční dobu');
    }
    if (missing.length > 0) { alert(`Smlouva o dílo vyžaduje: ${missing.join(', ')}.`); return; }
    try {
      setIsProcessing(true);

      const payload = {
        ...formData,
        contractType: 'work_contract' as const,
        packageKey: packageConfig?.key ?? null,
      };

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractType: 'work_contract',
          deliveryEmail: authorization.deliveryEmail,
          consent: authorization.consent,
          analyticsConsentGranted: authorization.analyticsConsentGranted,
          analyticsAttribution: authorization.analyticsAttribution,
          annexLanguage: authorization.annexLanguage,
          tier: packageConfig?.defaultTier ?? formData.tier,
          packageKey: packageConfig?.key ?? null,
          addOns,
          notaryUpsell: packageConfig ? true : formData.tier !== 'basic',
          payload,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result?.url) {
        throw new Error(result?.error || 'Nepodařilo se vytvořit checkout session.');
      }

      window.location.href = result.url;
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Chyba platební brány. Zkuste to prosím znovu.');
      setIsProcessing(false);
    }
  };

  return (
    <>
      <main className="site-page contract-builder pb-24">
        <BuilderHeader docType="Smlouva o dílo — § 2586 OZ" />
        {draftReady && (
          <WorkPrefillDialog
            draft={formData}
            onApply={(fields) => setFormData((current) => ({
              ...current,
              ...fields,
              vatNonPayer: fields.vatIncluded === undefined && current.vatNonPayer,
            }))}
          />
        )}

        <ContractLandingSection
          badge="§ 2586 a násl. občanského zákoníku"
          h1Main="Smlouva o dílo"
          h1Accent="online"
          subtitle="Vytvořte smlouvu o dílo pro zhotovení konkrétního výsledku — stavební práce, řemeslné dílo, webová stránka nebo jiný hmotný či nehmotný výstup. Dokument pokrývá cenu, termín, předání a záruční podmínky."
          benefits={[
            { text: 'Sestaveno dle § 2586–2635 OZ — smlouva o zhotovení díla' },
            { text: 'PDF ke stažení ihned po ověřené platbě' },
            { text: 'Vhodné pro řemeslníky, stavitele, vývojáře i designéry' },
            { text: 'Jasně vymezená cena, termín dokončení a akceptační postup' },
          ]}
          contents={[
            'Identifikaci zhotovitele a objednatele',
            'Přesný popis díla a jeho výstupů',
            'Cenu díla a způsob platby (záloha, etapy, doplatek)',
            'Termín zahájení a dokončení díla',
            'Postup předání a akceptace díla',
            'Záruční podmínky a odpovědnost za vady',
            'Smluvní pokuty za prodlení',
            'Závěrečná ustanovení a vyšší moc',
          ]}
          whenSuitable={[
            'Stavební a rekonstrukční práce (zhotovitel = řemeslník nebo firma)',
            'Vývoj webové stránky, aplikace nebo softwaru jako projekt',
            'Grafický design, ilustrace nebo jiný kreativní výstup s předáním',
            'Jakékoli jednorázové zhotovení díla za úplatu s jasně definovaným výsledkem',
          ]}
          whenOther={[
            { label: 'Smlouva o poskytování služeb', href: '/sluzby', text: 'Pro průběžné nebo opakované plnění bez jednorázového předání díla (měsíční správa, marketing).' },
            { label: 'Smlouva o spolupráci', href: '/spoluprace', text: 'Pro dlouhodobou obchodní spolupráci s podílem na výnosech nebo výsledcích.' },
          ]}
          faq={[
            { q: 'Jaký je rozdíl mezi smlouvou o dílo a smlouvou o službách?', a: 'Smlouva o dílo je zaměřena na konkrétní výsledek — dílo, které se zhotovuje, předává a akceptuje. Smlouva o poskytování služeb pokrývá průběžné plnění bez nutnosti konkrétního výsledku (IT správa, marketing).' },
            { q: 'Musí být cena díla pevná?', a: 'Zákon nevyžaduje pevnou cenu. Lze sjednat hodinovou sazbu, odhad nebo pevnou cenu. U pevné ceny (§ 2620 odst. 1 OZ) nese riziko vyšších nákladů zhotovitel, u hodinové sazby objednatel.' },
            { q: 'Co je akceptační postup?', a: 'Formální předání díla a jeho přijetí objednatelem. Akceptace potvrzuje, že dílo splňuje smluvní podmínky a spouští záruční dobu. Bez formálního předání mohou být záruční a platební podmínky sporné.' },
            { q: 'Dostanu dokument ihned po zaplacení?', a: 'Ano, PDF je k dispozici ke stažení okamžitě po dokončení platby.' },
          ]}
          ctaLabel="Vytvořit smlouvu o dílo"
          formId="formular"
          guideHref="/smlouva-o-dilo-online"
          guideLabel="Průvodce smlouvou o dílo — kdy ji použít, cena díla, sankce a záruky"
          extraFolds={!packageConfig && isFeatureEnabled('zakazkaPlus') && workOrderUpsell ? (
            <BuilderPackageFold
              title="Řešíte celou zakázku?"
              description={workOrderUpsell.body}
              href="/balicek-zakazka"
              linkLabel={workOrderUpsell.cta}
            />
          ) : undefined}
        />

        {packageConfig && (
          <div className="site-frame">
            <BuilderPackageActive
              title={packageConfig.builderTitle}
              description={packageConfig.builderDescription}
              priceHeading="Cena balíčku"
              priceLabel={packageConfig.priceLabel}
              backHref="/smlouva-o-dilo"
              backLabel="Potřebujete jen smlouvu o dílo? Zvolte samostatný dokument."
            />
          </div>
        )}

        <div className={builderLayoutClass}>
          <div className="min-w-0">

            <div id="formular">
              <BuilderFormHeading title="Vyplňte údaje dokumentu" hint="Všechna povinná pole jsou označena *" />

              <div className="grid md:grid-cols-2 gap-8">
                <section className={cardClass}>
                  <SectionTitle
                    title="Objednatel"
                    subtitle="Je-li objednatel spotřebitel a smlouva se uzavírá na dálku nebo mimo provozovnu, musí před podpisem dostat informace podle § 1820 OZ včetně poučení o právu odstoupit (zpravidla do 14 dnů, § 1829 OZ). Smlouva toto poučení neobsahuje."
                  />
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="f-dilo-client-name" className="site-form-label">Jméno / Název firmy objednatele</label>
                      <input
                        id="f-dilo-client-name"
                        name="clientName"
                        type="text"
                        aria-label="Jméno / Název firmy"
                        className={inputClass}
                        value={formData.clientName}
                        onChange={(e) => updateField('clientName', e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="f-dilo-client-ico" className="site-form-label">IČO objednatele</label>
                      <div className="flex gap-2">
                        <input
                          id="f-dilo-client-ico"
                          type="text"
                          aria-label="IČO"
                          className={inputClass}
                          value={formData.clientRegNo}
                          onChange={(e) => updateField('clientRegNo', e.target.value)}
                        />
                        {/^\d{8}$/.test(formData.clientRegNo.replace(/\s+/g, '')) ? (
                          <button
                            type="button"
                            onClick={() => handleAresLookup('client')}
                            disabled={aresLoading.client}
                            className="site-button-secondary shrink-0"
                          >
                            {aresLoading.client ? 'Ověřuji…' : 'Načíst z ARES'}
                          </button>
                        ) : null}
                      </div>
                      {aresStatus.client ? (
                        <p role="status" className="mt-1.5 text-sm leading-6 text-sand">
                          {aresStatus.client}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label htmlFor="f-dilo-client-addr" className="site-form-label">Adresa / Sídlo objednatele</label>
                      <input
                        id="f-dilo-client-addr"
                        type="text"
                        aria-label="Adresa / Sídlo"
                        className={inputClass}
                        value={formData.clientAddress}
                        onChange={(e) => updateField('clientAddress', e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="f-dilo-client-email" className="site-form-label">E-mail objednatele (nepovinné)</label>
                      <input
                        id="f-dilo-client-email"
                        type="email"
                        aria-label="E-mail objednatele"
                        className={inputClass}
                        value={formData.clientEmail}
                        onChange={(e) => updateField('clientEmail', e.target.value)}
                      />
                    </div>
                  </div>
                </section>

                <section className={cardClass}>
                  <SectionTitle title="Zhotovitel" />
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="f-dilo-contractor-name" className="site-form-label">Jméno / Název firmy zhotovitele</label>
                      <input
                        id="f-dilo-contractor-name"
                        name="contractorName"
                        type="text"
                        aria-label="Jméno / Název firmy"
                        className={inputClass}
                        value={formData.contractorName}
                        onChange={(e) => updateField('contractorName', e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="f-dilo-contractor-ico" className="site-form-label">IČO zhotovitele (povinné)</label>
                      <div className="flex gap-2">
                        <input
                          id="f-dilo-contractor-ico"
                          type="text"
                          aria-label="IČO (povinné)"
                          className={inputClass}
                          value={formData.contractorRegNo}
                          onChange={(e) => updateField('contractorRegNo', e.target.value)}
                        />
                        {/^\d{8}$/.test(formData.contractorRegNo.replace(/\s+/g, '')) ? (
                          <button
                            type="button"
                            onClick={() => handleAresLookup('contractor')}
                            disabled={aresLoading.contractor}
                            className="site-button-secondary shrink-0"
                          >
                            {aresLoading.contractor ? 'Ověřuji…' : 'Načíst z ARES'}
                          </button>
                        ) : null}
                      </div>
                      {aresStatus.contractor ? (
                        <p role="status" className="mt-1.5 text-sm leading-6 text-sand">
                          {aresStatus.contractor}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label htmlFor="f-dilo-contractor-addr" className="site-form-label">Adresa / Místo podnikání zhotovitele</label>
                      <input
                        id="f-dilo-contractor-addr"
                        type="text"
                        aria-label="Adresa / Místo podnikání"
                        className={inputClass}
                        value={formData.contractorAddress}
                        onChange={(e) => updateField('contractorAddress', e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="f-dilo-contractor-email" className="site-form-label">E-mail zhotovitele (nepovinné)</label>
                      <input
                        id="f-dilo-contractor-email"
                        type="email"
                        aria-label="E-mail zhotovitele"
                        className={inputClass}
                        value={formData.contractorEmail}
                        onChange={(e) => updateField('contractorEmail', e.target.value)}
                      />
                    </div>
                  </div>
                </section>
              </div>
              <BuilderUserRoleField
                contractType="work_contract"
                locale="cs"
                value={formData.partnerUserRole}
                onChange={(partnerUserRole) => updateField('partnerUserRole', partnerUserRole)}
              />

              <section className={cardClass}>
                <SectionTitle title="Předmět díla" />
                <div className="space-y-5">
                  <Field label="Název díla (např. Rekonstrukce kuchyně)">
                    <input
                      name="workTitle"
                      type="text"
                      aria-label="Název díla (např. Rekonstrukce kuchyně)"
                      className={inputClass}
                      value={formData.workTitle}
                      onChange={(e) => updateField('workTitle', e.target.value)}
                    />
                  </Field>
                  <Field label="Detailní popis prací a rozsahu díla...">
                    <textarea
                      name="workDescription"
                      aria-label="Detailní popis prací a rozsahu díla..."
                      className={textareaClass}
                      value={formData.workDescription}
                      onChange={(e) => updateField('workDescription', e.target.value)}
                    />
                  </Field>
                  <Field label="Místo realizace">
                    <input
                      type="text"
                      aria-label="Místo realizace"
                      className={inputClass}
                      value={formData.workLocation}
                      onChange={(e) => updateField('workLocation', e.target.value)}
                    />
                  </Field>

                  <Field label="Technické specifikace (nepovinné)">
                    <textarea
                      placeholder="např. projektová dokumentace"
                      aria-label="Technické specifikace"
                      className={textareaClass}
                      value={formData.technicalSpecs}
                      onChange={(e) => updateField('technicalSpecs', e.target.value)}
                    />
                  </Field>

                  <Field label="Průběžné milníky (nepovinné)">
                    <textarea
                      placeholder="např. 30 % dokončení střechy, 50 % rozvody"
                      aria-label="Průběžné milníky"
                      className={textareaClass}
                      value={formData.milestones}
                      onChange={(e) => updateField('milestones', e.target.value)}
                    />
                  </Field>

                  <ChoiceButtons
                    label="Kdo dodává materiál?"
                    value={formData.materialBy}
                    onChange={(opt) => updateField('materialBy', opt)}
                    options={[
                      { value: 'contractor', label: 'Zhotovitel' },
                      { value: 'client', label: 'Objednatel' },
                      { value: 'both', label: 'Obě strany' },
                    ]}
                  />
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Cena a platební podmínky" />
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-3">
                    <div>
                      <label htmlFor="f-dilo-price" className="site-form-label">Celková cena</label>
                      <input
                        id="f-dilo-price"
                        name="priceAmount"
                        type="number"
                        min="1"
                        placeholder="0"
                        aria-label="Celková cena díla (Kč)"
                        className={inputClass}
                        value={formData.priceAmount}
                        onChange={(e) => updateField('priceAmount', e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="f-dilo-currency" className="site-form-label">Měna</label>
                      <input
                        id="f-dilo-currency"
                        type="text"
                        aria-label="Měna"
                        className={inputClass}
                        value={formData.currency}
                        onChange={(e) => updateField('currency', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="f-dilo-paytype" className="site-form-label">Způsob platby</label>
                    <select
                      id="f-dilo-paytype"
                      value={formData.paymentType}
                      onChange={(e) => updateField('paymentType', e.target.value as PaymentType)}
                      aria-label="Způsob platby"
                      className={inputClass}
                    >
                      <option value="after_completion">Jednorázově po dokončení</option>
                      <option value="with_deposit">Záloha + doplatek</option>
                      <option value="milestones">Průběžně po etapách</option>
                    </select>
                  </div>

                  {formData.paymentType === 'with_deposit' && (
                    <>
                      <div>
                        <label htmlFor="f-dilo-deposit" className="site-form-label">Výše zálohy</label>
                        <input
                          id="f-dilo-deposit"
                          type="number"
                          min="1"
                          aria-label="Záloha"
                          className={inputClass}
                          value={formData.depositAmount}
                          onChange={(e) => updateField('depositAmount', e.target.value)}
                        />
                      </div>
                      <div>
                        <label htmlFor="f-dilo-deposit-due" className="site-form-label">Splatnost zálohy (prac. dnů)</label>
                        <input
                          id="f-dilo-deposit-due"
                          type="number"
                          min="1"
                          aria-label="Splatnost zálohy"
                          className={inputClass}
                          value={formData.depositDueDays}
                          onChange={(e) => updateField('depositDueDays', e.target.value)}
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label htmlFor="f-dilo-final-due" className="site-form-label">Splatnost doplatku (dnů)</label>
                    <input
                      id="f-dilo-final-due"
                      type="number"
                      min="1"
                      aria-label="Splatnost doplatku"
                      className={inputClass}
                      value={formData.finalPaymentDays}
                      onChange={(e) => updateField('finalPaymentDays', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-dilo-invoice-due" className="site-form-label">Splatnost faktur (dnů)</label>
                    <input
                      id="f-dilo-invoice-due"
                      type="number"
                      min="1"
                      aria-label="Splatnost faktur"
                      className={inputClass}
                      value={formData.invoiceDueDays}
                      onChange={(e) => updateField('invoiceDueDays', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-dilo-bank" className="site-form-label">Bankovní účet zhotovitele</label>
                    <input
                      id="f-dilo-bank"
                      type="text"
                      aria-label="Bankovní účet"
                      placeholder="123456789/0100"
                      className={inputClass}
                      value={formData.bankAccount}
                      onChange={(e) => updateField('bankAccount', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-dilo-vs" className="site-form-label">Variabilní symbol</label>
                    <input
                      id="f-dilo-vs"
                      type="text"
                      aria-label="Variabilní symbol"
                      className={inputClass}
                      value={formData.variableSymbol}
                      onChange={(e) => updateField('variableSymbol', e.target.value)}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <ChoiceButtons
                      label="DPH"
                      value={formData.vatNonPayer ? 'none' : formData.vatIncluded ? 'incl' : 'excl'}
                      onChange={(vat) => setFormData((prev) => ({ ...prev, vatIncluded: vat === 'incl', vatNonPayer: vat === 'none' }))}
                      options={[
                        { value: 'excl', label: 'Cena bez DPH', hint: 'DPH se připočte. Spotřebiteli uveďte cenu včetně DPH.' },
                        { value: 'incl', label: 'Cena včetně DPH' },
                        { value: 'none', label: 'Zhotovitel není plátcem DPH', hint: 'Cena je konečná.' },
                      ]}
                    />
                  </div>

                  <div>
                    <label htmlFor="f-dilo-start" className="site-form-label">Zahájení prací</label>
                    <input
                      id="f-dilo-start"
                      aria-label="Zahájení prací"
                      type="date"
                      className={inputClass}
                      value={formData.startDate}
                      onChange={(e) => updateField('startDate', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-dilo-end" className="site-form-label">Dokončení díla</label>
                    <input
                      id="f-dilo-end"
                      aria-label="Dokončení díla"
                      type="date"
                      className={inputClass}
                      value={formData.endDate}
                      onChange={(e) => updateField('endDate', e.target.value)}
                    />
                  </div>
                </div>
              </section>

              <section className={cardClass}>
                <SectionTitle title="Záruka, sankce a další ujednání" />
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="f-dilo-warranty" className="site-form-label">Záruka (měsíce)</label>
                    <input
                      id="f-dilo-warranty"
                      aria-label="Záruka (měsíce)"
                      type="number"
                      min="0"
                      className={inputClass}
                      value={formData.warrantyMonths}
                      onChange={(e) => updateField('warrantyMonths', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-dilo-delay-pen" className="site-form-label">Pokuta za prodlení zhotovitele (%/den)</label>
                    <input
                      id="f-dilo-delay-pen"
                      aria-label="Pokuta za prodlení zhotovitele"
                      type="number"
                      min="0"
                      step="0.01"
                      className={inputClass}
                      value={formData.delayPenaltyPerDay}
                      onChange={(e) => updateField('delayPenaltyPerDay', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-dilo-client-pen" className="site-form-label">Pokuta za prodlení objednatele (%/den)</label>
                    <input
                      id="f-dilo-client-pen"
                      aria-label="Pokuta za prodlení objednatele"
                      type="number"
                      min="0"
                      step="0.01"
                      className={inputClass}
                      value={formData.clientPenaltyPerDay}
                      onChange={(e) => updateField('clientPenaltyPerDay', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-dilo-defect-pen" className="site-form-label">Pokuta za vady (% z ceny)</label>
                    <input
                      id="f-dilo-defect-pen"
                      aria-label="Pokuta za vady"
                      type="number"
                      min="0"
                      className={inputClass}
                      value={formData.defectPenaltyPercent}
                      onChange={(e) => updateField('defectPenaltyPercent', e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="f-dilo-max-pen" className="site-form-label">Strop pokut celkem (% z ceny)</label>
                    <input
                      id="f-dilo-max-pen"
                      aria-label="Strop pokut"
                      type="number"
                      min="0"
                      className={inputClass}
                      value={formData.maxPenaltyPercent}
                      onChange={(e) => updateField('maxPenaltyPercent', e.target.value)}
                    />
                  </div>
                </div>

                <div className="mt-8 space-y-6">
                  <div className="rows">
                    <CheckRow
                      checked={formData.insuranceRequired}
                      onChange={(e) => updateField('insuranceRequired', e.target.checked)}
                      label="Zhotovitel je povinen mít pojištění odpovědnosti"
                    />
                    {formData.insuranceRequired && (
                      <div className="pb-4 pl-8 pt-4">
                        <Field label="Minimální limit pojištění (Kč)">
                          <input
                            aria-label="Limit pojištění"
                            type="number"
                            placeholder="2 000 000"
                            className={inputClass}
                            value={formData.insuranceLimit}
                            onChange={(e) => updateField('insuranceLimit', e.target.value)}
                          />
                        </Field>
                      </div>
                    )}
                    <CheckRow
                      checked={formData.handoverProtocol}
                      onChange={(e) => updateField('handoverProtocol', e.target.checked)}
                      label="Předání díla proběhne protokolem"
                    />
                    <CheckRow
                      checked={formData.withdrawalRight}
                      onChange={(e) => updateField('withdrawalRight', e.target.checked)}
                      label="Sjednat výslovné právo odstoupení od smlouvy"
                    />
                  </div>

                  <ChoiceButtons
                    label="Práva k výsledku (autorská díla, software, návrhy)"
                    value={formData.ipAssignment}
                    onChange={(opt) => updateField('ipAssignment', opt)}
                    options={[
                      { value: 'client', label: 'Výhradní licence objednateli', hint: 'Smí výsledek upravovat a licenci převést.' },
                      { value: 'contractor', label: 'Nevýhradní licence objednateli', hint: 'Práva si ponechává zhotovitel.' },
                    ]}
                  />
                </div>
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

              {/* Tier selection — u balíčku je rozsah dán, výběr varianty se nezobrazuje */}
              {!packageConfig && (
                <section className={cardClass}>
                  <BuilderTierSelector
                    contractType="work_contract"
                    tier={formData.tier}
                    onTierChange={(tier) =>
                      setFormData((prev) => ({ ...prev, tier, notaryUpsell: tier !== 'basic' }))
                    }
                  />
                </section>
              )}

            </div>
          </div>

          <aside className={builderAsideClass}>
            <BuilderReview
              title="Analýza smlouvy"
              verdict={riskAnalysis.score >= 85 ? 'Dobré nastavení' : riskAnalysis.score >= 65 ? 'Průměrná ochrana' : 'Doporučená doplnění'}
              score={riskAnalysis.score}
              warnings={riskAnalysis.warnings}
              okText="Smlouva o dílo je v pořádku."
            />

            {previewSections.length > 0 && (
              <ContractPreview sections={previewSections} title="Smlouva o dílo" />
            )}
            <BuilderCheckoutPanel>
              <BuilderCheckoutSummary
                contractType="work_contract"
                tier={formData.tier}
                packageKey={packageConfig?.key ?? null}
                documentLabel="Smlouva o dílo"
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
          title="Smlouva o dílo"
          tier={formData.tier}
          onTierChange={(t) => setFormData((prev) => ({ ...prev, tier: t }))}
          contractType="work_contract"
          packageKey={packageConfig?.key ?? null}
          onPay={handleSubmit}
          isProcessing={isProcessing}
          onClose={() => setShowPreviewModal(false)}
        />
      )}
    </>
  );
}

