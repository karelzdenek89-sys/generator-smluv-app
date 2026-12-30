'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { isFeatureEnabled } from '@/lib/feature-flags';

import { calculateExtraWork, extraWorkAdvice, formatWorkPrice, type PriceRegime, type VatRegime } from '@/lib/portal/extra-work';

/** `embedded`: bez karty a nadpisu, když kalkulačku uvádí rozbalovací řádek. */
export default function ExtraWorkCalculator({ embedded = false }: { embedded?: boolean }) {
  const [basePriceRaw, setBasePriceRaw] = useState<string>('250000');
  const [extraPriceRaw, setExtraPriceRaw] = useState<string>('35000');
  const [priceRegime, setPriceRegime] = useState<PriceRegime>('non_binding');
  const [vatRegime, setVatRegime] = useState<VatRegime>('reduced_12');

  const result = calculateExtraWork(basePriceRaw, extraPriceRaw, vatRegime);
  const verdict = extraWorkAdvice(priceRegime, result);
  const charged = vatRegime === 'reduced_12' || vatRegime === 'standard_21';
  const payableLabel = charged ? 'Celkem k úhradě s DPH' : 'Celkem k úhradě zhotoviteli';
  const liveResult = result.ok
    ? `Navýšení rozpočtu ${result.percentLabel}. ${payableLabel} ${formatWorkPrice(result.payable)}. ${verdict?.badge}.`
    : [result.baseError, result.extraError].filter(Boolean).join(' ');
  const [announced, setAnnounced] = useState('');
  useEffect(() => {
    const id = window.setTimeout(() => setAnnounced(liveResult), 700);
    return () => window.clearTimeout(id);
  }, [liveResult]);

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
        Zadejte původní cenu a celkové požadované navýšení bez DPH. Rozlište překročení nákladů na původní dílo
        od nových prací objednaných navíc. Pro obě částky se počítá se stejným režimem DPH.
      </p>

      <div className="mt-7 grid items-start gap-x-6 gap-y-5 md:grid-cols-2">
        <div>
          <label htmlFor="calc-base-price" className="site-form-label">
            Původní sjednaná cena díla bez DPH (Kč)
          </label>
          <input
            id="calc-base-price"
            name="basePrice"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={basePriceRaw}
            aria-invalid={!result.ok && Boolean(result.baseError)}
            aria-describedby={!result.ok && result.baseError ? 'calc-base-error' : undefined}
            onChange={(e) => setBasePriceRaw(e.target.value)}
            className="site-input"
          />
          {!result.ok && result.baseError ? (
            <p id="calc-base-error" className="mt-2 text-sm text-red-400">{result.baseError}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="calc-extra-price" className="site-form-label">
            Hodnota víceprací / změn rozsahu bez DPH (Kč)
          </label>
          <input
            id="calc-extra-price"
            name="extraPrice"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={extraPriceRaw}
            aria-invalid={!result.ok && Boolean(result.extraError)}
            aria-describedby={!result.ok && result.extraError ? 'calc-extra-error' : undefined}
            onChange={(e) => setExtraPriceRaw(e.target.value)}
            className="site-input"
          />
          {!result.ok && result.extraError ? (
            <p id="calc-extra-error" className="mt-2 text-sm text-red-400">{result.extraError}</p>
          ) : null}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="calc-price-regime" className="site-form-label">
            Důvod navýšení a režim ceny díla
          </label>
          <select
            id="calc-price-regime"
            name="priceRegime"
            value={priceRegime}
            onChange={(e) => setPriceRegime(e.target.value as PriceRegime)}
            className="site-input"
          >
            <option value="additional_scope">Nově objednané práce nad rámec díla</option>
            <option value="fixed">Pevná cena nebo rozpočet bez výhrad</option>
            <option value="non_binding">Rozpočet s výhradou neúplnosti či nezávaznosti</option>
            <option value="estimate">Cena určená odhadem (§ 2612 OZ)</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label htmlFor="calc-vat-regime" className="site-form-label">
            Režim DPH ve stavebnictví (zák. č. 235/2004 Sb.)
          </label>
          <select
            id="calc-vat-regime"
            name="vatRegime"
            value={vatRegime}
            onChange={(e) => setVatRegime(e.target.value as VatRegime)}
            className="site-input"
          >
            <option value="reduced_12">Snížená sazba 12 % (§ 49 ZDPH)</option>
            <option value="standard_21">Základní sazba 21 %</option>
            <option value="reverse_charge">Přenesení daňové povinnosti (§ 92e ZDPH)</option>
            <option value="none">Neplátce DPH (cena konečná bez DPH)</option>
          </select>
        </div>
      </div>

      <p className="mt-3 max-w-[65ch] text-sm leading-relaxed text-sand-dim">
        {vatRegime === 'reverse_charge'
          ? 'Při tuzemských pracích CZ-CPA 41–43 mezi plátci ověřte, že příjemce jedná jako osoba povinná k dani. DPH přizná objednatel podle příslušné sazby. Kalkulačka ji k ceně zhotovitele nepřičítá.'
          : vatRegime === 'none'
            ? 'Zhotovitel jako neplátce nepřipočítává DPH.'
            : 'Základní sazba je 21 %. Snížených 12 % se týká například oprav dokončené stavby pro bydlení. U novostavby ověřte podmínky sociálního bydlení (§ 48a a § 49 ZDPH).'}
      </p>

      <p role="status" className="sr-only">{announced}</p>
      <dl className="rows mt-8 text-base [overflow-wrap:anywhere]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 py-3">
          <dt className="text-sand">Navýšení rozpočtu</dt>
          <dd className="font-medium tabular-nums text-cream">{result.ok ? result.percentLabel : '—'}</dd>
          <dd className="w-full text-sm text-sand-dim">{charged ? 'Navýšení s DPH' : 'Navýšení úhrady'}: {result.ok ? formatWorkPrice(result.extraPayable) : '—'}</dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 py-3">
          <dt className="text-sand">Nová cena bez DPH</dt>
          <dd className="font-medium tabular-nums text-cream">{result.ok ? formatWorkPrice(result.net) : '—'}</dd>
          <dd className="w-full text-sm text-sand-dim">Původně: {result.ok ? formatWorkPrice(result.base) : '—'}</dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 py-3">
          <dt className="text-sand">{charged ? 'DPH celkem' : 'DPH účtovaná zhotovitelem'}</dt>
          <dd className="font-medium tabular-nums text-cream">{result.ok ? formatWorkPrice(result.vat) : '—'}</dd>
          <dd className="w-full text-sm text-sand-dim">
            {vatRegime === 'reverse_charge'
              ? 'Daň přiznává objednatel (§ 92e ZDPH)'
              : vatRegime === 'none'
                ? 'Neplátce DPH'
                : result.ok ? `Sazba ${result.rate} %` : '—'}
          </dd>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 py-4">
          <dt className="font-semibold text-cream">{payableLabel}</dt>
          <dd className="text-2xl font-semibold tabular-nums text-gold-light">{result.ok ? formatWorkPrice(result.payable) : '—'}</dd>
          <dd className="w-full text-sm text-sand-dim">{charged ? 'DPH se počítá z celkové ceny a zaokrouhluje na haléře. U oddělených faktur se může součet lišit.' : 'Původní cena a navýšení bez připočtené DPH.'}</dd>
        </div>
      </dl>

      {verdict ? (
        <div className="mt-7 max-w-[65ch] space-y-3 text-base leading-relaxed text-sand">
          <p className="font-semibold text-cream">{verdict.badge}</p>
          <p>{verdict.summary}</p>
          <p className="text-sm text-sand-dim">
            Pokud se vede stavební deník nebo jednoduchý záznam o stavbě (§ 166 stavebního zákona), zaznamenejte změnu.
            Samostatně si potvrďte cenu způsobem dohodnutým ve smlouvě.
          </p>
        </div>
      ) : null}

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
