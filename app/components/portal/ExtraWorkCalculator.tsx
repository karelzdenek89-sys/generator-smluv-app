'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { isFeatureEnabled } from '@/lib/feature-flags';

type PriceRegime = 'fixed' | 'non_binding' | 'estimate';
type VatRegime = 'none' | 'reduced_12' | 'standard_21' | 'reverse_charge';

const VAT_RATES: Record<VatRegime, number> = {
  none: 0,
  reduced_12: 0.12,
  standard_21: 0.21,
  reverse_charge: 0,
};

function formatCzk(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `${safe.toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} Kč`;
}

/** `embedded`: bez karty a nadpisu, když kalkulačku uvádí rozbalovací řádek. */
export default function ExtraWorkCalculator({ embedded = false }: { embedded?: boolean }) {
  const [basePriceRaw, setBasePriceRaw] = useState<string>('250000');
  const [extraPriceRaw, setExtraPriceRaw] = useState<string>('35000');
  const [priceRegime, setPriceRegime] = useState<PriceRegime>('non_binding');
  const [vatRegime, setVatRegime] = useState<VatRegime>('reduced_12');

  const parsedBase = Number(basePriceRaw);
  const parsedExtra = Number(extraPriceRaw);
  const hasNegativeInput = (basePriceRaw !== '' && parsedBase < 0) || (extraPriceRaw !== '' && parsedExtra < 0);

  const basePrice = Number.isFinite(parsedBase) ? Math.max(0, parsedBase) : 0;
  const extraPrice = Number.isFinite(parsedExtra) ? Math.max(0, parsedExtra) : 0;
  const totalNet = basePrice + extraPrice;
  // Bez původní ceny nejde procento spočítat, a tedy ani určit právní režim navýšení.
  const hasBase = basePrice > 0;
  const overrunPercent = hasBase ? (extraPrice / basePrice) * 100 : 0;
  const overrunLabel = hasBase ? `${overrunPercent.toLocaleString('cs-CZ', { maximumFractionDigits: 1 })} %` : '—';

  const vatRate = VAT_RATES[vatRegime];
  const vatAmount = totalNet * vatRate;
  const totalGross = totalNet + vatAmount;
  const extraGross = extraPrice * (1 + vatRate);

  const getRegimeVerdict = () => {
    if (priceRegime === 'fixed') {
      return {
        badge: 'Pevná cena / zaručený rozpočet (§ 2620 OZ)',
        summary:
          'Při pevné ceně nebo rozpočtu se zaručenou úplností nemá zhotovitel nárok na jednostranné navýšení ceny, i kdyby si dílo vyžádalo vyšší náklady. Vícepráce lze účtovat jen po dohodě s objednatelem; sjednejte ji předem a písemně, například změnovým listem. Výjimkou jsou pouze zcela mimořádné nepředvídatelné okolnosti dle § 2620 odst. 2 OZ, o kterých rozhoduje soud.',
      };
    }
    if (!hasBase) {
      return {
        badge: 'Zadejte původní cenu díla',
        summary: 'Bez ní nejde určit, o kolik procent vícepráce rozpočet navyšují a jaká pravidla pro ně platí.',
      };
    }
    if (priceRegime === 'non_binding') {
      if (overrunPercent > 10) {
        return {
          badge: `Překročení o ${overrunPercent.toLocaleString('cs-CZ', { maximumFractionDigits: 1 })} % (> 10 % limit § 2622 odst. 3 OZ)`,
          summary:
            'U rozpočtu s výhradou neúplnosti nebo nezávaznosti musí zhotovitel nutnost překročení i výši zvýšení oznámit bez zbytečného odkladu poté, co se při provádění díla ukáže nevyhnutelnost překročení (§ 2622 odst. 2 OZ), jinak nárok na zvýšení ceny zaniká. Oznámení doporučujeme písemně. Protože navýšení přesahuje 10 % původního rozpočtu, má objednatel podle § 2622 odst. 3 OZ právo od smlouvy bez zbytečného odkladu odstoupit (s povinností uhradit poměrnou část ceny za již provedenou práci).',
        };
      }
      return {
        badge: `Navýšení do 10 % (${overrunPercent.toLocaleString('cs-CZ', { maximumFractionDigits: 1 })} % — § 2621–2622 OZ)`,
        summary:
          'Navýšení nepřesahuje 10 % původního rozpočtu. Pokud byla smlouva uzavřena s výhradou neúplnosti nebo nezávaznosti rozpočtu a zhotovitel nutnost víceprací i výši navýšení oznámí objednateli bez zbytečného odkladu, může se domáhat přiměřeného zvýšení ceny. Pokud objednatel nesouhlasí, určí zvýšení na návrh zhotovitele soud (§ 2622 odst. 1 OZ). Doporučujeme uzavřít písemný změnový list.',
      };
    }
    if (overrunPercent > 15) {
      return {
        badge: `Orientačně podstatné překročení odhadu (${overrunPercent.toLocaleString('cs-CZ', { maximumFractionDigits: 1 })} % — § 2612 OZ)`,
        summary:
          'Zákon pro podstatné překročení odhadu nestanoví procento; hranice 15 % je jen orientační. Byla-li cena určena pouze odhadem, musí zhotovitel podstatné překročení oznámit objednateli s odůvodněním nové ceny bez zbytečného odkladu (§ 2612 odst. 1 OZ), jinak nemá právo na zaplacení rozdílu. Objednatel může od smlouvy odstoupit bez zbytečného odkladu poté, co mu byla zvýšená cena oznámena (§ 2612 odst. 2 OZ).',
      };
    }
    return {
      badge: `Cena určená odhadem (${overrunPercent.toLocaleString('cs-CZ', { maximumFractionDigits: 1 })} % — § 2612 OZ)`,
      summary:
        'Při mírném navýšení ceny určené odhadem doporučujeme změnu rozsahu, novou cenu a případný posun termínu zachytit písemným potvrzením víceprací nebo změnovým listem před zahájením prací navíc.',
    };
  };

  const verdict = getRegimeVerdict();

  // Čtečka ohlásí výsledek až po dopsání, ne po každé číslici.
  const liveResult = `Navýšení rozpočtu ${overrunLabel}. ${hasBase ? `Celkem k úhradě s DPH ${formatCzk(totalGross)}. ` : ''}${verdict.badge}.`;
  const [announced, setAnnounced] = useState('');
  useEffect(() => {
    if (basePriceRaw === '250000' && extraPriceRaw === '35000' && priceRegime === 'non_binding' && vatRegime === 'reduced_12') return;
    const id = window.setTimeout(() => setAnnounced(liveResult), 700);
    return () => window.clearTimeout(id);
  }, [basePriceRaw, extraPriceRaw, liveResult, priceRegime, vatRegime]);

  return (
    <section
      className={embedded ? undefined : 'site-content-card p-5 sm:p-8'}
      aria-label={embedded ? 'Kalkulačka víceprací, překročení rozpočtu a DPH ve stavebnictví' : undefined}
      aria-labelledby={embedded ? undefined : 'extra-work-calc-title'}
      data-testid="extra-work-calculator"
    >
      {embedded ? null : (
        <h2 id="extra-work-calc-title" className="text-xl leading-snug">
          Kalkulačka víceprací, překročení rozpočtu a DPH ve stavebnictví
        </h2>
      )}
      <p className={`max-w-[65ch] text-base leading-relaxed text-sand ${embedded ? '' : 'mt-3'}`}>
        Spočítejte procentuální překročení rozpočtu podle § 2612 a § 2620–2622 občanského zákoníku, ověřte zákonnou
        hranici 10 % pro právo objednatele odstoupit a zkontrolujte správný režim DPH podle zákona č. 235/2004 Sb.
      </p>

      <div className="mt-7 grid items-end gap-x-6 gap-y-5 md:grid-cols-2">
        <div>
          <label htmlFor="calc-base-price" className="site-form-label">
            Původní sjednaná cena díla bez DPH (Kč)
          </label>
          <input
            id="calc-base-price"
            type="number"
            inputMode="decimal"
            min="0"
            step="1000"
            value={basePriceRaw}
            onChange={(e) => setBasePriceRaw(e.target.value)}
            className="site-input"
          />
        </div>

        <div>
          <label htmlFor="calc-extra-price" className="site-form-label">
            Hodnota víceprací / změn rozsahu bez DPH (Kč)
          </label>
          <input
            id="calc-extra-price"
            type="number"
            inputMode="decimal"
            min="0"
            step="500"
            value={extraPriceRaw}
            onChange={(e) => setExtraPriceRaw(e.target.value)}
            className="site-input"
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="calc-price-regime" className="site-form-label">
            Cenový režim ve smlouvě o dílo
          </label>
          <select
            id="calc-price-regime"
            value={priceRegime}
            onChange={(e) => setPriceRegime(e.target.value as PriceRegime)}
            className="site-input"
          >
            <option value="fixed">Pevná cena / zaručený rozpočet (§ 2620 OZ)</option>
            <option value="non_binding">Rozpočet s výhradou neúplnosti / nezávaznosti (§ 2621–2622 OZ)</option>
            <option value="estimate">Cena určená odhadem (§ 2612 OZ)</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="calc-vat-regime" className="site-form-label">
            Režim DPH ve stavebnictví (zák. č. 235/2004 Sb.)
          </label>
          <select
            id="calc-vat-regime"
            value={vatRegime}
            onChange={(e) => setVatRegime(e.target.value as VatRegime)}
            className="site-input"
          >
            <option value="reduced_12">Snížená sazba 12 % (§ 49 ZDPH — stavby pro bydlení)</option>
            <option value="standard_21">Základní sazba 21 % (ostatní stavby a nebytové prostory)</option>
            <option value="reverse_charge">Přenesená daňová povinnost (§ 92e ZDPH — mezi plátci DPH)</option>
            <option value="none">Neplátce DPH (cena konečná bez DPH)</option>
          </select>
        </div>
      </div>

      {hasNegativeInput ? (
        <p className="mt-3 text-sm font-medium text-red-400" role="alert">
          Částky ceny díla a víceprací nemohou být záporné. Pro výpočet byla záporná hodnota nahrazena nulou.
        </p>
      ) : null}

      <p role="status" className="sr-only">{announced}</p>
      <dl className="rows mt-8 text-base">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 py-3">
          <dt className="text-sand">Navýšení rozpočtu</dt>
          <dd className="font-medium tabular-nums text-cream">{overrunLabel}</dd>
          <dd className="w-full text-sm text-sand-dim">Vícepráce s DPH: {formatCzk(extraGross)}</dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 py-3">
          <dt className="text-sand">Nová cena bez DPH</dt>
          <dd className="font-medium tabular-nums text-cream">{hasBase ? formatCzk(totalNet) : '—'}</dd>
          <dd className="w-full text-sm text-sand-dim">Původně: {hasBase ? formatCzk(basePrice) : '—'}</dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 py-3">
          <dt className="text-sand">DPH celkem</dt>
          <dd className="font-medium tabular-nums text-cream">{hasBase ? formatCzk(vatAmount) : '—'}</dd>
          <dd className="w-full text-sm text-sand-dim">
            {vatRegime === 'reverse_charge'
              ? 'Daň přiznává objednatel (§ 92e ZDPH)'
              : vatRegime === 'none'
                ? 'Neplátce DPH'
                : `Sazba ${Math.round(vatRate * 100)} %`}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 py-4">
          <dt className="font-semibold text-cream">Celkem k úhradě s DPH</dt>
          <dd className="text-2xl font-semibold tabular-nums text-gold-light">{hasBase ? formatCzk(totalGross) : '—'}</dd>
          <dd className="w-full text-sm text-sand-dim">Původní + schválené vícepráce</dd>
        </div>
      </dl>

      <div className="mt-7 max-w-[70ch] space-y-3 text-base leading-relaxed text-sand">
        <p className="font-semibold text-cream">{verdict.badge}</p>
        <p>{verdict.summary}</p>
        <p className="text-sm text-sand-dim">
          <strong className="font-medium text-sand">Stavební deník a dokumentace:</strong> U staveb, u kterých se vede stavební deník
          (§ 166 stavebního zákona č. 283/2021 Sb.), zapište změnu rozsahu do stavebního deníku, samotný zápis v deníku však bez
          výslovného ujednání ve smlouvě nenahrazuje dohodu stran o ceně. Tu sjednejte písemně.
        </p>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
        <Link href="/smlouva-o-dilo" className="site-button-secondary">
          Vytvořit smlouvu o dílo
        </Link>
        {isFeatureEnabled('zakazkaPlus') ? (
          <Link href="/balicek-zakazka" className="link-gold-elegant inline-flex min-h-11 items-center">
            Zakázka Plus (smlouva + změnový list + předávací protokol)
          </Link>
        ) : null}
      </div>
    </section>
  );
}
