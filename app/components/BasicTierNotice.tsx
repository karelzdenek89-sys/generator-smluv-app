import type { AppLocale } from '@/lib/locale';
import { getBasicTierOmissions } from '@/lib/basic-tier-omissions';

const COPY: Record<AppLocale, { omitted: string; included: string; section: string }> = {
  cs: {
    omitted: 'V základním dokumentu nebude:',
    included: 'Najdete to v rozšířeném dokumentu.',
    section: 'Tuto část obsahuje jen rozšířený dokument.',
  },
  en: {
    omitted: 'Not included in the basic document:',
    included: 'You will find it in the extended document.',
    section: 'Only the extended document contains this part.',
  },
  ua: {
    omitted: 'У базовому документі не буде:',
    included: 'Це є в розширеному документі.',
    section: 'Цю частину містить лише розширений документ.',
  },
};

type NoticeProps = {
  contractType: string;
  tier: 'basic' | 'complete';
  packageKey?: string | null;
  data: object;
  locale?: AppLocale;
  className?: string;
};

/** Které vyplněné údaje základní dokument nepřevezme. Zobrazuje se před platbou. */
export default function BasicTierNotice({
  contractType,
  tier,
  packageKey,
  data,
  locale = 'cs',
  className = 'mb-4',
}: NoticeProps) {
  if (tier !== 'basic' || packageKey) return null;
  const omitted = getBasicTierOmissions(contractType, data, locale);
  if (omitted.length === 0) return null;
  return (
    <p role="status" data-basic-omissions="" className={`${className} text-sm leading-6 text-cream`}>
      {COPY[locale].omitted} {omitted.join('; ')}. {COPY[locale].included}
    </p>
  );
}

/** Stejná informace přímo u části formuláře, které se týká. */
export function ExtendedOnlyNote({
  tier,
  packageKey,
  locale = 'cs',
}: {
  tier: 'basic' | 'complete';
  packageKey?: string | null;
  locale?: AppLocale;
}) {
  if (tier !== 'basic' || packageKey) return null;
  return <p className="-mt-3 mb-6 max-w-[65ch] text-sm leading-6 text-cream">{COPY[locale].section}</p>;
}
