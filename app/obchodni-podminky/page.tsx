import type { Metadata } from 'next';
import { getLegalHreflangLanguages } from '@/lib/i18n/expat-hreflang';
import Link from 'next/link';
import {
  BASIC_ARCHIVE_DAYS,
  COMPLETE_ARCHIVE_DAYS,
  PRICING_TIER_CONFIG,
} from '@/lib/pricing';
import { isThematicPackageAvailable, THEMATIC_PACKAGE_CONFIG } from '@/lib/packages';
import { CHECKOUT_ADDON_CONFIG } from '@/lib/checkout-addons';
import { SITE_URL } from '@/lib/seo/site';
import { getMonetizationPolicy } from '@/lib/monetization-policy';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { CASE_DOCUMENT_PRICE_LABEL } from '@/lib/cases/documents';

const canonicalUrl = `${SITE_URL}/obchodni-podminky`;
const FREE_BASIC_DPP = getMonetizationPolicy('dpp', 'cs').mode === 'free_experiment';

export const metadata: Metadata = {
  title: 'Obchodní podmínky',
  description: 'Obchodní podmínky platné pro využívání automatizované platformy SmlouvaHned.cz pro tvorbu standardizovaných smluvních dokumentů.',
  alternates: {
    canonical: canonicalUrl,
    languages: getLegalHreflangLanguages('terms'),
  },
  openGraph: {
    title: 'Obchodní podmínky',
    description: 'Obchodní podmínky platformy SmlouvaHned.cz pro tvorbu standardizovaných smluvních dokumentů.',
    url: canonicalUrl,
    siteName: 'SmlouvaHned',
    type: 'website',
    locale: 'cs_CZ',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'SmlouvaHned - obchodni podminky' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Obchodní podmínky | SmlouvaHned',
    description: 'Pravidla objednávky, platby, dostupnosti dokumentů a reklamací na SmlouvaHned.cz.',
    images: ['/og-image.png'],
  },
};

export default function TermsPage() {
  return (
    <main className="relative min-h-screen bg-transparent px-6 py-16 font-sans text-slate-300">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(201,168,82,0.07),transparent_70%)]" />

      <div className="max-w-3xl mx-auto relative z-10">
        <div className="mb-3">
          <Link href="/" className="lg-chip transition hover:border-[#e8d092]/40 hover:text-[#e8d092]">
            ← SmlouvaHned
          </Link>
        </div>

        <h1 className="mb-3 mt-6 font-serif text-4xl font-semibold tracking-tight text-[#f4ecd6] [text-wrap:balance] md:text-5xl">
          Obchodní <span className="text-[#e8d092]">podmínky</span>
        </h1>
        <p className="mb-10 text-[11px] font-semibold uppercase tracking-[0.2em] tabular-nums text-slate-400">
          Verze 2026-09-18 • SmlouvaHned.cz
        </p>

        <div className="space-y-5 text-[15px] leading-7">

          <section className="lg-card rounded-3xl border border-[#c9a852]/20 p-6 sm:p-8">
            <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e3c57d]">Charakter služby</div>
            <p className="text-[15px] leading-7 text-slate-300">
              SmlouvaHned.cz je <strong className="text-white">automatizovaný softwarový nástroj</strong> (SaaS) pro tvorbu standardizovaných smluvních dokumentů. Provozovatelem je fyzická osoba — podnikatel Karel Zdeněk (IČO 23660295). Platforma není advokátní kanceláří a neposkytuje právní služby ve smyslu zákona č. 85/1996 Sb., o advokacii. Pro složité, sporné nebo nestandardní situace doporučujeme konzultaci s advokátem (seznam na <a href="https://www.cak.cz" target="_blank" rel="noopener noreferrer" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">cak.cz</a>).
            </p>
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              01. Provozovatel a identifikační údaje
            </h2>
            <p className="mb-3 text-slate-300">
              Provozovatelem webu, prodávajícím a poskytovatelem služby je <strong className="text-white">Karel Zdeněk</strong>, IČO 23660295, s místem podnikání Plzeňská 189, 345 61 Staňkov, kontaktní e-mail: <a href="mailto:info@smlouvahned.cz" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">info@smlouvahned.cz</a>. Web SmlouvaHned.cz je obchodní označení online platformy provozované touto osobou.
            </p>
            <div className="space-y-1 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 text-sm">
              <p><strong className="text-white">Provozovatel:</strong> Karel Zdeněk</p>
              <p><strong className="text-white">IČO:</strong> 23660295</p>
              <p><strong className="text-white">Místo podnikání:</strong> Plzeňská 189, 345 61 Staňkov</p>
              <p><strong className="text-white">Obchodní označení platformy:</strong> SmlouvaHned.cz</p>
              <p><strong className="text-white">Kontaktní e-mail:</strong> <a href="mailto:info@smlouvahned.cz" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">info@smlouvahned.cz</a></p>
            </div>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              Tyto obchodní podmínky (dále jen „OP“) upravují práva a povinnosti mezi Poskytovatelem (Karel Zdeněk, IČO 23660295, dále jen „Poskytovatel“) a uživatelem (dále jen „Zákazník“).
            </p>
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              02. Předmět služby
            </h2>
            <p className="mb-3">
              Předmětem služby je umožnění Zákazníkovi sestavit strukturovaný smluvní dokument na základě údajů vložených do online formuláře. Platforma funguje jako softwarový nástroj (SaaS) pro automatizovanou tvorbu standardizovaných dokumentů — neposkytuje právní poradenství ani právní zastoupení. Výstupem je soubor ve formátu PDF a, pokud si jej Zákazník objedná, také editovatelný DOCX nebo související příloha či checklist, určené k závěrečné kontrole a podpisu.
            </p>
            <p>
              Aktuálně dostupné typy dokumentů: Nájemní smlouva, Podnájemní smlouva, Kupní smlouva, Kupní smlouva na vozidlo, Darovací smlouva, Smlouva o dílo, Smlouva o zápůjčce, Smlouva o mlčenlivosti (NDA), Pracovní smlouva, Dohoda o provedení práce (DPP), Smlouva o poskytování služeb, Smlouva o spolupráci, Plná moc, Uznání dluhu.
            </p>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              PDF lze otevřít v běžné aktuální čtečce PDF a vytisknout na formát A4. Volitelný DOCX je určen pro aktuální Microsoft Word, LibreOffice nebo jiný editor podporující formát Office Open XML; vzhled se může mezi editory nepatrně lišit. Soubory nejsou chráněny DRM a k jejich použití není potřeba účet ani předplatné.
            </p>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              Zákaznický účet je dobrovolná doplňková funkce. Umožňuje přihlášení uživatelským jménem nebo e-mailem a heslem, správu profilu a po ověření e-mailu bezpečné propojení s dokumenty a případy vedenými pod stejnou adresou. Uživatel odpovídá za utajení přihlašovacích údajů a nesmí účet zpřístupnit třetí osobě. Účet lze kdykoli smazat; smazání účtu samo o sobě nemaže samostatné objednávky a případy, které se řídí vlastní dobou dostupnosti a retence. Původní přístup přes bezpečný e-mailový odkaz zůstává dostupný i bez účtu.
            </p>
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              03. Uzavření smlouvy a objednávka
            </h2>
            <p className="mb-3">
              Smlouva mezi Poskytovatelem a Zákazníkem vzniká dokončením objednávky — tj. vyplněním formuláře a úspěšným provedením platby. Zákazník bere na vědomí, že vložené údaje musí být pravdivé a úplné.
            </p>
            {FREE_BASIC_DPP ? (
              <p className="mb-3">
                U aktuálně označené bezplatné základní DPP vzniká smluvní vztah potvrzením podmínek a požadavku na okamžité vytvoření dokumentu; platební krok se neprovádí. Bezplatnost se vztahuje pouze na základní PDF, ne na rozšířenou variantu, DOCX, doplňky ani tematické balíčky.
              </p>
            ) : null}
            <p>
              Zákazník je povinen zkontrolovat vygenerovaný dokument před jeho použitím. Poskytovatel neodpovídá za škody vzniklé chybným vyplněním formuláře.
            </p>
          </section>

          <section id="ceny" className="scroll-mt-24 lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              04. Ceny a platební podmínky
            </h2>
            <div className="mb-3 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-white/[0.025] px-5 py-2 text-sm">
              <div className="flex justify-between gap-4 py-2"><span className="text-slate-400">{PRICING_TIER_CONFIG.basic.title}</span><span className="font-semibold tabular-nums text-slate-100">{PRICING_TIER_CONFIG.basic.priceLabel}</span></div>
              <div className="flex justify-between gap-4 py-2"><span className="text-slate-400">{PRICING_TIER_CONFIG.complete.title}</span><span className="font-semibold tabular-nums text-slate-100">{PRICING_TIER_CONFIG.complete.priceLabel}</span></div>
              {FREE_BASIC_DPP ? (
                <div className="flex justify-between gap-4 py-2"><span className="text-slate-400">Základní DPP v aktivním experimentu</span><span className="font-semibold tabular-nums text-slate-100">0 Kč</span></div>
              ) : null}
              <div className="flex justify-between gap-4 py-2"><span className="text-slate-400">Tematický balíček</span><span className="font-semibold tabular-nums text-slate-100">{THEMATIC_PACKAGE_CONFIG.landlord.priceLabel}</span></div>
              <div className="flex justify-between gap-4 py-2"><span className="text-slate-400">Zaměstnavatel Start 2026</span><span className="font-semibold tabular-nums text-slate-100">{THEMATIC_PACKAGE_CONFIG.employer_start.priceLabel}</span></div>
              {/* Ceník musí odpovídat tomu, co si zákazník může skutečně koupit,
                  proto se položka objeví teprve s dostupností balíčku. */}
              {isThematicPackageAvailable('work_order') && (
                <div className="flex justify-between gap-4 py-2"><span className="text-slate-400">{THEMATIC_PACKAGE_CONFIG.work_order.title}</span><span className="font-semibold tabular-nums text-slate-100">{THEMATIC_PACKAGE_CONFIG.work_order.priceLabel}</span></div>
              )}
              {isFeatureEnabled('caseEngine') && (
                <div className="flex justify-between gap-4 py-2"><span className="text-slate-400">Navazující dokument v Moje zakázka (mimo balíček Zakázka Plus)</span><span className="font-semibold tabular-nums text-slate-100">{CASE_DOCUMENT_PRICE_LABEL}</span></div>
              )}
            </div>
            <div className="mb-3 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-white/[0.025] px-5 py-2 text-sm">
              <p className="pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Volitelné doplňky v checkoutu</p>
              {Object.values(CHECKOUT_ADDON_CONFIG).map((addon) => (
                <div key={addon.key} className="flex justify-between gap-4 py-2">
                  <span className="text-slate-400">{addon.title}</span>
                  <span className="font-semibold tabular-nums text-slate-100">{addon.priceLabel}</span>
                </div>
              ))}
            </div>
            <p className="mb-3 text-xs text-slate-400">
              Poskytovatel není plátcem DPH. Uvedené ceny jsou konečné.
            </p>
            <p className="mb-3">
              Platba probíhá prostřednictvím zabezpečené platební brány <strong className="text-white">Stripe</strong> (kartou). Ihned po potvrzení platby je Zákazníkovi zpřístupněn odkaz ke stažení dokumentu na stránce a zaslán na povinně uvedený doručovací e-mail.
            </p>
            <div id="odstoupeni" className="scroll-mt-24 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-4 text-xs leading-6 text-slate-300">
              <strong className="text-white">Digitální obsah a právo na odstoupení:</strong> Předmětem plnění je digitální obsah (vygenerovaný PDF, případně DOCX dokument) doručovaný ihned po potvrzení platby. V souladu s § 1837 písm. l) OZ zákazník před dokončením objednávky výslovně potvrzuje, že souhlasí s okamžitým zahájením plnění, a bere na vědomí, že úplným dodáním digitálního obsahu ztrácí právo na odstoupení od smlouvy ve lhůtě 14 dnů dle § 1829 OZ. Čas a verze tohoto potvrzení se evidují u objednávky a zákazník je obdrží v potvrzovacím e-mailu na trvalém nosiči.
            </div>
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              05. Dostupnost dokumentu ke stažení
            </h2>
            <p>
              Odkaz ke stažení dokumentu a objednaných doplňků je aktivní po dobu <strong className="text-white">{BASIC_ARCHIVE_DAYS} dní</strong> ({PRICING_TIER_CONFIG.basic.title}) nebo <strong className="text-white">{COMPLETE_ARCHIVE_DAYS} dní</strong> ({PRICING_TIER_CONFIG.complete.title} a tematický balíček) od okamžiku zaplacení. Pokud si Zákazník zakoupí doplněk Dostupnost 90 dní, je odkaz dostupný <strong className="text-white">90 dní</strong> od zaplacení. Po uplynutí této doby může být dokument nedostupný z důvodu automatického mazání dočasného úložiště. Zákazníkovi doporučujeme dokument ihned po stažení uložit na bezpečném místě. V případě problémů nás kontaktujte na <a href="mailto:info@smlouvahned.cz" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">info@smlouvahned.cz</a>.
            </p>
            {FREE_BASIC_DPP ? (
              <p className="mt-3">
                Bezplatná základní DPP je po vytvoření dostupná přes jednorázově předaný zabezpečený token nejdéle 24 hodin. Není ukládána do zákaznické zóny ani zasílána e-mailem; zákazník ji má stáhnout a bezpečně uložit bezprostředně po vytvoření.
              </p>
            ) : null}
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              06. Odpovědnost poskytovatele
            </h2>
            <p className="mb-3">
              Zákazník nese plnou odpovědnost za správnost a pravdivost údajů vložených do formuláře. Poskytovatel neodpovídá za škody vzniklé chybným vyplněním nebo nevhodným použitím vygenerovaného dokumentu v rozporu s platnými zákony.
            </p>
            <p className="mb-3">
              Šablony jsou navrženy pro typické standardní situace a nemusí být vhodné pro atypické nebo sporné případy. Poskytovatel neposkytuje právní poradenství ani právní zastoupení.
            </p>
            <p>
              Celková odpovědnost Poskytovatele za škodu vzniklou Zákazníkovi v souvislosti s jednou objednávkou je omezena částkou skutečně zaplacenou Zákazníkem za tuto objednávku, nestanoví-li kogentní právní úprava jinak. Toto omezení se neuplatní v případě úmyslu nebo hrubé nedbalosti Poskytovatele.
            </p>
          </section>

          <section id="reklamace" className="scroll-mt-24 lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              07. Reklamace a stížnosti
            </h2>
            <p className="mb-3">
              Reklamaci nebo stížnost podávejte na <a href="mailto:info@smlouvahned.cz" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">info@smlouvahned.cz</a>. Reklamaci vyřídíme do 30 dnů od jejího doručení.
            </p>
            <p className="mb-3">
              Reklamaci lze uplatnit zejména v případě, kdy vygenerovaný dokument neodpovídá zadaným údajům (technická chyba systému). Reklamace se nevztahuje na nevhodné použití dokumentu nebo chyby vzniklé nesprávným vyplněním ze strany Zákazníka.
            </p>
            <p className="mb-3">
              Zákazník je oprávněn obrátit se na <strong className="text-white">Českou obchodní inspekci (ČOI)</strong> jako subjekt mimosoudního řešení spotřebitelských sporů. Návrh na mimosoudní řešení sporu lze podat na adrese:{' '}
              <a href="https://adr.coi.cz" target="_blank" rel="noopener noreferrer" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">adr.coi.cz</a>.
            </p>
            <p className="mb-3">
              Evropská platforma pro online řešení spotřebitelských sporů (ODR) byla k 20. červenci 2025 ukončena. Pro mimosoudní řešení spotřebitelského sporu proto použijte výše uvedený portál České obchodní inspekce.
            </p>
          </section>

          {isFeatureEnabled('caseEngine') ? (
            <section>
              <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
                07a. Moje zakázka — pokračování případu
              </h2>
              <p className="mb-3">
                Po zaplacení smlouvy o dílo může Zákazník bezplatně založit „zakázku“: přehled s termínem, fází, úkoly, historií a volitelnými e-mailovými připomínkami termínu (30, 14, 7 dní a 1 den před termínem). Připomínky jsou funkční upozornění k zakázce Zákazníka, nikoli obchodní sdělení; lze je kdykoli vypnout. Založení zakázky nevyžaduje registraci — přístup je vázán na návratový odkaz zaslaný na doručovací e-mail objednávky. Odkaz platí 30 dní; Zákazník jej může kdykoli zneplatnit a zakázku smazat nebo exportovat.
              </p>
              <p className="mb-3">
                V zakázce lze vytvářet navazující dokumenty (předávací protokol k dílu, změnový list, potvrzení víceprací, zápis o vadách, oznámení vad a výzva k jejich odstranění) z údajů, které Zákazník doplní. U zakázek založených z balíčku Zakázka Plus jsou tyto dokumenty zahrnuty v ceně balíčku; jinak stojí každý dokument {CASE_DOCUMENT_PRICE_LABEL} a jde o digitální obsah podle čl. 04 (výslovný souhlas s okamžitým dodáním, ztráta práva na odstoupení úplným dodáním). Dokument je dostupný ke stažení po dobu trvání zakázky.
              </p>
              <p className="text-xs text-slate-400">
                Zakázka bez aktivity se automaticky maže 12 měsíců od poslední změny, uzavřená zakázka 6 měsíců od uzavření (pevný termín); rozpracovaný nezaplacený navazující dokument se po 30 dnech od vytvoření přestane zobrazovat a nejpozději následující den je automaticky odstraněn. Zaplacený navazující dokument je neměnný: pozdější změna termínu nebo názvu zakázky jej neovlivní. Do zakázky se nekopíruje obsah smlouvy, kontaktní údaje protistrany ani identifikátor platby. Poskytovatel neodpovídá za dodržení termínů Zákazníkem; připomínky jsou pomocný nástroj, nikoli právní služba.
              </p>
            </section>
          ) : null}

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              08. Duševní vlastnictví
            </h2>
            <p>
              Vygenerovaný dokument je ve vlastnictví Zákazníka a může jej použít pro osobní i podnikatelské účely. Šablony, software a vizuální design platformy SmlouvaHned jsou duševním vlastnictvím Poskytovatele a nesmí být kopírovány ani distribuovány bez souhlasu.
            </p>
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              09. Závěrečná ustanovení
            </h2>
            <p className="mb-3">
              Tyto OP se řídí právním řádem České republiky. Případné spory budou řešeny věcně a místně příslušným soudem.
            </p>
            <p>
              Poskytovatel je oprávněn OP jednostranně měnit. O podstatných změnách informuje zákazníky — spotřebitele zveřejněním aktualizované verze na tomto místě a zasláním informace na e-mailovou adresu zadanou při objednávce, a to nejméně 14 dní před nabytím účinnosti změny. Změna OP nemá vliv na objednávky dokončené před její účinností. Aktuální znění OP je vždy dostupné na smlouvahned.cz/obchodni-podminky.
            </p>
          </section>

          <section className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 md:flex-row">
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Karel Zdeněk · IČO 23660295 · SmlouvaHned.cz © 2026</p>
            <Link href="/" className="site-button-secondary justify-center">
              Zpět na úvodní stránku
            </Link>
          </section>

        </div>
      </div>
    </main>
  );
}


