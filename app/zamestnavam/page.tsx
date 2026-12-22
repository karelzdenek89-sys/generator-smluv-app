import type { Metadata } from 'next';
import Link from 'next/link';
import TrackView from '@/app/components/analytics/TrackView';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import WizardToolView from '@/app/components/portal/WizardToolView';
import PortalShell, {
  EscalationNotice,
  FaqFolds,
  LinkList,
  PortalDisclaimer,
  PortalRow,
  PortalSection,
  PortalStack,
} from '@/app/components/portal/PortalShell';
import { LegalStatusBadge } from '@/app/components/portal/LegalChangeCard';
import { getLegalChangesForAudience } from '@/lib/legal/radar';
import { THEMATIC_PACKAGE_CONFIG } from '@/lib/packages';
import { getAnswerFirstArticlesBySection, articleHref } from '@/lib/portal/articles';
import { getPortalSituation } from '@/lib/portal/situations';
import { getPortalTool, getPortalToolsForSituation } from '@/lib/portal/tools';
import { PRICING_TIER_CONFIG } from '@/lib/pricing';
import { faqPageSchema, jsonLdScript } from '@/lib/schemas';
import { DEFAULT_OG_IMAGE, canonicalUrl } from '@/lib/seo/site';

const situation = getPortalSituation('zamestnavam');
const EMPLOYER_START = THEMATIC_PACKAGE_CONFIG.employer_start;

/** Stav položek radaru se mění dnem účinnosti, stránka se proto průběžně obnovuje. */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: 'Zaměstnávám: pracovní smlouva, DPP, OSVČ, ukončení — co potřebujete vyřešit | SmlouvaHned' },
  description:
    'Rozcestník pro zaměstnavatele: pracovní smlouva, DPP nebo OSVČ, mlčenlivost, změna podmínek, ukončení pracovního poměru a změny 2027. Průvodce a dokumenty online.',
  alternates: { canonical: canonicalUrl('/zamestnavam') },
  openGraph: {
    type: 'website',
    locale: 'cs_CZ',
    url: canonicalUrl('/zamestnavam'),
    siteName: 'SmlouvaHned',
    title: 'Zaměstnávám — co potřebujete vyřešit?',
    description: 'Pracovní smlouva, DPP, OSVČ, mlčenlivost, změna podmínek, ukončení. Průvodce a dokumenty.',
    images: [DEFAULT_OG_IMAGE],
  },
};

const faq = [
  {
    question: 'Jak poznám, jestli potřebuji pracovní smlouvu, nebo stačí DPP?',
    answer:
      'Pravidelná dlouhodobá práce pod vaším vedením patří do pracovní smlouvy. DPP je pro práci do 300 hodin ročně u jednoho zaměstnavatele. Průvodce „Jaký vztah potřebuji?“ vám odpoví během minuty.',
  },
  {
    question: 'Můžu člověka zaměstnat „na IČO“?',
    answer:
      'Jen pokud skutečně podniká samostatně — vlastní prostředky, riziko, více klientů. Práce podle vašich pokynů a v určené době je závislá práce a musí být v pracovněprávním vztahu.',
  },
  {
    question: 'Kolik stojí dokumenty?',
    answer: `Pracovní smlouva nebo DPP stojí ${PRICING_TIER_CONFIG.basic.priceLabel} (základní) nebo ${PRICING_TIER_CONFIG.complete.priceLabel} (rozšířená). Balíček ${EMPLOYER_START.title} s informací podle § 37 ZP a nástupními podklady stojí ${EMPLOYER_START.priceLabel}. Průvodci a checklisty jsou zdarma.`,
  },
];

export default function ZamestnavamHubPage() {
  const wizard = getPortalTool('jaky-vztah-potrebuji');
  const tools = getPortalToolsForSituation('zamestnavam').filter((tool) => tool.slug !== 'jaky-vztah-potrebuji');
  const articles = getAnswerFirstArticlesBySection('zamestnavam');
  const radar = getLegalChangesForAudience('employers').slice(0, 4);

  return (
    <PortalShell
      crumbs={[{ label: 'SmlouvaHned', href: '/' }, { label: 'Zaměstnávám', href: '/zamestnavam' }]}
      title="Co potřebujete vyřešit?"
      lead="Přijímáte člověka, hledáte brigádníka, spolupracujete s OSVČ, měníte podmínky nebo končíte pracovní poměr. Ke každé situaci máte odpověď a postup."
    >
      <TrackView eventName="situation_viewed" eventParams={{ portal_situation: 'zamestnavam', surface: 'situation_hub' }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqPageSchema(faq)) }} />

      <PortalStack>
        <PortalSection id="situace" title="Nejčastější situace zaměstnavatele">
          <ul className="rows">
            {articles.map((article) => (
              <PortalRow key={article.slug} href={articleHref(article)} title={article.title} description={`${article.answer.split('. ')[0]}.`} />
            ))}
          </ul>
        </PortalSection>

        {wizard && wizard.kind === 'wizard' ? (
          <PortalSection
            id="pruvodce"
            title="Jaký vztah potřebuji?"
            lead="Několik otázek o délce, řízení práce a rozsahu hodin. Výsledkem je doporučení s vysvětlením a upozornění tam, kde rozhoduje skutečný průběh vztahu, ne název smlouvy."
          >
            <WizardToolView tool={wizard} />
          </PortalSection>
        ) : null}

        <PortalSection id="dokumenty" title="Vytvořit dokument">
          <ul className="rows">
            <li className="grid gap-x-10 gap-y-2 py-5 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_auto] lg:items-center">
              <h3 className="text-[1.0625rem] leading-snug">Pracovní smlouva</h3>
              <p className="max-w-[65ch] text-base leading-relaxed text-sand">Druh práce, místo, nástup, zkušební doba podle flexinovely, mzda a home office. {PRICING_TIER_CONFIG.basic.priceLabel} / {PRICING_TIER_CONFIG.complete.priceLabel}.</p>
              <TrackedLink href="/pracovni" eventName="situation_started" eventParams={{ portal_situation: 'zamestnavam', surface: 'situation_hub', cta_type: 'employment' }} className="site-button-primary mt-2 justify-self-start lg:mt-0 lg:w-64">
                Vytvořit pracovní smlouvu
              </TrackedLink>
            </li>
            <li className="grid gap-x-10 gap-y-2 py-5 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_auto] lg:items-center">
              <h3 className="text-[1.0625rem] leading-snug">Dohoda o provedení práce</h3>
              <p className="max-w-[65ch] text-base leading-relaxed text-sand">Do 300 hodin ročně, s hlídáním minimální hodinové mzdy a rozhodné částky pro pojištění. {PRICING_TIER_CONFIG.basic.priceLabel} / {PRICING_TIER_CONFIG.complete.priceLabel}.</p>
              <TrackedLink href="/dpp" eventName="situation_started" eventParams={{ portal_situation: 'zamestnavam', surface: 'situation_hub', cta_type: 'dpp' }} className="site-button-secondary mt-2 justify-self-start lg:mt-0 lg:w-64">
                Vytvořit DPP
              </TrackedLink>
            </li>
            <li className="grid gap-x-10 gap-y-2 py-5 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_auto] lg:items-center">
              <h3 className="text-[1.0625rem] leading-snug">{EMPLOYER_START.title}</h3>
              <p className="max-w-[65ch] text-base leading-relaxed text-sand">{EMPLOYER_START.comparisonNote} {EMPLOYER_START.priceLabel}.</p>
              <TrackedLink href={EMPLOYER_START.href} eventName="bundle_viewed" eventParams={{ portal_situation: 'zamestnavam', surface: 'situation_hub', package_key: 'employer_start', price_band: '599' }} className="site-button-secondary mt-2 justify-self-start lg:mt-0 lg:w-64">
                Zobrazit balíček
              </TrackedLink>
            </li>
            <li className="grid gap-x-10 gap-y-2 py-5 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_auto] lg:items-center">
              <h3 className="text-[1.0625rem] leading-snug">Spolupráce s OSVČ a mlčenlivost</h3>
              <p className="max-w-[65ch] text-base leading-relaxed text-sand">Smlouva o spolupráci, smlouva o dílo nebo NDA pro dodavatele a spolupracovníky mimo pracovní poměr.</p>
              <div className="flex flex-wrap gap-x-6 lg:w-64 lg:flex-col">
                <Link href="/spoluprace" className="link-gold-elegant inline-flex min-h-11 items-center">Smlouva o spolupráci</Link>
                <Link href="/nda" className="link-gold-elegant inline-flex min-h-11 items-center">NDA</Link>
              </div>
            </li>
          </ul>
        </PortalSection>

        <PortalSection id="nastroje" title="Checklisty pro zaměstnavatele">
          <ul className="rows">
            {tools.map((tool) => (
              <PortalRow key={tool.slug} href={`/nastroje/${tool.slug}`} title={tool.title} description={tool.description} />
            ))}
          </ul>
        </PortalSection>

        <PortalSection id="zmeny-2027" title="Co se pro zaměstnavatele mění">
          <ul className="rows">
            {radar.map((change) => (
              <li key={change.key} className="grid gap-x-10 gap-y-2 py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] lg:items-baseline">
                <div className="min-w-0">
                  <Link href={`/zmeny-2027/zamestnavatele#${change.key}`} className="text-[1.0625rem] font-medium leading-snug text-cream transition-colors hover:text-gold-light">{change.title}</Link>
                  <p className="mt-1 text-sm leading-relaxed text-sand-dim">{change.dateLabel}</p>
                </div>
                <LegalStatusBadge status={change.status} />
              </li>
            ))}
          </ul>
          <Link href="/zmeny-2027/zamestnavatele" className="link-gold-elegant mt-4 inline-flex min-h-11 items-center">
            Všechny změny pro zaměstnavatele
          </Link>
        </PortalSection>

        <section aria-labelledby="faq-title">
          <h2 id="faq-title" className="site-heading-lg mb-7">Časté otázky</h2>
          <FaqFolds items={faq} />
        </section>

        <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
          <LinkList eyebrow="Související průvodci" items={[
            { href: '/blog/pracovni-smlouva-2026', label: 'Pracovní smlouva 2026 — vzor' },
            { href: '/blog/dpp-dohoda-provedeni-prace', label: 'DPP 2026: limit 300 hodin' },
            { href: '/blog/flexinovela-zakoniku-prace-2026', label: 'Flexinovela zákoníku práce' },
            { href: '/blog/svarcsystem-osvc-2026', label: 'Švarcsystém — rizika' },
          ]} />
          <LinkList eyebrow="Dokumenty" items={situation.documents} />
        </div>

        <div className="space-y-14">
          <EscalationNotice text="Výpověď ze strany zaměstnavatele, spor o švarcsystém, hromadné propouštění nebo zaměstnávání cizinců mimo běžné režimy — tam doporučujeme individuální právní posouzení." />
          <PortalDisclaimer />
        </div>
      </PortalStack>
    </PortalShell>
  );
}
