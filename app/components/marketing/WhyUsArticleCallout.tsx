import Link from 'next/link';
import {
  WHY_US_CZ_EXCERPT,
  WHY_US_CZ_HREF,
  WHY_US_CZ_SLUG,
  WHY_US_CZ_TITLE,
  WHY_US_EN_HREF,
  WHY_US_UA_HREF,
} from '@/lib/marketing/why-us-article';

type WhyUsArticleCalloutProps = {
  className?: string;
  /** Skryt na stránce samotného článku */
  currentSlug?: string;
  compact?: boolean;
};

export default function WhyUsArticleCallout({
  className = '',
  currentSlug,
  compact = false,
}: WhyUsArticleCalloutProps) {
  if (currentSlug === WHY_US_CZ_SLUG) return null;

  return (
    <aside
      className={`border-y border-[var(--line)] ${compact ? 'py-5' : 'py-7'} ${className}`}
      aria-labelledby="why-us-callout-title"
    >
      <h2 id="why-us-callout-title" className={compact ? 'text-base' : 'text-lg'}>
        <Link href={WHY_US_CZ_HREF} className="transition-colors hover:text-gold-light">
          {WHY_US_CZ_TITLE}
        </Link>
      </h2>
      <p className={`mt-2 max-w-[65ch] leading-relaxed text-sand ${compact ? 'text-sm' : 'text-base'}`}>
        {WHY_US_CZ_EXCERPT}
      </p>
      <div className="mt-2 flex flex-wrap gap-x-7">
        <Link href={WHY_US_EN_HREF} hrefLang="en" lang="en" className="link-gold-elegant inline-flex min-h-11 items-center text-sm">
          English
        </Link>
        <Link href={WHY_US_UA_HREF} hrefLang="uk" lang="uk" className="link-gold-elegant inline-flex min-h-11 items-center text-sm">
          Українська
        </Link>
      </div>
    </aside>
  );
}
