import Link from 'next/link';
import type { ReactNode } from 'react';
import SeoLandingTracker from '@/app/components/analytics/SeoLandingTracker';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import RelatedContracts from '@/app/components/RelatedContracts';
import type { ClusterKey } from '@/lib/internal-links';
import {
  LandingBreadcrumb,
  LandingContainer,
  LandingFaq,
  LandingHero,
  LandingList,
  LandingRows,
  LandingSection,
  landingLinkClass,
} from './LandingBlocks';

type DocumentLandingPageProps = {
  path: string;
  cluster: ClusterKey;
  breadcrumbLabel: string;
  title: string;
  accent: string;
  lead: string;
  price: string;
  note?: string;
  cta: { href: string; label: string };
  uses: { title: string; items: readonly { title: string; text: string }[] };
  contents: { title: string } & (
    | { list: readonly string[] }
    | { rows: readonly { title: string; text: string }[] }
  );
  /** Doplňkové sekce mezi použitím a obsahem dokumentu. */
  beforeContents?: ReactNode;
  /** Doplňkové sekce mezi obsahem dokumentu a otázkami. */
  afterContents?: ReactNode;
  faq: { title: string; items: readonly { q: string; a: string }[] };
  final: { title: string; text: string; price: string };
  links: readonly { href: string; label: string }[];
  /** Zapne měření zobrazení a kliknutí na hlavní akci. */
  tracked?: boolean;
};

/** Vstupní stránka k jednomu dokumentu. JSON-LD zůstává ve stránce. */
export default function DocumentLandingPage({
  path,
  cluster,
  breadcrumbLabel,
  title,
  accent,
  lead,
  price,
  note,
  cta,
  uses,
  contents,
  beforeContents,
  afterContents,
  faq,
  final,
  links,
  tracked = false,
}: DocumentLandingPageProps) {
  const action = (ctaType: 'hero_primary' | 'footer_primary') =>
    tracked ? (
      <TrackedLink
        href={cta.href}
        eventName="seo_landing_cta_click"
        eventParams={{
          source: 'seo_landing',
          surface: 'seo_landing',
          pathname: path,
          cta_type: ctaType,
          destination: cta.href,
        }}
        className="site-button-primary"
      >
        {cta.label}
      </TrackedLink>
    ) : (
      <Link href={cta.href} className="site-button-primary">{cta.label}</Link>
    );

  return (
    <main className="site-page">
      {tracked ? <SeoLandingTracker pathname={path} label={breadcrumbLabel} /> : null}
      <LandingContainer>
        <LandingBreadcrumb current={breadcrumbLabel}><Link href="/">SmlouvaHned</Link></LandingBreadcrumb>

        <LandingHero title={title} accent={accent} lead={lead} price={price} note={note}>
          {action('hero_primary')}
        </LandingHero>

        <LandingSection title={uses.title}><LandingRows items={uses.items} /></LandingSection>

        {beforeContents}

        <LandingSection title={contents.title}>
          {'rows' in contents ? <LandingRows items={contents.rows} /> : <LandingList items={contents.list} />}
        </LandingSection>

        {afterContents}

        <LandingSection title={faq.title}><LandingFaq items={faq.items} /></LandingSection>

        <LandingSection title={final.title} lead={final.text}>
          {action('footer_primary')}
          <p className="mt-5 text-sm">{final.price}</p>
          <nav aria-label="Další dokumenty" className="mt-8 flex flex-wrap gap-x-7">
            <Link href="/" className={landingLinkClass}>Všechny smlouvy</Link>
            {links.map((link) => (
              <Link key={link.href} href={link.href} className={landingLinkClass}>{link.label}</Link>
            ))}
          </nav>
        </LandingSection>
      </LandingContainer>
      <RelatedContracts currentHref={path} cluster={cluster} />
    </main>
  );
}
