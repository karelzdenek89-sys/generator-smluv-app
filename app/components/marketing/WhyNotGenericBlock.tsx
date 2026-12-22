'use client';

import Link from 'next/link';
import { useBuilderLocale } from '@/app/components/BuilderLocaleNotice';
import type { ContractType } from '@/lib/contracts';
import { resolveDocumentHint } from '@/lib/marketing/differentiation';
import { getWhyNotGenericCopy } from '@/lib/i18n/why-not-generic-copy';
import type { MonetizationMode } from '@/lib/monetization-policy';
import { getFreeBasicPdfCopy } from '@/lib/monetization-copy';

type WhyNotGenericBlockProps = {
  className?: string;
  /** Např. „u nájemní smlouvy“ — pro české SEO stránky */
  documentHint?: string;
  seoPath?: string;
  contractType?: ContractType | null;
  monetizationMode?: MonetizationMode;
  compact?: boolean;
  showComparison?: boolean;
};

export default function WhyNotGenericBlock({
  className = '',
  documentHint,
  seoPath,
  contractType,
  monetizationMode,
  compact = false,
  showComparison = true,
}: WhyNotGenericBlockProps) {
  const locale = useBuilderLocale();
  const copy = getWhyNotGenericCopy(locale);
  const freeCopy = getFreeBasicPdfCopy(locale);
  const resolvedHint = resolveDocumentHint({
    explicit: documentHint,
    seoPath,
    contractType,
    locale,
  });
  const intro = resolvedHint ? copy.introWithHint(resolvedHint) : copy.introGeneric;
  const bullets = contractType === 'dpp'
    && monetizationMode === 'free_experiment'
    ? [
        ...copy.bullets.slice(0, -1),
        freeCopy.dpp.whyNotGeneric,
      ]
    : copy.bullets;

  return (
    <aside className={className} aria-labelledby="why-not-generic-title">
      <h2 id="why-not-generic-title" className={compact ? 'text-xl' : 'site-heading-lg max-w-[28ch]'}>
        {copy.title}
      </h2>
      <p className="mt-4 max-w-[65ch] leading-relaxed text-sand">{intro}</p>

      {showComparison ? (
        <div className={`grid gap-x-12 gap-y-8 sm:grid-cols-2 ${compact ? 'mt-6' : 'mt-8'}`}>
          {[copy.generic, copy.ours].map((column) => (
            <div key={column.label}>
              <h3 className="text-base leading-normal">{column.label}</h3>
              <ul className="rows mt-3">
                {column.lines.map((line) => (
                  <li key={line} className="py-3 leading-relaxed text-sand">{line}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-6 max-w-[65ch] space-y-3 leading-relaxed text-sand">
        {bullets.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <p className="mt-6 text-sm leading-relaxed text-sand-dim">
        {copy.footer}{' '}
        <Link href="/o-projektu" className="link-gold-elegant">
          {copy.footerLink}
        </Link>
      </p>
    </aside>
  );
}
