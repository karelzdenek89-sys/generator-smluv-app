import Link from 'next/link';
import { FOREIGN_LOCALES, LOCALE_META } from '@/lib/i18n/locales';

const EXPAT_HUB_LINKS = FOREIGN_LOCALES.map((locale) => {
  const meta = LOCALE_META[locale];
  return {
    href: `/${meta.segment}`,
    label: meta.nativeName,
    lang: meta.htmlLang,
    description: locale === 'en'
      ? 'Overview of Czech contracts for foreigners'
      : 'Огляд договорів українською для іноземців у Чехії',
  };
});

type Props = {
  className?: string;
  linkClassName?: string;
  showBlogLink?: boolean;
};

export default function ExpatEntryLinks({
  className = 'flex flex-wrap gap-2',
  linkClassName = 'inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-gold transition-colors hover:border-gold/50 hover:bg-gold/10 hover:text-gold-light',
  showBlogLink = false,
}: Props) {
  return (
    <div className={className}>
      {EXPAT_HUB_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          lang={item.lang}
          aria-label={`${item.label} — ${item.description}`}
          className={linkClassName}
        >
          {item.label}
        </Link>
      ))}
      {showBlogLink ? (
        <Link
          href="/blog#expat-guides-heading"
          className={linkClassName}
        >
          Blog · EN / UA
        </Link>
      ) : null}
    </div>
  );
}
