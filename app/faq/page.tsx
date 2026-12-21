import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbSchema, faqPageSchema, jsonLdScript, type FaqItem } from '@/lib/schemas';
import { getMonetizationPolicy } from '@/lib/monetization-policy';
import { SITE_URL } from '@/lib/seo/site';
import { isThematicPackageAvailable, THEMATIC_PACKAGE_CONFIG } from '@/lib/packages';
import { CHECKOUT_ADDONS } from '@/lib/checkout-addons';

const BASE_URL = SITE_URL;
const FREE_BASIC_DPP = getMonetizationPolicy('dpp', 'cs').mode === 'free_experiment';
// Ceny se berou z konfigurace pokladny, aby FAQ nevynechávalo aktivní nabídku.
const WORK_ORDER_PACKAGE = isThematicPackageAvailable('work_order')
  ? `, balíček ${THEMATIC_PACKAGE_CONFIG.work_order.title} ${THEMATIC_PACKAGE_CONFIG.work_order.priceLabel}`
  : '';
const ADDON_PRICES = CHECKOUT_ADDONS.map((addon) => addon.priceCzk);
const ADDONS_RANGE = `Volitelné doplňky v pokladně stojí ${Math.min(...ADDON_PRICES)}–${Math.max(...ADDON_PRICES)} Kč (např. editovatelná DOCX verze, archiv 90 dní nebo předávací protokol).`;
const PRICE_FOOTER = `${ADDONS_RANGE} Ceny jsou konečné, provozovatel není plátcem DPH; žádné předplatné ani skryté poplatky. Kompletní přehled je v ceníku na ${SITE_URL}/cenik.`;

export const metadata: Metadata = {
  title: 'Časté dotazy (FAQ) 2026',
  description:
    'Odpovědi na časté otázky o tvorbě smluv online v roce 2026 — platnost a použitelnost dokumentů, ceny, ochrana údajů podle GDPR i vrácení peněz.',
  alternates: { canonical: `${BASE_URL}/faq` },
  openGraph: {
    title: 'Časté dotazy (FAQ) 2026',
    description: 'Odpovědi na časté otázky o smluvních dokumentech 2026, cenách a GDPR.',
    url: `${BASE_URL}/faq`,
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'SmlouvaHned — časté dotazy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Časté dotazy 2026',
    description: 'Ceny, doručení, platnost odkazu, GDPR a použití smluvních dokumentů ze SmlouvaHned.',
    images: ['/og-image.png'],
  },
};

type FaqGroup = {
  title: string;
  items: FaqItem[];
};

const FAQ_GROUPS: FaqGroup[] = [
  {
    title: 'Ceny a platba',
    items: [
      {
        question: 'Kolik dokument stojí?',
        answer: FREE_BASIC_DPP
          ? 'Základní DPP je v aktivním experimentu zdarma; rozšířená DPP stojí 199 Kč. U ostatních typů stojí Základní dokument 99 Kč, Rozšířený dokument 199 Kč, tematický balíček 299 Kč' + WORK_ORDER_PACKAGE + ' a personální balíček Zaměstnavatel Start 2026 599 Kč. ' + PRICE_FOOTER
          : 'Základní dokument 99 Kč, Rozšířený dokument s ochrannými klauzulemi 199 Kč, tematický balíček pro pronájem nebo prodej vozidla 299 Kč' + WORK_ORDER_PACKAGE + ' a personální balíček Zaměstnavatel Start 2026 za 599 Kč. ' + PRICE_FOOTER,
      },
      {
        question: 'Jak probíhá platba?',
        answer:
          'Platby zpracovává Stripe — podporuje platební karty (Visa, Mastercard, American Express), Apple Pay i Google Pay. Platební údaje se na naše servery nikdy nedostanou.',
      },
      {
        question: 'Mohu dostat fakturu?',
        answer:
          'Ano. Nakupujete-li na firmu, vyplňte na platební stránce Stripe nepovinná pole IČO a název firmy. Po platbě obdržíte e-mailem potvrzení o zaplacení; doklad s firemními údaji vystavíme na požádání — stačí napsat na info@smlouvahned.cz e-mail použitý při objednávce. Provozovatel není plátcem DPH, doklad proto DPH neobsahuje.',
      },
      {
        question: 'Vrácení peněz?',
        answer:
          'Pokud generátor nefunguje technicky nebo dokument neobdržíte, vrátíme peníze v plné výši do 14 dnů. Jako spotřebitel můžete od online nákupu digitálního obsahu zpravidla odstoupit do 14 dnů. Při dřívějším zpřístupnění právo zaniká jen tehdy, pokud jste se zpřístupněním předem výslovně souhlasili, vzali na vědomí zánik tohoto práva a dostali příslušné potvrzení, například e-mailem (§ 1824a a § 1837 písm. l) občanského zákoníku). Práva z vadného plnění tím nejsou dotčena.',
      },
    ],
  },
  {
    title: 'Právní platnost a použití',
    items: [
      {
        question: 'Jsou dokumenty právně platné?',
        answer:
          'Výstup je připravený k závěrečné kontrole a podpisu na základě údajů, které zadáte, a používá ustanovení určená pro zvolený typ dokumentu. Platnost a právní účinky konkrétní smlouvy vždy závisejí také na jejím obsahu, okolnostech uzavření, oprávnění stran a splnění požadavků právních předpisů. U nestandardní nebo sporné situace doporučujeme individuální právní posouzení.',
      },
      {
        question: 'Jsou tu šablony aktualizované?',
        answer:
          'Ano. Šablony jsou udržované pro českou legislativu k roku 2026, včetně aktualizací občanského zákoníku, zákoníku práce a souvisejících předpisů.',
      },
      {
        question: 'Můžu dokument použít opakovaně?',
        answer:
          'Vygenerovaný dokument je váš — můžete ho použít neomezeně pro vlastní potřebu. Každý nový dokument s odlišnými údaji vyžaduje novou objednávku.',
      },
      {
        question: 'Je to náhrada advokáta?',
        answer:
          'Ne. SmlouvaHned je softwarový nástroj pro typické situace. Pro nestandardní případy, vyšší hodnotu transakce, mezinárodní prvek nebo probíhající spor doporučujeme konzultaci s advokátem (seznam na cak.cz).',
      },
      {
        question: 'Čím se liší Základní a Rozšířený dokument?',
        answer:
          'Základní obsahuje povinné strukturální ustanovení. Rozšířený přidává klauzule o smluvních pokutách, podrobnější odpovědnostní ustanovení a sankční mechanismy pro případ nesplnění závazku.',
      },
    ],
  },
  {
    title: 'Technika a doručení',
    items: [
      {
        question: 'Jak rychle dokument obdržím?',
        answer: FREE_BASIC_DPP
          ? 'Základní DPP vygenerujete ihned bez platby a bez registrace; zabezpečený odkaz ke stažení je dostupný 24 hodin. Placené dokumenty obdržíte ihned po dokončení platby, základní na 7 dní a rozšířený nebo tematický balíček na 30 dní.'
          : 'Ihned po dokončení platby. Odkaz ke stažení PDF se zobrazí v prohlížeči a odešle se vám e-mailem. Platnost odkazu: Základní dokument 7 dní, Rozšířený dokument a tematický balíček 30 dní, případně 90 dní s doplňkem archivace.',
      },
      {
        question: 'V jakém formátu je výstup?',
        answer:
          'Standardní PDF (A4) optimalizovaný pro tisk i elektronický podpis. Otevřete ho v každém běžném prohlížeči nebo PDF čtečce.',
      },
      {
        question: 'Můžu dokument elektronicky podepsat?',
        answer:
          'Ano. PDF je kompatibilní se všemi běžnými nástroji elektronického podpisu (Adobe Sign, DocuSign, Signi). Pro vyšší právní jistotu doporučujeme zaručený elektronický podpis nebo úředně ověřený podpis u relevantních typů smluv.',
      },
      {
        question: 'Co když dělám chybu ve formuláři?',
        answer:
          'Před dokončením formuláře se můžete vrátit a opravit jakékoli pole. Výsledné PDF bude obsahovat přesně ty údaje, které jste zadali — proto doporučujeme vše před vygenerováním pečlivě zkontrolovat.',
      },
    ],
  },
  {
    title: 'GDPR a bezpečnost',
    items: [
      {
        question: 'Jak nakládáte s mými údaji?',
        answer: FREE_BASIC_DPP
          ? 'Údaje pro bezplatnou základní DPP jsou v šifrovaném úložišti automaticky smazány po 24 hodinách. U placených dokumentů je doba uložení 7–30 dní, případně 90 dní s doplňkem archivace. Platební údaje zpracovává výhradně Stripe — k vašim kartám nemáme přístup.'
          : 'Údaje jsou uloženy pouze dočasně v šifrovaném úložišti po dobu 7–30 dní podle zakoupeného dokumentu, případně 90 dní s doplňkem archivace, a poté automaticky smazány. Platební údaje zpracovává výhradně Stripe — k vašim kartám nemáme přístup.',
      },
      {
        question: 'Sdílíte data s třetími stranami?',
        answer:
          'Bez vaší výslovné žádosti a souhlasu data ze smlouvy žádnému konkrétnímu partnerovi nepředáváme. Stripe zpracovává pouze platby. Resend obstarává transakční e-maily. Více v zásadách ochrany osobních údajů.',
      },
      {
        question: 'Můžu požádat o smazání dat?',
        answer:
          'Ano, kdykoli. Stačí napsat na info@smlouvahned.cz a údaje smažeme do 30 dnů (článek 17 GDPR — právo na výmaz).',
      },
    ],
  },
];

const allFaqItems = FAQ_GROUPS.flatMap((g) => g.items);

export default function FaqPage() {
  const faq = faqPageSchema(allFaqItems);
  const breadcrumb = breadcrumbSchema([
    { label: 'SmlouvaHned', href: '/' },
    { label: 'Časté dotazy', href: '/faq' },
  ]);

  return (
    <main className="min-h-screen bg-transparent text-slate-200 px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faq) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumb) }}
      />

      <div className="mx-auto max-w-3xl">
        <nav className="mb-8 text-xs text-slate-400" aria-label="Breadcrumb">
          <Link href="/" className="transition hover:text-[#e8d092]">
            SmlouvaHned
          </Link>
          <span className="mx-2 text-slate-500">›</span>
          <span className="text-slate-400">Časté dotazy</span>
        </nav>

        <header className="mb-12">
          <div className="site-kicker mb-3">
            FAQ
          </div>
          <h1 className="mb-4 font-serif text-4xl font-semibold tracking-tight text-[#f4ecd6] [text-wrap:balance] md:text-5xl">
            Časté dotazy 2026
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-300 [text-wrap:pretty]">
            Odpovědi na nejčastější otázky o SmlouvaHned — ceny, právní platnost, technika i GDPR.
            Obsah je aktuální pro rok 2026. Všechny ceny přehledně najdete v{' '}
            <Link href="/cenik" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">
              ceníku
            </Link>.
            Pokud nenajdete odpověď, napište na{' '}
            <a href="mailto:info@smlouvahned.cz" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">
              info@smlouvahned.cz
            </a>.
          </p>
        </header>

        <div className="space-y-10">
          {FAQ_GROUPS.map((group) => (
            <section key={group.title}>
              <h2 className="mb-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e3c57d]">
                {group.title}
              </h2>
              <div className="space-y-2">
                {group.items.map((item) => (
                  <details
                    key={item.question}
                    className="group lg-card lg-interactive rounded-2xl border border-white/[0.1] p-5 open:border-white/[0.16]"
                  >
                    <summary className="flex cursor-pointer items-start justify-between gap-4 list-none">
                      <span className="text-base font-semibold text-[#f4ecd6]">{item.question}</span>
                      <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-[#c9a852]/30 text-[#e3c57d] transition-transform duration-300 group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-4 text-sm leading-7 text-slate-300 [text-wrap:pretty]">{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-3xl border border-[#c9a852]/20 bg-[linear-gradient(160deg,rgba(232,208,146,0.08),rgba(255,255,255,0.02))] p-8 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_18px_44px_-20px_rgba(0,0,0,0.65)]">
          <h2 className="mb-3 font-serif text-2xl font-semibold tracking-tight text-[#f4ecd6]">
            Nenašli jste odpověď?
          </h2>
          <p className="mx-auto mb-6 max-w-sm text-sm leading-7 text-slate-300">
            Napište nám — odpovídáme zpravidla do 2 pracovních dnů.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/kontakt"
              className="site-button-primary justify-center"
            >
              Kontakt →
            </Link>
            <Link
              href="/"
              className="site-button-secondary justify-center"
            >
              Vybrat dokument
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
