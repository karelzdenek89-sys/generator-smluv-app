import type { ReactNode } from 'react';

type DisclaimerLocale = 'cs' | 'en' | 'ua';

type DisclaimerCopy = {
  aria: string;
  label: string;
  hint: string;
  paragraphs: ReactNode[];
};

const DISCLAIMER_COPY: Record<DisclaimerLocale, DisclaimerCopy> = {
  cs: {
    aria: 'Právní upozornění',
    label: 'Informativní obsah',
    hint: 'SmlouvaHned není advokátní kanceláří a neposkytuje právní poradenství',
    paragraphs: [
      <>
        Tento článek má výhradně <strong>informativní charakter</strong>{' '}
        a vychází z platného znění českých právních předpisů k uvedenému datu. SmlouvaHned je
        softwarový nástroj pro tvorbu standardizovaných dokumentů —{' '}
        <strong>není advokátní kanceláří</strong> a neposkytuje právní
        poradenství ve smyslu zákona č. 85/1996 Sb., o advokacii.
      </>,
      <>
        Pro konkrétní právní situaci, nestandardní případy, transakce vyšší hodnoty nebo
        probíhající spory doporučujeme konzultaci s advokátem — seznam advokátů České advokátní
        komory na{' '}
        <a
          href="https://www.cak.cz"
          target="_blank"
          rel="noopener noreferrer"
          className="link-gold-elegant"
        >
          cak.cz
        </a>
        .
      </>,
    ],
  },
  en: {
    aria: 'Legal notice',
    label: 'Informational content',
    hint: 'General information only. SmlouvaHned is not a law firm',
    paragraphs: [
      <>
        This article is for <strong>general information only</strong>{' '}
        and reflects typical Czech practice at the date shown. SmlouvaHned is a software tool for
        standardized documents — <strong>not a law firm</strong> and does
        not provide legal services within the meaning of Czech Act No. 85/1996 Coll., on the legal
        profession, or immigration advice.
      </>,
      <>
        For a specific situation, non-standard cases, high-value transactions or disputes, consult
        a Czech attorney (advokát). Directory:{' '}
        <a
          href="https://www.cak.cz"
          target="_blank"
          rel="noopener noreferrer"
          className="link-gold-elegant"
        >
          cak.cz
        </a>
        .
      </>,
      <>
        Generated contracts are primarily in Czech. Any explanatory translation is not certified
        or official. In case of discrepancy, the Czech wording prevails.
      </>,
    ],
  },
  ua: {
    aria: 'Юридичне застереження',
    label: 'Інформаційний матеріал',
    hint: 'Лише загальна інформація. SmlouvaHned — не юридична фірма',
    paragraphs: [
      <>
        Ця стаття має лише <strong>загальний інформаційний характер</strong>{' '}
        і описує типову чеську практику на зазначену дату. SmlouvaHned — програмний інструмент для
        стандартизованих документів, <strong>не юридична фірма</strong> і
        не надає юридичних послуг у розумінні закону ЧР № 85/1996 Зб. про адвокатуру, ані
        імміграційних консультацій.
      </>,
      <>
        Для конкретної ситуації, нестандартних випадків, дорогих угод або спорів зверніться до
        чеського адвоката (advokát). Реєстр:{' '}
        <a
          href="https://www.cak.cz"
          target="_blank"
          rel="noopener noreferrer"
          className="link-gold-elegant"
        >
          cak.cz
        </a>
        .
      </>,
      <>
        Договір створюється переважно чеською. Пояснювальний переклад не є засвідченим чи
        офіційним. У разі розбіжностей перевагу має чеське формулювання.
      </>,
    ],
  },
};

export default function InformativeDisclaimer({
  className = '',
  locale = 'cs',
  variant = 'fold',
}: {
  className?: string;
  locale?: DisclaimerLocale;
  /** `plain` = celé znění viditelně, na konci lokalizovaných článků. */
  variant?: 'fold' | 'plain';
}) {
  const copy = DISCLAIMER_COPY[locale];

  if (variant === 'plain') {
    return (
      <aside
        className={`space-y-3 text-sm leading-relaxed text-sand-dim ${className}`}
        role="note"
        aria-label={copy.aria}
      >
        {copy.paragraphs.map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </aside>
    );
  }

  return (
    <aside className={className} role="note" aria-label={copy.aria}>
      <details className="fold">
        <summary>
          <span>
            <span className="fold__title">{copy.label}</span>
            <span className="fold__hint">{copy.hint}</span>
          </span>
        </summary>
        <div className="fold__body space-y-3 text-base leading-relaxed text-sand">
          {copy.paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </details>
    </aside>
  );
}
