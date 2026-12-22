import Link from 'next/link';
import { Check, Minus } from 'lucide-react';
import BilingualShowcase from '@/app/components/marketing/BilingualShowcase';
import { getBilingualShowcaseSamples } from '@/lib/marketing/bilingual-showcase';
import { CHECKOUT_ADDON_CONFIG } from '@/lib/checkout-addons';
import { EXPAT_CONTRACT_ROUTES, withLocale } from '@/lib/locale';
import { TRANSLATED_CONTRACTS } from '@/lib/translation-offer';
import type { ContractType } from '@/lib/contracts';

type SectionLocale = 'cs' | 'en' | 'ua';

const ANNEX_PRICE = `${CHECKOUT_ADDON_CONFIG.bilingual_annex.priceCzk} Kč`;

const CONTRACT_NAMES: Record<SectionLocale, Partial<Record<ContractType, string>>> = {
  cs: { lease: 'Nájemní smlouva', sublease: 'Podnájem', employment: 'Pracovní smlouva', dpp: 'DPP', power_of_attorney: 'Plná moc', car_sale: 'Prodej auta' },
  en: { lease: 'Lease', sublease: 'Sublease', employment: 'Employment contract', dpp: 'DPP work agreement', power_of_attorney: 'Power of attorney', car_sale: 'Car sale' },
  ua: { lease: 'Оренда', sublease: 'Піднайм', employment: 'Трудовий договір', dpp: 'DPP', power_of_attorney: 'Довіреність', car_sale: 'Продаж авто' },
};

const COPY: Record<SectionLocale, {
  title: string;
  titleAccent: string;
  lead: string;
  facts: Array<{ value: string; label: string; text: string }>;
  usualLabel: string;
  compareSummary: string;
  usual: string[];
  oursLabel: string;
  ours: string[];
  contractsLabel: string;
  disclaimer: string;
}> = {
  cs: {
    title: 'Celá smlouva česky,',
    titleAccent: 'a vedle ní celá anglicky nebo ukrajinsky',
    lead: 'U šesti nejčastějších smluv dostanete k českému znění úplný překlad každého článku a odstavce, se stejným číslováním a s vašimi údaji.',
    facts: [
      { value: '6', label: 'smluv', text: 'Nájem, podnájem, pracovní smlouva, DPP, plná moc a prodej auta.' },
      { value: '100 %', label: 'odstavců', text: 'Žádné shrnutí. Úplnost překladu hlídá automatická kontrola napříč stovkami variant formuláře.' },
      { value: 'EN / UA', label: 'formulář', text: 'Druhá strana může formulář vyplnit sama ve svém jazyce a vidí přeložený náhled.' },
      { value: 'V ceně', label: 'pro cizince', text: `Při vyplnění anglicky nebo ukrajinsky je překlad v ceně. K české verzi formuláře za ${ANNEX_PRICE}.` },
    ],
    usualLabel: 'Jak se to obvykle řeší',
    compareSummary: 'Proč ne překladač nebo úřední překlad?',
    usual: [
      'Česká šablona a strojový překladač, bez kontroly právních pojmů.',
      'Dvojjazyčný vzor, který ručně přepisujete v obou jazycích.',
      'Úřední překlad účtovaný po normostranách, s čekáním na překladatele.',
    ],
    oursLabel: 'SmlouvaHned',
    ours: [
      'Překlad vzniká současně se smlouvou, ze stejných údajů.',
      'Změna ve formuláři se propíše do obou jazykových verzí.',
      'PDF s oběma verzemi ihned po zaplacení.',
    ],
    contractsLabel: 'Vytvořit smlouvu s překladem',
    disclaimer: 'Překlad je vysvětlující, nikoli úřední. Při rozporu má přednost české znění.',
  },
  en: {
    title: 'The whole contract in Czech,',
    titleAccent: 'and in English, article by article',
    lead: 'Fill in the form in English. You get the Czech contract and, in the same PDF, a complete English translation of every article and paragraph, with the same numbering and your details. The translation is included in the price.',
    facts: [
      { value: '6', label: 'contracts', text: 'Lease, sublease, employment contract, DPP, power of attorney and car sale.' },
      { value: '100 %', label: 'of paragraphs', text: 'No summaries. An automated check verifies completeness across hundreds of form variants.' },
      { value: 'Included', label: 'in the price', text: 'No add-on to buy: the translation comes with every order made in English.' },
      { value: 'Instant', label: 'PDF', text: 'Czech and English together, ready to download right after payment.' },
    ],
    usualLabel: 'The usual options',
    compareSummary: 'Why not a machine translation or a certified translation?',
    usual: [
      'A Czech-only template run through a machine translator.',
      'A bilingual template you edit by hand in both languages.',
      'A certified translation billed per page, with a wait for the translator.',
    ],
    oursLabel: 'SmlouvaHned',
    ours: [
      'The translation is generated together with the contract, from the same details.',
      'Change anything in the form and both language versions change.',
      'One PDF with both versions, immediately after payment.',
    ],
    contractsLabel: 'Create a contract with the translation',
    disclaimer: 'Explanatory translation, not a certified one. The Czech wording prevails.',
  },
  ua: {
    title: 'Весь договір чеською,',
    titleAccent: 'і українською, стаття за статтею',
    lead: 'Заповніть форму українською. Ви отримаєте чеський договір і в тому ж PDF повний український переклад кожної статті та кожного пункту, з тією самою нумерацією та вашими даними. Переклад включено в ціну.',
    facts: [
      { value: '6', label: 'договорів', text: 'Оренда, піднайм, трудовий договір, DPP, довіреність і продаж авто.' },
      { value: '100 %', label: 'пунктів', text: 'Без скорочень. Повноту перекладу перевіряє автоматичний тест на сотнях варіантів форми.' },
      { value: 'У ціні', label: 'переклад', text: 'Нічого не треба докуповувати: переклад входить у кожне замовлення українською.' },
      { value: 'Одразу', label: 'PDF', text: 'Чеська й українська версії разом, одразу після оплати.' },
    ],
    usualLabel: 'Як це зазвичай вирішують',
    compareSummary: 'Чому не машинний чи офіційний переклад?',
    usual: [
      'Чеський шаблон і машинний перекладач.',
      'Двомовний шаблон, який ви вручну переписуєте обома мовами.',
      'Офіційний переклад з оплатою за сторінку та очікуванням перекладача.',
    ],
    oursLabel: 'SmlouvaHned',
    ours: [
      'Переклад створюється разом із договором, з тих самих даних.',
      'Зміна у формі одразу змінює обидві мовні версії.',
      'Один PDF з обома версіями одразу після оплати.',
    ],
    contractsLabel: 'Створити договір з перекладом',
    disclaimer: 'Пояснювальний, не офіційний переклад. Переважає основний чеський текст.',
  },
};

export default function BilingualAdvantageSection({
  locale = 'cs',
  id = 'smlouvy-pro-cizince',
  className = '',
  compact = false,
}: {
  locale?: SectionLocale;
  id?: string;
  className?: string;
  /** Srovnání a doplňující text sbalí do rozbalovacího panelu (homepage). */
  compact?: boolean;
}) {
  const copy = COPY[locale];
  const samples = getBilingualShowcaseSamples();
  const headingId = `${id}-title`;

  const comparison = (
    <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
      {[
        { label: copy.usualLabel, lines: copy.usual, ours: false },
        { label: copy.oursLabel, lines: copy.ours, ours: true },
      ].map((column) => (
        <div key={column.label}>
          <p className="font-medium text-cream">{column.label}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {column.lines.map((line) => (
              <li key={line} className="flex gap-2 text-sand">
                {column.ours
                  ? <Check size={16} className="mt-1 shrink-0 text-gold" aria-hidden="true" />
                  : <Minus size={16} className="mt-1 shrink-0 text-sand-dim" aria-hidden="true" />}
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );

  return (
    <section id={id} className={`scroll-mt-24 ${className}`} aria-labelledby={headingId}>
      <h2 id={headingId} className="site-heading-lg max-w-[26ch]">
        {copy.title} {copy.titleAccent}
      </h2>
      <p className="mt-4 max-w-[65ch] text-sand">{copy.lead}</p>

      <div className="mt-10">
        <BilingualShowcase samples={samples} uiLocale={locale} initialLanguage={locale === 'ua' ? 'ua' : 'en'} />
      </div>

      <dl className="mt-10 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
        {copy.facts.map((fact) => (
          <div key={fact.label}>
            <dt className="font-medium text-cream">{fact.value} {fact.label}</dt>
            <dd className="mt-1 text-sm text-sand">{fact.text}</dd>
          </div>
        ))}
      </dl>

      {compact ? (
        <details className="fold mt-10">
          <summary><span className="fold__title">{copy.compareSummary}</span></summary>
          <div className="fold__body">{comparison}</div>
        </details>
      ) : (
        <div className="mt-10">{comparison}</div>
      )}

      <nav aria-label={copy.contractsLabel} className="mt-8 flex flex-wrap items-center gap-x-6">
        <span className="text-sm text-sand-dim">{copy.contractsLabel}</span>
        {TRANSLATED_CONTRACTS.map((contract) => (
          <Link
            key={contract}
            href={withLocale(EXPAT_CONTRACT_ROUTES[contract], locale)}
            className="link-gold-elegant inline-flex min-h-11 items-center text-sm"
          >
            {CONTRACT_NAMES[locale][contract]}
          </Link>
        ))}
      </nav>
      <p className="mt-3 text-sm text-sand-dim">{copy.disclaimer}</p>
    </section>
  );
}
