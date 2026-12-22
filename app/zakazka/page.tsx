import type { Metadata } from 'next';
import Link from 'next/link';
import TrackView from '@/app/components/analytics/TrackView';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import ExtraWorkCalculator from '@/app/components/portal/ExtraWorkCalculator';
import PortalShell, {
  EscalationNotice,
  FaqFolds,
  LinkList,
  OfficialSourceList,
  PortalDisclaimer,
  PortalRow,
  PortalSection,
  PortalStack,
} from '@/app/components/portal/PortalShell';
import { CASE_DOCUMENT_LIST, CASE_DOCUMENT_PRICE_LABEL } from '@/lib/cases/documents';
import { WORK_ORDER_STAGE_LIST } from '@/lib/cases/workflow';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { THEMATIC_PACKAGE_CONFIG } from '@/lib/packages';
import { getPortalSituation } from '@/lib/portal/situations';
import { getPortalToolsForSituation } from '@/lib/portal/tools';
import { PRICING_TIER_CONFIG } from '@/lib/pricing';
import { faqPageSchema, jsonLdScript } from '@/lib/schemas';
import { DEFAULT_OG_IMAGE, canonicalUrl } from '@/lib/seo/site';

const situation = getPortalSituation('zakazka');
const WORK_ORDER = THEMATIC_PACKAGE_CONFIG.work_order;

export const metadata: Metadata = {
  title: { absolute: 'Řeším zakázku: smlouva o dílo, vícepráce, předání a vady na jednom místě | SmlouvaHned' },
  description:
    'Zakázka od smlouvy po předání: smlouva o dílo, změnový list, vícepráce, předávací protokol a evidence vad s termíny a připomínkami. Bez registrace.',
  alternates: { canonical: canonicalUrl('/zakazka') },
  openGraph: {
    type: 'website',
    locale: 'cs_CZ',
    url: canonicalUrl('/zakazka'),
    siteName: 'SmlouvaHned',
    title: 'Řeším zakázku — od smlouvy po předání',
    description: 'Smlouva o dílo, vícepráce, předání a vady jako jeden průběh s termíny a připomínkami.',
    images: [DEFAULT_OG_IMAGE],
  },
};

const faq = [
  {
    question: 'Co je „Moje zakázka“?',
    answer:
      'Po zaplacení smlouvy o dílo můžete zakázku uložit jako případ: uvidíte termín, fázi, doporučené další kroky a připomínky. Navazující dokumenty (změnový list, vícepráce, předávací protokol, vady) vytvoříte přímo v zakázce. Bez registrace — vracíte se odkazem z e-mailu.',
  },
  {
    question: 'Kolik to stojí?',
    answer: `Smlouva o dílo stojí ${PRICING_TIER_CONFIG.basic.priceLabel} (základní) nebo ${PRICING_TIER_CONFIG.complete.priceLabel} (rozšířená). Balíček Zakázka Plus za ${WORK_ORDER.priceLabel} obsahuje smlouvu i všechny navazující dokumenty. U samostatné smlouvy stojí každý navazující dokument v zakázce ${CASE_DOCUMENT_PRICE_LABEL}. Založení zakázky, termíny a připomínky jsou zdarma.`,
  },
  {
    question: 'Musím se registrovat?',
    answer: 'Ne. Zakázku otevřete návratovým odkazem, který přijde na e-mail z objednávky. Odkaz můžete kdykoli zneplatnit a zakázku smazat.',
  },
  {
    question: 'Nahrazuje to právníka?',
    answer: 'Ne. Jde o standardizované dokumenty a přehled kroků pro běžnou zakázku. U sporů, staveb vyšší hodnoty nebo neobvyklých podmínek doporučujeme individuální právní posouzení.',
  },
];

export default function ZakazkaHubPage() {
  const caseEngine = isFeatureEnabled('caseEngine');
  const zakazkaPlus = isFeatureEnabled('zakazkaPlus');
  const tools = getPortalToolsForSituation('zakazka');

  return (
    <PortalShell
      crumbs={[{ label: 'SmlouvaHned', href: '/' }, { label: 'Řeším zakázku', href: '/zakazka' }]}
      title="Zakázka od smlouvy po předání"
      lead="Smlouva o dílo je začátek. Během zakázky přijdou změny rozsahu, vícepráce, termín, předání a někdy vady. SmlouvaHned vám dá dokumenty pro každý krok, pohlídá termín a připomene, co je na řadě."
    >
      <TrackView eventName="situation_viewed" eventParams={{ portal_situation: 'zakazka', surface: 'situation_hub' }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqPageSchema(faq)) }} />

      <PortalStack>
        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <section aria-labelledby="start-title">
            <h2 id="start-title" className="site-heading-lg">Začít zakázku</h2>
            <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-sand">
              Vyplníte údaje o stranách, díle, ceně a termínu. Před platbou vidíte přesnou cenu a vyberete variantu.
              Po zaplacení {caseEngine ? 'můžete pokračovat jako zakázka s termíny a připomínkami.' : 'stáhnete hotové PDF.'}
            </p>
            <dl className="rows mt-6 text-base">
              {[
                { label: 'Základní smlouva o dílo', price: PRICING_TIER_CONFIG.basic.priceLabel },
                { label: 'Rozšířená smlouva o dílo', price: PRICING_TIER_CONFIG.complete.priceLabel },
                ...(zakazkaPlus ? [{ label: 'Zakázka Plus (smlouva + všechny navazující dokumenty)', price: WORK_ORDER.priceLabel }] : []),
              ].map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-6 py-3.5">
                  <dt className="text-cream">{row.label}</dt>
                  <dd className="whitespace-nowrap font-medium tabular-nums text-gold-light">{row.price}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
              <TrackedLink
                href="/smlouva-o-dilo"
                eventName="situation_started"
                eventParams={{ portal_situation: 'zakazka', surface: 'situation_hub', cta_type: 'primary' }}
                extraEventName="situation_cta_click"
                extraEventParams={{ surface: 'situation_page', destination: '/smlouva-o-dilo' }}
                className="site-button-primary"
              >
                Začít zakázku →
              </TrackedLink>
              {zakazkaPlus ? (
                <TrackedLink
                  href="/balicek-zakazka"
                  eventName="bundle_viewed"
                  eventParams={{ portal_situation: 'zakazka', surface: 'situation_hub', package_key: 'work_order', price_band: '399' }}
                  className="link-gold-elegant inline-flex min-h-11 items-center"
                >
                  Zakázka Plus
                </TrackedLink>
              ) : null}
            </div>
          </section>
          <section aria-labelledby="existing-title">
            <h2 id="existing-title" className="text-xl">Máte už zakázku?</h2>
            <p className="mt-3 text-base leading-relaxed text-sand">
              Otevřete ji odkazem z e-mailu, nebo si nechte poslat nový návratový odkaz. Bez hesla, bez registrace.
            </p>
            <Link href="/moje-zakazka/obnovit" className="site-button-secondary mt-5">Poslat návratový odkaz</Link>
            <p className="mt-8 text-sm leading-relaxed text-sand-dim">
              Pro odhad ceny stavby nebo rozpočet použijte samostatnou službu{' '}
              <a href="https://www.planstavby.cz/?utm_source=smlouvahned&utm_medium=cross_sell&utm_campaign=zakazka" target="_blank" rel="noopener noreferrer" className="link-gold-elegant">PlanStavby.cz</a>
              . Údaje z vaší smlouvy se nepřenášejí.
            </p>
          </section>
        </div>

        <PortalSection id="prubeh" title="Šest fází, ke každé správný dokument">
          <ol className="rows">
            {WORK_ORDER_STAGE_LIST.map((stage, index) => (
              <li key={stage.key} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-y-1 py-5 lg:grid-cols-[1.75rem_minmax(0,17.25rem)_minmax(0,1fr)] lg:gap-x-0">
                <span className="text-[1.0625rem] font-medium leading-snug tabular-nums text-gold" aria-hidden="true">{index + 1}.</span>
                <h3 className="pr-6 text-[1.0625rem] leading-snug">{stage.label}</h3>
                <div className="col-start-2 max-w-[65ch] lg:col-start-3 lg:pl-10">
                  <p className="text-base leading-relaxed text-sand">{stage.description}</p>
                  {stage.documents.length > 0 ? (
                    <p className="mt-1 text-sm text-sand-dim">
                      Dokumenty: {stage.documents.map((kind) => CASE_DOCUMENT_LIST.find((doc) => doc.kind === kind)?.shortTitle).filter(Boolean).join(', ')}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </PortalSection>

        {caseEngine ? (
          <PortalSection id="moje-zakazka" title="Pokračujte v celé situaci, ne jen v prvním PDF">
            <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
              <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-sand">
                <p>
                  Po zaplacení smlouvy o dílo nabídneme <strong className="font-semibold text-cream">Pokračovat jako zakázka</strong>. Zakázka drží termín,
                  cenový režim, aktuální fázi, vytvořené dokumenty a doporučené další kroky.
                </p>
                <p>
                  Připomínky přijdou 30, 14 a 7 dní před termínem a den předem, vždy s konkrétním krokem:
                  „Blíží se termín předání. Připravte předávací protokol.“
                </p>
                <details className="fold !mt-8">
                  <summary><span className="fold__title">Co se do zakázky ukládá a jak dlouho</span></summary>
                  <div className="fold__body">
                    <p>
                      Obsah smlouvy ani údaje protistrany se ze smlouvy do zakázky nepřebírají — zakázka nese název, termín, fázi
                      a to, co sami doplníte do navazujících dokumentů (například jména stran v předávacím protokolu). Uchovává se 12 měsíců
                      od poslední změny, uzavřená 6 měsíců; kdykoli ji můžete exportovat nebo smazat.
                    </p>
                  </div>
                </details>
              </div>
              <div>
                <h3 className="text-[1.0625rem]">Navazující dokumenty v zakázce</h3>
                <ul className="rows mt-3">
                  {CASE_DOCUMENT_LIST.map((document) => (
                    <li key={document.kind} className="py-3.5">
                      <p className="text-base font-medium text-cream">{document.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-sand-dim">{document.whenToUse}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm leading-relaxed text-sand-dim">
                  {zakazkaPlus ? `V balíčku Zakázka Plus jsou všechny v ceně. ` : ''}U samostatné smlouvy {CASE_DOCUMENT_PRICE_LABEL} za dokument.
                </p>
              </div>
            </div>
          </PortalSection>
        ) : null}

        <PortalSection id="nastroje" title="Nástroje k zakázce zdarma">
          <ul className="rows">
            {tools.map((tool) => (
              <PortalRow key={tool.slug} href={`/nastroje/${tool.slug}`} title={tool.title} description={tool.description} meta={tool.kind === 'wizard' ? 'Průvodce' : 'Checklist'} />
            ))}
          </ul>
          <details className="fold !border-t-0">
            <summary>
              <span>
                <span className="fold__title">Kalkulačka víceprací a DPH</span>
                <span className="fold__hint">Překročení rozpočtu podle občanského zákoníku a režim DPH ve stavebnictví</span>
              </span>
            </summary>
            <div className="fold__body max-w-[51rem]"><ExtraWorkCalculator embedded /></div>
          </details>
        </PortalSection>

        <PortalSection id="odpovedi" title="Co lidé u zakázek řeší nejčastěji">
          <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <LinkList eyebrow="Praktické odpovědi" items={situation.articles} />
            <LinkList eyebrow="Dokumenty" items={situation.documents} />
          </div>
        </PortalSection>

        <section aria-labelledby="faq-title">
          <h2 id="faq-title" className="site-heading-lg mb-7">Časté otázky</h2>
          <FaqFolds items={faq} />
        </section>

        <div className="space-y-14">
          <EscalationNotice text="Spor o kvalitu díla, nejasné vlastnictví pozemku nebo stavby, významná odpovědnost za škodu, veřejná zakázka nebo neobvyklé rozdělení rizik — tam může situace vyžadovat individuální právní posouzení." />
          <OfficialSourceList
            sources={[
              { label: 'Občanský zákoník (zákon č. 89/2012 Sb., § 2586–2635 smlouva o dílo) — e-Sbírka', href: 'https://e-sbirka.gov.cz/sb/2012/89' },
              { label: 'Stavební zákon (zákon č. 283/2021 Sb., § 166 stavební deník) — e-Sbírka', href: 'https://e-sbirka.gov.cz/sb/2021/283' },
              { label: 'Vyhláška č. 131/2024 Sb., o dokumentaci staveb (účinná do 31. 12. 2026) — e-Sbírka', href: 'https://e-sbirka.gov.cz/sb/2024/131' },
              { label: 'Zákon o dani z přidané hodnoty (zákon č. 235/2004 Sb., § 48, § 48a, § 49, § 92e) — e-Sbírka', href: 'https://e-sbirka.gov.cz/sb/2004/235' },
            ]}
          />
          <PortalDisclaimer />
        </div>
      </PortalStack>
    </PortalShell>
  );
}
