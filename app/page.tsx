import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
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
import { LEGAL_CHANGES, LEGAL_CHANGE_STATUS_LABELS, type LegalChangeStatus } from '@/lib/legal/radar';
import { PORTAL_TOOLS } from '@/lib/portal/tools';
import { ANSWER_FIRST_ARTICLES, articleHref } from '@/lib/portal/articles';
import { HOMEPAGE_SITUATIONS } from '@/lib/portal/situations';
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
/** Rozložení legislativního radaru podle stavu — skutečná data z lib/legal/radar. */
const RADAR_STATUS_ORDER: readonly LegalChangeStatus[] = ['in_force', 'approved_pending', 'in_progress', 'proposal'];
const RADAR_BREAKDOWN = RADAR_STATUS_ORDER.map((status) => ({
  status,
  label: LEGAL_CHANGE_STATUS_LABELS[status],
  count: LEGAL_CHANGES.filter((change) => change.status === status).length,
})).filter((entry) => entry.count > 0);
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

function Divider() {
  return <div className="my-16 h-px bg-gradient-to-r from-transparent via-[#c9a852]/20 to-transparent md:my-20" />;
}

export default function Home() {
  const packages = getAvailableThematicPackages();

  return (
    <main className={`${styles.home} relative min-h-screen overflow-hidden text-slate-200`}>
      <HomepageAnalyticsTracker />
      <LanguageSuggestion />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, '\\u003c') }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema).replace(/</g, '\\u003c') }} />

      <section className={styles.hero}>
        <div className={styles.aurora} aria-hidden="true" />

        <div className={styles.heroGrid}>
          <div>
            <div className={styles.heroCapsules}>
              <span className={`${styles.capsule} ${styles.pulse}`}>Právní obsah průběžně aktualizován</span>
            </div>
            <h1 className={styles.heroTitle}>
              Smlouvy online
              <span>pro důležité <em>životní</em> a podnikatelské situace</span>
            </h1>
            <p className={styles.heroLead}>Od první dohody až po poslední předání.</p>
            <p className={styles.heroDescription}>
              Vyplníte údaje, zkontrolujete náhled i cenu a PDF stáhnete hned po zaplacení.
            </p>
            <div className={styles.heroActions}>
              <TrackedLink href="#situace" prefetch={false} eventName="situation_started" eventParams={{ surface: 'homepage_hero', cta_type: 'choose_situation' }} className={styles.primaryAction}>
                Vybrat, co řeším <ArrowRight size={18} aria-hidden="true" />
              </TrackedLink>
              <Link href="#smlouvy" prefetch={false} className={styles.secondaryAction}>Vím, jaký dokument potřebuji <span aria-hidden="true">↓</span></Link>
            </div>
            <p className={styles.heroPrice}><strong>Dokumenty {HOME_BASIC_PRICE_LABEL}</strong><span>· {FREE_BASIC_DPP ? 'Základní DPP zdarma · ' : ''}Bez registrace a předplatného</span></p>
          </div>
          <div className="lg:scale-[0.94] lg:origin-center">
            <CaseJourneyPreview documentPrice={CASE_DOCUMENT_PRICE_LABEL} includesDocuments={isFeatureEnabled('zakazkaPlus')} />
          </div>
        </div>

        <section className={styles.overview} aria-label="Přehled obsahu portálu">
          <Link href="#smlouvy" prefetch={false} className={`${styles.glass} ${styles.tile} ${styles.stat} lg-light`}>
            <strong>14</strong>
            <span>typů dokumentů</span>
            <small>Náhled před objednávkou, PDF ihned</small>
          </Link>
          <Link href="/nastroje" className={`${styles.glass} ${styles.tile} ${styles.stat} lg-light`}>
            <strong>{PORTAL_TOOLS.length}</strong>
            <span>nástrojů zdarma</span>
            <small>Checklisty a rozhodovací průvodci</small>
          </Link>
          <Link href="/blog" className={`${styles.glass} ${styles.tile} ${styles.stat} lg-light`}>
            <strong>{ANSWER_FIRST_ARTICLES.length}</strong>
            <span>konkrétních odpovědí</span>
            <small>Návody podle situace, bez registrace</small>
          </Link>
          <Link href="/zmeny-2027" className={`${styles.glass} ${styles.tile} ${styles.stat} ${styles.radarStat} lg-light`}>
            <strong>{LEGAL_CHANGES.length}</strong>
            <span>sledovaných změn 2027</span>
            <span className={styles.radarBar} aria-hidden="true">
              {RADAR_BREAKDOWN.map((entry) => (
                <i key={entry.status} data-status={entry.status} style={{ flexGrow: entry.count }} />
              ))}
            </span>
            <small className={styles.radarLegend}>
              {RADAR_BREAKDOWN.map((entry) => (
                <span key={entry.status} data-status={entry.status}>{entry.count} {entry.label.toLowerCase()}</span>
              ))}
            </small>
          </Link>
        </section>

        <div className={`${styles.glass} ${styles.expatBar}`}>
          <div className={styles.expatBarText}>
            <p>
              <strong>Smlouva pro cizince?</strong> Česky i v úplném překladu do angličtiny nebo ukrajinštiny.{' '}
              <a href="#smlouvy-pro-cizince" className="whitespace-nowrap font-semibold text-[#e8d092] underline-offset-4 hover:underline">Ukázka ↓</a>
            </p>
            <p className={styles.expatBarForeign}>
              <span lang="en">Don’t speak Czech? Full English translation included.</span>
              <span aria-hidden="true"> · </span>
              <span lang="uk">Не говорите чеською? Повний український переклад включено.</span>
            </p>
          </div>
          <ExpatEntryLinks showBlogLink />
        </div>
        <p className={styles.scopeNote} aria-label="Rozsah služby">
          <strong>Standardizovaný dokument, ne individuální právní rada.</strong>{' '}
          <Link href="/o-projektu">Rozsah služby</Link>
        </p>
      </section>

      <div className="relative z-10 mx-auto max-w-7xl px-6 pb-20 md:px-10">
        <section id="situace" className="scroll-mt-24 pt-16 md:pt-20" aria-labelledby="situace-title">
          <div className={`${styles.sectionIntro} ${styles.reveal}`}>
            <div>
              <span className={`${styles.capsule} ${styles.capsuleQuiet} ${styles.sectionKicker}`}>01 · Co právě řešíte?</span>
              <h2 id="situace-title">Začněte svou situací, ne paragrafem</h2>
            </div>
            <p>Vyberte situaci, nebo vyhledejte dokument, návod či nástroj.</p>
          </div>
          <ContentFinder items={FINDER_ITEMS} />
          <SituationGrid surface="homepage_situations" editorial />
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-400">
            <Link href="/nastroje" className="transition-colors hover:text-white">Všechny nástroje zdarma →</Link>
            <Link href="/zmeny-2027" className="transition-colors hover:text-white">Legislativní radar 2027 →</Link>
          </div>
        </section>

        <Divider />

        <BilingualAdvantageSection locale="cs" compact />

        <Divider />

        <section id="jak-to-funguje" aria-labelledby="jak-to-funguje-title">
          <div className={`${styles.sectionIntro} ${styles.reveal}`}>
            <div>
              <span className={`${styles.capsule} ${styles.capsuleQuiet} ${styles.sectionKicker}`}>Jak služba funguje</span>
              <h2 id="jak-to-funguje-title">Čtyři kroky k hotovému dokumentu</h2>
            </div>
            <p>Bez registrace a předplatného. Archiv odkazu až 90 dní.</p>
          </div>
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: '01', title: 'Vyberete situaci', text: 'Dostanete dokument, návod nebo checklist zdarma.' },
              { step: '02', title: 'Vyplníte údaje', text: 'Průběžný náhled ukazuje vznikající dokument.' },
              { step: '03', title: 'Znáte cenu předem', text: 'Variantu i doplňky vidíte před platbou.' },
              { step: '04', title: 'Stáhnete PDF', text: 'Podle typu i DOCX, překlad nebo protokol.' },
            ].map((item) => (
              <li key={item.step} className={`${styles.glass} ${styles.tile} ${styles.reveal} lg-light p-5`}>
                <span className="font-mono text-[11px] tabular-nums text-[#e8d092]">{item.step}</span>
                <p className="mt-2 text-[15px] font-semibold text-white">{item.title}</p>
                <p className="mt-1 text-sm leading-6 text-slate-400">{item.text}</p>
              </li>
            ))}
          </ol>

          <div className={`${styles.glass} ${styles.reveal} relative mt-6 overflow-hidden p-6 md:p-7`} aria-labelledby="moje-pripady-home-title">
            <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(300px,0.9fr)] lg:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <p className="site-kicker">Moje případy</p>
                  <span className="rounded-full border border-emerald-300/20 bg-emerald-300/7 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-emerald-200">po nákupu</span>
                </div>
                <h3 id="moje-pripady-home-title" className="mt-3 max-w-xl font-serif text-2xl font-semibold text-[#f2e7c8] md:text-3xl">
                  Po zaplacení máte další kroky pod kontrolou.
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
                  U nájmu, převodu vozidla a smlouvy o dílo si uložíte stav, termín a checklist a zapnete připomínky. Bez povinného účtu.
                </p>
                <Link href="/moje-pripady" className="mt-5 inline-block text-sm font-bold text-[#e8d092] transition hover:text-white">
                  Otevřít Moje případy →
                </Link>
              </div>

              <div className="rounded-[1.4rem] border border-white/10 bg-[#07111e]/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,.07)] md:p-5" aria-label="Ukázka rozhraní Moje případy">
                <div className="flex items-center justify-between gap-4">
                  <p className="font-serif text-lg font-semibold text-white">Pronájem bytu</p>
                  <span className="rounded-full border border-emerald-300/20 bg-emerald-300/8 px-2.5 py-1 text-[9px] font-bold text-emerald-200">Aktivní</span>
                </div>
                <dl className="mt-4 space-y-2">
                  {[
                    ['Další krok', 'Předání bytu'],
                    ['Termín', '30. 9. 2026'],
                    ['Checklist', '3 z 5 hotovo'],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-4 rounded-xl border border-white/6 bg-white/[0.025] px-3.5 py-2.5">
                      <dt className="text-[11px] text-slate-400">{label}</dt>
                      <dd className="text-xs font-semibold text-slate-200">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-[11px] text-slate-500">Ukázka rozhraní</p>
              </div>
            </div>
          </div>
        </section>

        <Divider />

        <section id="smlouvy" className="scroll-mt-24" aria-labelledby="smlouvy-title">
          <div className="mb-9 max-w-2xl">
            <p className="site-kicker mb-2">Dokumenty online</p>
            <h2 id="smlouvy-title" className="font-serif text-4xl font-bold text-[#f2e7c8] md:text-5xl">Víte, jaký dokument potřebujete?</h2>
            <p className="mt-3 text-base leading-7 text-slate-400">Cena je uvedená přímo na kartě dokumentu.</p>
          </div>
          <ContractGridPremium dppMerchandising={HOME_DPP_MERCHANDISING} />
        </section>

        <section id="balicky" className="mt-14 scroll-mt-24" aria-labelledby="balicky-title">
          <div className="max-w-2xl">
            <p className="site-kicker mb-2">Více dokumentů v jednom toku</p>
            <h2 id="balicky-title" className="font-serif text-3xl font-bold text-[#f2e7c8] md:text-4xl">Balíčky pro celý praktický scénář</h2>
            <p className="mt-3 text-base leading-7 text-slate-400">Hlavní smlouva a navazující podklady pohromadě.</p>
          </div>
          <div className={`mt-8 grid gap-5 md:grid-cols-2 ${packages.length === 3 ? 'xl:grid-cols-3' : ''}`}>
            {packages.map((item) => (
              <article key={item.key} className={`${styles.glass} ${styles.tile} ${styles.reveal} lg-light flex h-full flex-col p-6 ${item.key === 'employer_start' ? '!border-[#c9a852]/45' : ''}`}>
                <div className="flex items-start justify-between gap-4">
                  <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#c9a852]">{item.key === 'employer_start' ? 'Personální balíček' : item.badge}</p>
                  <span className="shrink-0 text-sm font-semibold text-white">{item.priceLabel}</span>
                </div>
                <h3 className="mt-4 font-serif text-2xl font-bold text-white">{item.title}</h3>
                <p className="mt-3 line-clamp-3 flex-grow text-sm leading-7 text-slate-400">{item.comparisonNote}</p>
                <TrackedLink
                  href={item.href}
                  eventName="homepage_package_click"
                  eventParams={{ package_key: item.key, price_band: getEffectivePriceBand('complete', item.key), destination: item.href, surface: 'homepage_packages' }}
                  className="mt-6 inline-flex items-center justify-center rounded-xl border border-[#c9a852]/35 bg-[#c9a852]/10 px-4 py-3 text-sm font-bold text-[#e2c77b] transition hover:border-[#c9a852]/65 hover:bg-[#c9a852]/15"
                >
                  Zobrazit obsah balíčku →
                </TrackedLink>
              </article>
            ))}
          </div>
        </section>

        <Divider />

        <section id="pomoc-zdarma" aria-labelledby="pomoc-zdarma-title">
          <div className="mb-9 max-w-2xl">
            <p className="site-kicker mb-2">Pomoc zdarma</p>
            <h2 id="pomoc-zdarma-title" className="font-serif text-4xl font-bold text-[#f2e7c8] md:text-5xl">Nejdřív si ujasněte postup</h2>
            <p className="mt-3 text-base leading-7 text-slate-400">Návody, checklisty a radar změn. Bez e-mailu a registrace.</p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="space-y-8">
              <div>
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h3 className="font-serif text-2xl font-bold text-white">Praktické nástroje</h3>
                  <Link href="/nastroje" className="text-sm font-semibold text-[#c9a852] hover:text-[#f2d58a]">Všechny nástroje →</Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {HOMEPAGE_TOOLS.map((tool) => (
                    <Link key={tool.slug} href={`/nastroje/${tool.slug}`} className={`${styles.glass} ${styles.tile} ${styles.toolTile} lg-light`}>
                      <small>{tool.kind === 'wizard' ? 'Průvodce' : 'Checklist'}</small>
                      <strong>{tool.title}</strong>
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-4 flex items-center justify-between gap-4">
                  <h3 className="font-serif text-2xl font-bold text-white">Konkrétní odpovědi</h3>
                  <Link href="/blog" className="text-sm font-semibold text-[#c9a852] hover:text-[#f2d58a]">Další průvodce →</Link>
                </div>
                <div className={styles.readingList}>
                  {FEATURED_ANSWERS.map((article) => (
                    <TrackedLink key={article.slug} href={articleHref(article)} eventName="situation_started" eventParams={{ surface: 'homepage_answers', portal_situation: article.situation, cta_type: 'read_guide' }} className={`${styles.glass} ${styles.tile} lg-light`}>
                      <span><small>Návod zdarma</small>{article.question}</span>
                      <ArrowUpRight size={20} strokeWidth={1.3} aria-hidden="true" />
                    </TrackedLink>
                  ))}
                </div>
                <nav aria-label="Průvodci nejčastějšími smlouvami" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  <Link href="/pujcka-smlouva" className="text-[#c9a852] hover:text-[#f2d58a]">Smlouva o zápůjčce</Link>
                  <Link href="/nda-smlouva" className="text-[#c9a852] hover:text-[#f2d58a]">NDA smlouva</Link>
                  <Link href="/smlouva-o-dilo-online" className="text-[#c9a852] hover:text-[#f2d58a]">Smlouva o dílo</Link>
                </nav>
              </div>
            </div>

            <div className={`${styles.glass} ${styles.reveal} h-fit p-6`}>
              <span className={`${styles.capsule} ${styles.capsuleIce} ${styles.sectionKicker}`}>Legislativní radar 2027</span>
              <h3 className="font-serif text-2xl font-bold text-[#f2e7c8]">Co dnes platí a co se mění</h3>
              <p className="mt-3 text-sm leading-6 text-slate-400">Každá změna má oficiální zdroj a datum kontroly.</p>
              <ul className="mt-5 space-y-4">
                {HOMEPAGE_RADAR.map((change) => (
                  <li key={change.key} className="border-b border-white/6 pb-4 last:border-0 last:pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                      <Link href={`/zmeny-2027#${change.key}`} className="min-w-0 flex-1 basis-36 text-sm leading-6 text-slate-300 transition-colors hover:text-white">{change.title}</Link>
                      <span className={`max-w-full shrink-0 break-words rounded-full border px-2 py-0.5 text-[9px] font-black uppercase tracking-widest ${change.status === 'in_force' ? 'border-emerald-500/40 text-emerald-300' : change.status === 'approved_pending' ? 'border-sky-500/40 text-sky-300' : 'border-amber-500/40 text-amber-300'}`}>
                        {LEGAL_CHANGE_STATUS_LABELS[change.status]}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <Link href="/zmeny-2027" className="mt-5 inline-block text-sm font-semibold text-[#c9a852] hover:text-[#f2d58a]">Otevřít celý radar →</Link>
            </div>
          </div>
        </section>

        <DifferentiationSection />

        <Divider />

        <section id="faq" aria-labelledby="faq-title">
          <div className="mb-8 max-w-2xl">
            <p className="site-kicker mb-2">FAQ</p>
            <h2 id="faq-title" className="font-serif text-4xl font-bold text-[#f2e7c8] md:text-5xl">Časté otázky před vytvořením dokumentu</h2>
          </div>
          <div className="space-y-3">
            {faqItems.map((item) => (
              <details key={item.question} className={`${styles.glass} group p-5 open:border-[rgba(214,172,96,0.35)]`}>
                <summary className="cursor-pointer list-none">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[15px] font-semibold text-white">{item.question}</span>
                    <span className="shrink-0 text-[#c9a852]/50 transition-transform duration-200 group-open:rotate-45 group-open:text-[#c9a852]">+</span>
                  </div>
                </summary>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-16 md:mt-20">
          <div className={`${styles.glass} relative overflow-hidden`}>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(201,168,82,0.08),transparent_60%)]" />
            <div className="relative px-8 py-11 text-center md:py-14">
              <p className="site-kicker mb-3">Začněte podle své situace</p>
              <h2 className="mx-auto max-w-3xl font-serif text-3xl font-bold text-[#f2e7c8] md:text-4xl">Vyberte, co právě řešíte.</h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-400">Bez registrace. Cenu uvidíte před objednávkou.</p>
              <TrackedLink href="#situace" eventName="situation_started" eventParams={{ surface: 'homepage_final_cta', cta_type: 'choose_situation' }} className={`${styles.primaryAction} mt-7`}>
                Vybrat, co řeším <ArrowRight size={18} aria-hidden="true" />
              </TrackedLink>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
