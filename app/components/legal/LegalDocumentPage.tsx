import Link from 'next/link';
import LegalLayout, {
  legalHeading,
  legalNote,
  legalRow,
  legalSection,
} from '@/app/components/legal/LegalLayout';
import type { LegalBlock, LegalDocument } from '@/lib/legal/types';

/**
 * Jednotné vykreslení cizojazyčné právní stránky (obchodní podmínky, GDPR).
 * Obsah přichází jako data, aby anglická a ukrajinská verze sdílely rozvržení
 * s českým originálem a nerozcházely se ve struktuře.
 */

const TOC_LABEL: Record<LegalDocument['locale'], string> = {
  en: 'Contents',
  ua: 'Зміст',
};

function Block({ block }: { block: LegalBlock }) {
  switch (block.kind) {
    case 'p':
      return <p>{block.text}</p>;
    case 'note':
      return <p className={legalNote}>{block.text}</p>;
    case 'callout':
      return (
        <div className="mt-6">
          <h3 className="text-base">{block.label}</h3>
          <p className="!mt-2">{block.text}</p>
        </div>
      );
    case 'list':
      return (
        <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-gold">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'rows':
      return (
        <div className="mt-6">
          {block.label ? <h3 className="mb-2 text-base">{block.label}</h3> : null}
          <dl className="rows">
            {block.rows.map((row) => (
              <div key={row.label} className={legalRow}>
                <dt>{row.label}</dt>
                <dd className="text-right font-medium tabular-nums text-cream">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case 'record':
      return (
        <div className="mt-8">
          <h3 className="text-base">{block.title}</h3>
          <p className="!mt-2">{block.text}</p>
          {block.meta.map((meta) => (
            <p key={meta.label} className="!mt-2">
              <strong>{meta.label}:</strong> {meta.value}
            </p>
          ))}
        </div>
      );
    default:
      return null;
  }
}

export default function LegalDocumentPage({ document }: { document: LegalDocument }) {
  return (
    <LegalLayout
      title={`${document.title} ${document.titleAccent}`}
      version={document.version}
      tocLabel={TOC_LABEL[document.locale]}
      toc={document.sections.map((section) => ({ id: section.id, label: section.heading }))}
      footerText={document.footer}
      homeHref={document.locale === 'ua' ? '/ua' : '/en'}
      homeLabel={document.backLabel}
      showBrand
      intro={
        <div className="mt-6 border-l-2 border-gold pl-4 text-base leading-relaxed text-cream">
          <p>{document.prevailingNotice}</p>
          <Link href={document.czechHref} className="link-gold-elegant inline-flex min-h-11 items-center">
            {document.czechLinkLabel}
          </Link>
        </div>
      }
    >
      {document.sections.map((section) => (
        <section key={section.id} id={section.id} className={legalSection}>
          <h2 className={legalHeading}>{section.heading}</h2>
          {section.blocks.map((block, index) => (
            <Block key={`${section.id}-${index}`} block={block} />
          ))}
        </section>
      ))}
    </LegalLayout>
  );
}
