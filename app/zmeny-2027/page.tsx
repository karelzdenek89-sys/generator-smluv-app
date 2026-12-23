import type { Metadata } from 'next';
import TrackView from '@/app/components/analytics/TrackView';
import LegalChangeCard, { LegalStatusBadge } from '@/app/components/portal/LegalChangeCard';
import PortalShell, { PortalDisclaimer, PortalRow, PortalSection, PortalStack, formatIsoDateCz } from '@/app/components/portal/PortalShell';
import {
  LEGAL_AUDIENCE_LIST,
  LEGAL_CHANGES,
  LEGAL_CHANGE_STATUSES,
  LEGAL_CHANGE_STATUS_DESCRIPTIONS,
  getRadarUpdatedAt, getRadarVerifiedAt,
} from '@/lib/legal/radar';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { DEFAULT_OG_IMAGE, canonicalUrl } from '@/lib/seo/site';

/** Stav položek radaru se mění dnem účinnosti, stránka se proto průběžně obnovuje. */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: 'Změny 2027: legislativní radar pro zaměstnavatele, OSVČ, spotřebitele a řidiče | SmlouvaHned' },
  description:
    'Legislativní radar 2027: každá změna se statusem (platí / schváleno / projednává se), datem účinnosti, dopadem na dokumenty a oficiálním zdrojem. Bez marketingu.',
  alternates: { canonical: canonicalUrl('/zmeny-2027') },
  openGraph: {
    type: 'website',
    locale: 'cs_CZ',
    url: canonicalUrl('/zmeny-2027'),
    siteName: 'SmlouvaHned',
    title: 'Změny 2027: legislativní radar',
    description: 'Co platí, co je schválené a co se projednává — s oficiálními zdroji a datem ověření.',
    images: [DEFAULT_OG_IMAGE],
  },
};

function formatItemsCountCz(count: number): string {
  if (count === 1) return '1 položka';
  if (count >= 2 && count <= 4) return `${count} položky`;
  return `${count} položek`;
}

export default function LegalRadarPage() {
  const watchEnabled = isFeatureEnabled('legislationWatch');
  const verifiedAt = getRadarVerifiedAt();
  const updatedAt = getRadarUpdatedAt();
  const counts = Object.fromEntries(
    LEGAL_CHANGE_STATUSES.map((status) => [status, LEGAL_CHANGES.filter((change) => change.status === status).length]),
  ) as Record<(typeof LEGAL_CHANGE_STATUSES)[number], number>;

  return (
    <PortalShell
      crumbs={[{ label: 'SmlouvaHned', href: '/' }, { label: 'Změny 2027', href: '/zmeny-2027' }]}
      title="Změny 2027: co platí, co je schválené a co se teprve projednává"
      lead="Každá položka má status, datum, dopad na vaše dokumenty a odkaz na oficiální zdroj. Návrh zákona nikdy neprezentujeme jako platné právo."
      updatedAt={updatedAt}
      verifiedAt={verifiedAt}
      action={<a href="#vsechny-zmeny" className="site-button-secondary">{watchEnabled ? 'Vybrat změnu, kterou chci sledovat' : 'Zobrazit všechny změny'}</a>}
    >
      <TrackView eventName="situation_viewed" eventParams={{ portal_situation: 'zmeny-2027', surface: 'legal_radar' }} />

      <PortalStack>
        <PortalSection id="koho-se-tyka" title="Koho se změny týkají">
          <ul className="rows">
            {LEGAL_AUDIENCE_LIST.map((hub) => (
              <PortalRow
                key={hub.key}
                href={hub.href}
                title={hub.title}
                description={hub.description}
                meta={formatItemsCountCz(LEGAL_CHANGES.filter((change) => change.audiences.includes(hub.key)).length)}
              />
            ))}
          </ul>
        </PortalSection>

        <PortalSection
          id="vsechny-zmeny"
          title="Všechny sledované změny"
          lead={watchEnabled ? 'U každé změny si můžete zdarma zapnout e-mailové upozornění. Zprávu odešleme pouze při změně legislativního statusu nebo data účinnosti. Nejde o newsletter.' : undefined}
        >
          <dl className="mb-10 grid gap-x-16 gap-y-5 border-t border-gold/15 pt-6 sm:grid-cols-2">
            {LEGAL_CHANGE_STATUSES.map((status) => (
              <div key={status}>
                <dt className="flex flex-wrap items-baseline gap-x-3">
                  <LegalStatusBadge status={status} />
                  <span className="text-sm text-sand-dim">{formatItemsCountCz(counts[status])}</span>
                </dt>
                <dd className="mt-1.5 max-w-[60ch] text-sm leading-relaxed text-sand-dim">{LEGAL_CHANGE_STATUS_DESCRIPTIONS[status]}</dd>
              </div>
            ))}
          </dl>
          <div className="rows">
            {LEGAL_CHANGES.map((change) => (
              <LegalChangeCard key={change.key} change={change} compact />
            ))}
          </div>
        </PortalSection>

        <section aria-labelledby="method-title">
          <h2 id="method-title" className="text-xl">Jak radar vzniká</h2>
          <ul className="mt-3 max-w-[70ch] list-disc space-y-2 pl-5 text-base leading-relaxed text-sand marker:text-gold">
            <li>Zdrojem jsou výhradně oficiální předpisy a úřady: e-Sbírka, Poslanecká sněmovna, MPSV, ČSSZ, Finanční správa, MPO, EUR-Lex.</li>
            <li>Každá položka nese datum poslední ruční kontroly (naposledy {formatIsoDateCz(updatedAt)}). Položky po 90 dnech označujeme interně k revizi.</li>
            <li>Automatizace smí označit, že je potřeba kontrola; nikdy sama nemění právní obsah dokumentů. Nové verze šablon procházejí ručním review.</li>
          </ul>
        </section>

        <PortalDisclaimer />
      </PortalStack>
    </PortalShell>
  );
}
