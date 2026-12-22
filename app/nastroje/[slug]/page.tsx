import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TrackView from '@/app/components/analytics/TrackView';
import ChecklistToolView from '@/app/components/portal/ChecklistToolView';
import ExtraWorkCalculator from '@/app/components/portal/ExtraWorkCalculator';
import WizardToolView from '@/app/components/portal/WizardToolView';
import PortalShell, {
  LinkList,
  OfficialSourceList,
  PortalDisclaimer,
} from '@/app/components/portal/PortalShell';
import { getPortalSituation } from '@/lib/portal/situations';
import { PORTAL_TOOLS, getPortalTool } from '@/lib/portal/tools';
import { faqPageSchema, jsonLdScript } from '@/lib/schemas';
import { DEFAULT_OG_IMAGE, canonicalUrl } from '@/lib/seo/site';

type RouteProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return PORTAL_TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getPortalTool(slug);
  if (!tool) return {};
  const href = `/nastroje/${tool.slug}`;
  return {
    title: { absolute: `${tool.metaTitle} | SmlouvaHned` },
    description: tool.metaDescription,
    alternates: { canonical: canonicalUrl(href) },
    openGraph: {
      type: 'website',
      locale: 'cs_CZ',
      url: canonicalUrl(href),
      siteName: 'SmlouvaHned',
      title: tool.metaTitle,
      description: tool.metaDescription,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title: tool.metaTitle, description: tool.metaDescription },
  };
}

export default async function ToolPage({ params }: RouteProps) {
  const { slug } = await params;
  const tool = getPortalTool(slug);
  if (!tool) notFound();
  const situation = getPortalSituation(tool.situation);
  const href = `/nastroje/${tool.slug}`;
  const faq = tool.faq && tool.faq.length > 0
    ? [...tool.faq]
    : tool.kind === 'wizard'
      ? tool.outcomes.slice(0, 4).map((outcome) => ({
          question: outcome.title.endsWith('?') ? outcome.title : `Kdy platí závěr: ${outcome.title}?`,
          answer: outcome.summary,
        }))
      : [
          {
            question: tool.title.endsWith('?') ? tool.title : `Co obsahuje a řeší ${tool.title.toLowerCase()}?`,
            answer: tool.answer,
          },
        ];

  return (
    <PortalShell
      crumbs={[
        { label: 'SmlouvaHned', href: '/' },
        { label: 'Nástroje', href: '/nastroje' },
        { label: tool.title, href },
      ]}
      title={tool.title}
      lead={tool.description}
      note={tool.kind === 'wizard' ? 'Rozhodovací průvodce zdarma' : 'Checklist zdarma'}
      updatedAt={tool.updatedAt}
      verifiedAt={tool.updatedAt}
      width="narrow"
    >
      <TrackView eventName="situation_viewed" eventParams={{ portal_situation: tool.situation, surface: 'tool_page', tool_key: tool.slug, tool_kind: tool.kind }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqPageSchema(faq)) }} />

      <div className="space-y-16 md:space-y-20">
        <section aria-labelledby="answer-title">
          <h2 id="answer-title" className="text-base">Stručná odpověď</h2>
          <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-sand">{tool.answer}</p>
          {tool.legalNote ? <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-sand-dim">{tool.legalNote}</p> : null}
        </section>

        {tool.slug === 'pruvodce-vicepracemi' ? <ExtraWorkCalculator /> : null}

        {tool.kind === 'checklist' ? <ChecklistToolView tool={tool} /> : <WizardToolView tool={tool} />}

        <section className="print:hidden" aria-labelledby="related-title">
          <h2 id="related-title" className="mb-4 text-xl">Související</h2>
          <LinkList items={[...tool.related, { href: situation.hubHref, label: situation.title }, { href: '/nastroje', label: 'Všechny nástroje' }]} />
        </section>

        <OfficialSourceList sources={tool.sources} />

        <PortalDisclaimer />
      </div>
    </PortalShell>
  );
}
