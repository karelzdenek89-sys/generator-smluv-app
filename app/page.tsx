import type { Metadata } from 'next';
import Link from 'next/link';
import ContractGridPremium from '@/app/components/ContractGridPremium';
import DifferentiationSection from '@/app/components/marketing/DifferentiationSection';
import ExpatEntryLinks from '@/app/components/ExpatEntryLinks';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import HomepageAnalyticsTracker from '@/app/components/analytics/HomepageAnalyticsTracker';
import { FOREIGN_LOCALES, LOCALE_META } from '@/lib/i18n/locales';
import { getAvailableThematicPackages, getEffectivePriceBand } from '@/lib/packages';
import { getFreeBasicPdfCopy } from '@/lib/monetization-copy';
import { getMonetizationPolicy, isFreeBasicPolicy } from '@/lib/monetization-policy';
import { PRICING_TIER_CONFIG } from '@/lib/pricing';
import { contractOfferSchema } from '@/lib/schemas';
import { CHECKOUT_ADDON_CONFIG } from '@/lib/checkout-addons';
import { PRICE_TRANSPARENCY_LINE } from '@/lib/price-reveal-copy';
import { SITE_URL } from '@/lib/seo/site';
import SituationGrid from '@/app/components/portal/SituationGrid';
import { LEGAL_CHANGES, LEGAL_CHANGE_STATUS_LABELS } from '@/lib/legal/radar';
import { PORTAL_TOOLS } from '@/lib/portal/tools';
import { ANSWER_FIRST_ARTICLES, articleHref } from '@/lib/portal/articles';
import { HOMEPAGE_SITUATIONS } from '@/lib/portal/situations';
import HashDisclosure from '@/app/components/marketing/HashDisclosure';
import HeroFolio from '@/app/components/marketing/HeroFolio';
import CaseJourneyPreview from '@/app/components/marketing/CaseJourneyPreview';
import BilingualAdvantageSection from '@/app/components/marketing/BilingualAdvantageSection';
import LanguageSuggestion from '@/app/components/marketing/LanguageSuggestion';
import ContentFinder, { type FinderItem } from '@/app/components/marketing/ContentFinder';
import styles from '@/app/components/marketing/homepage.module.css';
import { CASE_DOCUMENT_PRICE_LABEL } from '@/lib/cases/documents';
import { isFeatureEnabled } from '@/lib/feature-flags';

const HOMEPAGE_BASE_URL = SITE_URL;
const HOMEPAGE_TOOLS = [
  'jaky-vztah-potrebuji',
  'checklist-pred-smlouvou-o-dilo',
  'checklist-prodeje-auta',
  'checklist-uzavreni-najmu',
]
  .map((slug) => PORTAL_TOOLS.find((tool) => tool.slug === slug))
  .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));
const HOMEPAGE_RADAR = LEGAL_CHANGES.slice(0, 4);
const FEATURED_ANSWERS = ['remeslnik-nedodrzel-termin', 'viceprace-bez-souhlasu', 'koupe-ojeteho-auta', 'dpp']
  .map((slug) => ANSWER_FIRST_ARTICLES.find((article) => article.slug === slug))
  .filter((article): article is NonNullable<typeof article> => Boolean(article));

/** Lokální hledání — dotaz neopouští prohlížeč. */
const FINDER_ITEMS: FinderItem[] = [
  ...Array.from(new Map(HOMEPAGE_SITUATIONS.flatMap((situation) => situation.documents)
    .map((document) => [document.href, document])).values())
    .map((document) => ({ title: document.label, href: document.href, kind: 'Dokument' as const, keywords: '' })),
  ...PORTAL_TOOLS.map((tool) => ({ title: tool.title, href: `/nastroje/${tool.slug}`, kind: 'Nástroj zdarma' as const, keywords: tool.description })),
  ...ANSWER_FIRST_ARTICLES.map((article) => ({ title: article.title, href: articleHref(article), kind: 'Návod' as const, keywords: article.question })),
];

const HOME_DPP_POLICY = getMonetizationPolicy('dpp', 'cs');
const FREE_BASIC_DPP = isFreeBasicPolicy(HOME_DPP_POLICY);
const HOME_BASIC_PRICE_LABEL = `od ${PRICING_TIER_CONFIG.basic.priceLabel}`;
const HOME_DPP_MERCHANDISING = {
  mode: HOME_DPP_POLICY.mode,
  priceLabel: FREE_BASIC_DPP ? getFreeBasicPdfCopy('cs').priceLabel : HOME_BASIC_PRICE_LABEL,
  badgeLabel: FREE_BASIC_DPP ? 'ZÁKLADNÍ PDF ZDARMA' : null,
  subtitle: FREE_BASIC_DPP
    ? 'DPP 2026 do 300 hodin ročně. Základní PDF vytvoříte bez registrace a bez platby.'
    : null,
  experimentId: HOME_DPP_POLICY.experimentId,
  variant: HOME_DPP_POLICY.variant,
};

const homepageLanguageAlternates: Record<string, string> = {
  cs: HOMEPAGE_BASE_URL,
  'x-default': HOMEPAGE_BASE_URL,
};
for (const locale of FOREIGN_LOCALES) {
  homepageLanguageAlternates[LOCALE_META[locale].htmlLang] = `${HOMEPAGE_BASE_URL}/${LOCALE_META[locale].segment}`;
}

export const metadata: Metadata = {
  title: { absolute: 'Generování smluv online podle situace | SmlouvaHned' },
  description: FREE_BASIC_DPP
    ? 'Generování smluv online podle situace: pronájem, práce, zakázka, auto i půjčka. 14 typů dokumentů, náhled před dokončením a základní DPP zdarma.'
    : 'Generování smluv online podle situace: pronájem, práce, zakázka, auto i půjčka. 14 typů dokumentů, náhled před dokončením a ceny od 99 Kč.',
  alternates: { canonical: HOMEPAGE_BASE_URL, languages: homepageLanguageAlternates },
  openGraph: {
    title: 'Smlouvy online pro životní a podnikatelské situace — PDF ihned',
    description: FREE_BASIC_DPP
      ? 'Vyberte, co právě řešíte. 14 typů smluv dle OZ 2026, základní DPP zdarma, další od 99 Kč. Nástroje zdarma a pokračování zakázky.'
      : 'Vyberte, co právě řešíte. 14 typů smluv dle OZ 2026 od 99 Kč, PDF ihned. Nástroje zdarma, radar změn 2027 a pokračování zakázky.',
    url: HOMEPAGE_BASE_URL,
    siteName: 'SmlouvaHned',
    type: 'website',
    locale: 'cs_CZ',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'SmlouvaHned — generování smluv online' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Smlouvy online pro životní a podnikatelské situace',
    description: FREE_BASIC_DPP
      ? '14 typů smluv dle OZ 2026 — základní DPP zdarma, další dokumenty od 99 Kč. Nástroje zdarma.'
      : '14 typů smluv dle OZ 2026 — formulář → PDF ihned. Od 99 Kč. Nástroje zdarma.',
    images: ['/og-image.png'],
  },
};

const faqItems = [
  {
    question: 'Jak SmlouvaHned funguje?',
    answer: 'Vyberete situaci nebo konkrétní dokument, vyplníte formulář a průběžně kontrolujete náhled. Před objednávkou vidíte zvolenou variantu a cenu. Po dokončení získáte standardizovaný dokument podle vašich vstupů.',
  },
  {
    question: 'Kolik dokument stojí?',
    answer: FREE_BASIC_DPP
      ? `Základní DPP je v aktivním experimentu zdarma. Ostatní základní dokumenty stojí ${PRICING_TIER_CONFIG.basic.priceLabel} a rozšířená varianta ${PRICING_TIER_CONFIG.complete.priceLabel}. Tematické balíčky mají cenu podle svého obsahu. ${PRICE_TRANSPARENCY_LINE}`
      : `Základní dokument stojí ${PRICING_TIER_CONFIG.basic.priceLabel} a rozšířená varianta ${PRICING_TIER_CONFIG.complete.priceLabel}. Tematické balíčky mají cenu podle svého obsahu. ${PRICE_TRANSPARENCY_LINE}`,
  },
  {
    question: 'Dostanu jen PDF?',
    answer: 'PDF je základní výstup. V checkoutu lze podle typu dokumentu přidat editovatelný DOCX, checklist před podpisem, předávací protokol, delší archiv nebo u šesti smluv úplný anglický či ukrajinský překlad. Některé z těchto výstupů jsou už zahrnuté v tematických balíčcích.',
  },
  {
    question: 'Umíte smlouvu v angličtině nebo ukrajinštině?',
    answer: `Ano, u nájemní a podnájemní smlouvy, pracovní smlouvy, DPP, plné moci a kupní smlouvy na auto. Vedle českého znění smlouvy dostanete v PDF úplný vysvětlující překlad každého článku a odstavce se stejným číslováním a s vašimi údaji. Kdo vyplní formulář anglicky nebo ukrajinsky, má překlad v ceně; k české verzi formuláře ho lze přidat za ${CHECKOUT_ADDON_CONFIG.bilingual_annex.priceCzk} Kč. Nejde o úřední překlad a při rozporu má přednost české znění.`,
  },
  {
    question: 'Musím se registrovat nebo platit předplatné?',
    answer: 'Ne. Jednotlivé dokumenty vytvoříte bez povinné registrace a bez předplatného. K zakoupeným dokumentům se můžete vrátit přes Moje dokumenty. U nájmu, převodu vozidla a smlouvy o dílo můžete volitelně pokračovat v soukromém případu pomocí bezpečného návratového odkazu.',
  },
  {
    question: 'Co jsou Moje případy a Moje zakázka?',
    answer: 'Moje případy jsou volitelné pokračování po nákupu pro pronájem, převod vozidla a smlouvu o dílo. Uložíte si stav, důležitý termín a checklist a můžete zapnout e-mailové připomínky. Moje zakázka je specializované rozhraní pro smlouvu o dílo, kde lze navíc připravovat navazující dokumenty. Přístup funguje bez povinného účtu přes bezpečný návratový odkaz.',
  },
  {
    question: 'Je SmlouvaHned advokátní kancelář?',
    answer: 'Ne. SmlouvaHned je softwarový nástroj pro sestavení standardizovaných dokumentů z vašich vstupů. Nejde o individuální právní poradenství. U nestandardních, sporných nebo hodnotově významných situací je vhodné obrátit se na advokáta.',
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqItems.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
};

const softwareSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'SmlouvaHned — Generátor smluv',
  url: HOMEPAGE_BASE_URL,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Web',
  inLanguage: 'cs',
  description: 'Online softwarový nástroj pro interaktivní tvorbu a stažení standardizovaných smluvních dokumentů. Není advokátní kanceláří.',
  featureList: [
    'Rozcestník podle životní nebo podnikatelské situace',
    '14 typů standardizovaných dokumentů',
    'Interaktivní formulář s průběžným náhledem',
    'PDF po dokončení objednávky',
    'Volitelná editovatelná DOCX verze',
    'Checklisty, předávací protokoly a delší archiv podle typu dokumentu',
    'Úplný anglický nebo ukrajinský překlad šesti smluv článek po článku vedle českého znění',
    'Formuláře a náhled v angličtině a ukrajinštině',
    'Bezplatné checklisty a rozhodovací průvodci',
    'Legislativní radar 2027 s oficiálními zdroji',
    'Moje případy pro pronájem, převod vozidla a zakázku: termíny, checklisty a připomínky',
    'Dobrovolný zákaznický účet s přihlášením a ověřeným propojením dokumentů a případů',
  ],
  provider: { '@type': 'Organization', name: 'SmlouvaHned', url: HOMEPAGE_BASE_URL },
  offers: contractOfferSchema('/', FREE_BASIC_DPP),
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'SmlouvaHned',
  legalName: 'Karel Zdeněk',
  url: HOMEPAGE_BASE_URL,
  logo: `${HOMEPAGE_BASE_URL}/og-image.png`,
  description: 'Softwarový nástroj pro automatizovanou tvorbu standardizovaných smluvních dokumentů online.',
  areaServed: 'CZ',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    email: 'info@smlouvahned.cz',
    availableLanguage: ['Czech', 'English', 'Ukrainian'],
  },
  taxID: '23660295',
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'SmlouvaHned',
  url: HOMEPAGE_BASE_URL,
  inLanguage: 'cs',
};

const sentenceCase = (label: string) => label.charAt(0) + label.slice(1).toLowerCase();

const STEPS = [
  { title: 'Vyberete situaci', text: 'Nebo rovnou dokument, který potřebujete.' },
  { title: 'Vyplníte údaje', text: 'Dokument vzniká v náhledu vedle formuláře.' },
  { title: 'Zkontrolujete cenu', text: 'Variantu i doplňky vidíte před platbou.' },
  { title: 'Stáhnete PDF', text: 'U vybraných dokumentů i DOCX. Odkaz platí až 90 dní.' },
] as const;

export default function Home() {
  const packages = getAvailableThematicPackages();

  return (
    <main className={styles.home}>
      <HomepageAnalyticsTracker />
      <LanguageSuggestion />
      <HashDisclosure />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema).replace(/</g, '\\u003c') }} />

      <section className={styles.hero}>
        <HeroFolio />
        <div className={styles.heroText}>
          <h1>Smlouvy online pro životní i{'\u00a0'}podnikatelské situace</h1>
          <p className={styles.heroLead}>
            Od první dohody až po poslední předání. Vyplníte údaje, zkontrolujete náhled a PDF stáhnete hned po zaplacení.
          </p>
          <div className={styles.heroActions}>
            <TrackedLink href="#situace" prefetch={false} eventName="situation_started" eventParams={{ surface: 'homepage_hero', cta_type: 'choose_situation' }} className="site-button-primary">
              Vybrat, co řeším
            </TrackedLink>
            <Link href="#smlouvy" prefetch={false} className={styles.heroSecondary}>Vím, jaký dokument potřebuji</Link>
          </div>
          <p className={styles.heroNote}>
            <span>Dokumenty {HOME_BASIC_PRICE_LABEL}</span>{FREE_BASIC_DPP ? ', základní DPP zdarma' : ''}. Bez registrace a předplatného.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <div className={styles.languages}>
          <p><span lang="en">Don’t speak Czech?</span> <span lang="uk">Не говорите чеською?</span></p>
          <ExpatEntryLinks className="flex flex-wrap gap-x-6" linkClassName="link-gold-elegant inline-flex min-h-11 items-center gap-2 text-sm" />
        </div>

        <section id="situace" className={styles.section} aria-labelledby="situace-title">
          <h2 id="situace-title">Co právě řešíte</h2>
          <ContentFinder items={FINDER_ITEMS} />
          <SituationGrid surface="homepage_situations" />
        </section>

        <section id="smlouvy" className={styles.section} aria-labelledby="smlouvy-title">
          <h2 id="smlouvy-title">Dokumenty</h2>
          <ContractGridPremium dppMerchandising={HOME_DPP_MERCHANDISING} />
        </section>

        <section id="balicky" className={styles.section} aria-labelledby="balicky-title">
          <h2 id="balicky-title">Balíčky</h2>
          <p className={styles.sectionLead}>Hlavní smlouva a navazující podklady pohromadě.</p>
          <ul className="rows">
            {packages.map((item) => (
              <li key={item.key}>
                <TrackedLink
                  href={item.href}
                  eventName="homepage_package_click"
                  eventParams={{ package_key: item.key, price_band: getEffectivePriceBand('complete', item.key), destination: item.href, surface: 'homepage_packages' }}
                  className={styles.document}
                >
                  <span className={styles.documentName}>{item.title}</span>
                  <span className={styles.documentHint}>{item.comparisonNote}</span>
                  <span className={styles.documentPrice}>{item.priceLabel}</span>
                </TrackedLink>
              </li>
            ))}
          </ul>
        </section>

        <section id="jak-to-funguje" className={styles.section} aria-labelledby="jak-to-funguje-title">
          <h2 id="jak-to-funguje-title">Jak to funguje</h2>
          <ol className={styles.steps}>
            {STEPS.map((item) => (
              <li key={item.title}>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section} aria-label="Podrobnosti o službě">
          <details className="fold">
            <summary>
              <span>
                <span className="fold__title">Smlouvy pro cizince</span>
                <span className="fold__hint">Šest smluv česky i v úplném překladu do angličtiny nebo ukrajinštiny</span>
              </span>
            </summary>
            <div className="fold__body">
              <BilingualAdvantageSection locale="cs" compact />
            </div>
          </details>

          <details className="fold">
            <summary>
              <span>
                <span className="fold__title">Moje případy</span>
                <span className="fold__hint">Termíny, checklist a připomínky po nákupu</span>
              </span>
            </summary>
            <div className={`fold__body ${styles.cases}`}>
              <div>
                <h2 className="site-heading-lg">Po zaplacení máte další kroky pod kontrolou</h2>
                <p className="mt-4 max-w-[55ch]">
                  U nájmu, převodu vozidla a smlouvy o dílo si uložíte stav, termín a checklist a zapnete připomínky. Povinný účet nepotřebujete.
                </p>
                <Link href="/moje-pripady" className="site-button-secondary mt-6">Otevřít Moje případy</Link>
              </div>
              <CaseJourneyPreview documentPrice={CASE_DOCUMENT_PRICE_LABEL} includesDocuments={isFeatureEnabled('zakazkaPlus')} />
            </div>
          </details>

          <details className="fold">
            <summary>
              <span>
                <span className="fold__title">Pomoc zdarma</span>
                <span className="fold__hint">Checklisty, průvodci a odpovědi bez registrace</span>
              </span>
            </summary>
            <div id="pomoc-zdarma" className={`fold__body ${styles.help}`}>
              <nav aria-label="Nástroje zdarma">
                <h2 className="text-base">Praktické nástroje</h2>
                <ul className="rows mt-3">
                  {HOMEPAGE_TOOLS.map((tool) => (
                    <li key={tool.slug}><Link href={`/nastroje/${tool.slug}`} className={styles.plainRow}>{tool.title}</Link></li>
                  ))}
                </ul>
                <Link href="/nastroje" className={styles.rowAction}>Všechny nástroje</Link>
              </nav>
              <nav aria-label="Návody a odpovědi">
                <h2 className="text-base">Konkrétní odpovědi</h2>
                <ul className="rows mt-3">
                  {FEATURED_ANSWERS.map((article) => (
                    <li key={article.slug}>
                      <TrackedLink href={articleHref(article)} eventName="situation_started" eventParams={{ surface: 'homepage_answers', portal_situation: article.situation, cta_type: 'read_guide' }} className={styles.plainRow}>
                        {article.question}
                      </TrackedLink>
                    </li>
                  ))}
                </ul>
                <Link href="/blog" className={styles.rowAction}>Další průvodce</Link>
              </nav>
              <nav aria-label="Průvodci nejčastějšími smlouvami" className="flex flex-wrap items-center gap-x-6 text-sm md:col-span-2">
                <span className="text-sand-dim">Průvodci smlouvami</span>
                <Link href="/pujcka-smlouva" className={styles.rowAction}>Smlouva o zápůjčce</Link>
                <Link href="/nda-smlouva" className={styles.rowAction}>NDA smlouva</Link>
                <Link href="/smlouva-o-dilo-online" className={styles.rowAction}>Smlouva o dílo</Link>
              </nav>
            </div>
          </details>

          <details className="fold">
            <summary>
              <span>
                <span className="fold__title">Změny v zákonech 2027</span>
                <span className="fold__hint">Co dnes platí a co se mění, s oficiálními zdroji</span>
              </span>
            </summary>
            <div id="radar" className="fold__body">
              <ul className="rows">
                {HOMEPAGE_RADAR.map((change) => (
                  <li key={change.key} className={styles.radarRow}>
                    <Link href={`/zmeny-2027#${change.key}`}>{change.title}</Link>
                    <span>{sentenceCase(LEGAL_CHANGE_STATUS_LABELS[change.status])}</span>
                  </li>
                ))}
              </ul>
              <Link href="/zmeny-2027" className={styles.rowAction}>Otevřít celý radar</Link>
            </div>
          </details>

          <details className="fold">
            <summary>
              <span>
                <span className="fold__title">Jak dokument vzniká</span>
                <span className="fold__hint">Opora v zákoně, kontrola voleb a srovnání se vzorem</span>
              </span>
            </summary>
            <div className="fold__body"><DifferentiationSection /></div>
          </details>

          <details className="fold">
            <summary>
              <span>
                <span className="fold__title">Časté otázky</span>
                <span className="fold__hint">Cena, registrace, formáty a rozsah služby</span>
              </span>
            </summary>
            <dl id="faq" className={`fold__body ${styles.faq}`}>
              {faqItems.map((item) => (
                <div key={item.question}>
                  <dt>{item.question}</dt>
                  <dd>{item.answer}</dd>
                </div>
              ))}
            </dl>
          </details>
        </section>

        <p className={styles.scope}>
          SmlouvaHned sestavuje standardizované dokumenty, neposkytuje individuální právní radu.{' '}
          <Link href="/o-projektu" className="link-gold-elegant">Rozsah služby</Link>
        </p>
      </div>
    </main>
  );
}
