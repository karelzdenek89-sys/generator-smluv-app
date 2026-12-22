import type { Metadata } from 'next';
import PortalShell, { PortalDisclaimer, PortalRow, PortalSection, PortalStack } from '@/app/components/portal/PortalShell';
import { PORTAL_SITUATIONS } from '@/lib/portal/situations';
import { PORTAL_TOOLS } from '@/lib/portal/tools';
import { DEFAULT_OG_IMAGE, canonicalUrl } from '@/lib/seo/site';

export const metadata: Metadata = {
  title: { absolute: 'Bezplatné nástroje: checklisty a průvodci pro smlouvy | SmlouvaHned' },
  description:
    'Bezplatné checklisty a rozhodovací průvodci: zakázka a smlouva o dílo, zaměstnávání, prodej a koupě auta, pronájem bytu. Výsledek hned, bez registrace.',
  alternates: { canonical: canonicalUrl('/nastroje') },
  openGraph: {
    type: 'website',
    locale: 'cs_CZ',
    url: canonicalUrl('/nastroje'),
    siteName: 'SmlouvaHned',
    title: 'Bezplatné nástroje: checklisty a průvodci pro smlouvy',
    description: 'Checklisty a rozhodovací průvodci pro zakázky, zaměstnávání, auto a pronájem. Bez registrace.',
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function ToolsIndexPage() {
  const groups = PORTAL_SITUATIONS.map((situation) => ({
    situation,
    tools: PORTAL_TOOLS.filter((tool) => tool.situation === situation.key),
  })).filter((group) => group.tools.length > 0);

  return (
    <PortalShell
      crumbs={[{ label: 'SmlouvaHned', href: '/' }, { label: 'Nástroje', href: '/nastroje' }]}
      title="Checklisty a průvodci, které dají výsledek hned"
      lead="Projděte body, získejte doporučení a teprve potom se rozhodněte, zda potřebujete dokument. Bez e-mailu, bez registrace — údaje zůstávají ve vašem prohlížeči."
    >
      <PortalStack>
        {groups.map(({ situation, tools }) => (
          <PortalSection key={situation.key} id={situation.key} title={situation.title}>
            <ul className="rows">
              {tools.map((tool) => (
                <PortalRow
                  key={tool.slug}
                  href={`/nastroje/${tool.slug}`}
                  title={tool.title}
                  description={tool.description}
                  meta={tool.kind === 'wizard' ? 'Průvodce' : 'Checklist'}
                />
              ))}
            </ul>
          </PortalSection>
        ))}
        <PortalDisclaimer />
      </PortalStack>
    </PortalShell>
  );
}
