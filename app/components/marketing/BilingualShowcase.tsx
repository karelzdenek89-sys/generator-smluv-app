'use client';

import { useState } from 'react';
import type { BilingualShowcaseSample, ShowcaseLanguage } from '@/lib/marketing/bilingual-showcase';
import styles from './bilingual-showcase.module.css';

type UiLocale = 'cs' | 'en' | 'ua';

const UI: Record<UiLocale, {
  docsLabel: string;
  langsLabel: string;
  csHead: string;
  trHead: Record<ShowcaseLanguage, string>;
  langName: Record<ShowcaseLanguage, string>;
  foot: [string, string, string];
  note: string;
}> = {
  cs: {
    docsLabel: 'Ukázková smlouva',
    langsLabel: 'Jazyk překladu',
    csHead: 'Česky · rozhodující znění',
    trHead: { en: 'English · vysvětlující překlad', ua: 'Українська · vysvětlující překlad' },
    langName: { en: 'English', ua: 'Українська' },
    foot: ['Stejné číslování článků', 'Vaše údaje v obou jazycích', 'Celý text, ne shrnutí'],
    note: 'Výřez ze skutečného výstupu generátoru se vzorovými údaji.',
  },
  en: {
    docsLabel: 'Sample contract',
    langsLabel: 'Translation language',
    csHead: 'Czech · prevailing text',
    trHead: { en: 'English · explanatory translation', ua: 'Ukrainian · explanatory translation' },
    langName: { en: 'English', ua: 'Українська' },
    foot: ['Same article numbering', 'Your details in both languages', 'Full text, not a summary'],
    note: 'Excerpt of real generator output with sample details.',
  },
  ua: {
    docsLabel: 'Зразок договору',
    langsLabel: 'Мова перекладу',
    csHead: 'Чеською · основний текст',
    trHead: { en: 'English · пояснювальний переклад', ua: 'Українською · пояснювальний переклад' },
    langName: { en: 'English', ua: 'Українська' },
    foot: ['Та сама нумерація статей', 'Ваші дані обома мовами', 'Повний текст, а не резюме'],
    note: 'Фрагмент реального результату генератора зі зразковими даними.',
  },
};

const HTML_LANG: Record<ShowcaseLanguage, string> = { en: 'en', ua: 'uk' };

/** Výřez smlouvy: vlevo české znění, vpravo překlad se stejným číslováním. */
export default function BilingualShowcase({
  samples,
  uiLocale = 'cs',
  initialLanguage = 'en',
}: {
  samples: BilingualShowcaseSample[];
  uiLocale?: UiLocale;
  initialLanguage?: ShowcaseLanguage;
}) {
  const ui = UI[uiLocale];
  const languages: ShowcaseLanguage[] = initialLanguage === 'en' ? ['en', 'ua'] : ['ua', 'en'];
  const [docIndex, setDocIndex] = useState(0);
  const [language, setLanguage] = useState<ShowcaseLanguage>(initialLanguage);

  const sample = samples[docIndex];
  if (!sample) return null;
  const translation = sample.translations[language];

  return (
    <div className={styles.stage}>
      <div className={styles.toolbar}>
        <div className={styles.group} role="group" aria-label={ui.docsLabel}>
          {samples.map((item, index) => (
            <button
              key={item.key}
              type="button"
              className={styles.option}
              aria-pressed={index === docIndex}
              onClick={() => setDocIndex(index)}
            >
              {item.label[uiLocale]}
            </button>
          ))}
        </div>
        <div className={styles.group} role="group" aria-label={ui.langsLabel}>
          {languages.map((item) => (
            <button
              key={item}
              type="button"
              className={styles.option}
              aria-pressed={item === language}
              onClick={() => setLanguage(item)}
            >
              {ui.langName[item]}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.head}>
        <span>{ui.csHead}</span>
        <span>{ui.trHead[language]}</span>
      </div>

      <div className={styles.titleRow}>
        <p className={styles.title} lang="cs">{sample.cs.title}</p>
        <p key={`title-${sample.key}-${language}`} className={`${styles.title} ${styles.translation}`} lang={HTML_LANG[language]}>
          {translation.title}
        </p>
      </div>

      <ol className={styles.rows}>
        {sample.cs.paragraphs.map((paragraph, index) => (
          <li key={`${sample.key}-${index}`} className={styles.row}>
            <p className={styles.para} lang="cs">
              <span className={styles.num}>({index + 1})</span>{paragraph}
            </p>
            <p key={`${sample.key}-${language}-${index}`} className={`${styles.para} ${styles.translation}`} lang={HTML_LANG[language]}>
              <span className={styles.num}>({index + 1})</span>{translation.paragraphs[index]}
            </p>
          </li>
        ))}
      </ol>

      <p className={styles.note}>
        {ui.foot.join(' · ')}
        <br />
        {ui.note}
      </p>
    </div>
  );
}
