import type { Metadata } from 'next';
import { getLegalHreflangLanguages } from '@/lib/i18n/expat-hreflang';
import LegalLayout, {
  legalHeading,
  legalNote,
  legalRow,
  legalSection,
  type LegalTocItem,
} from '@/app/components/legal/LegalLayout';
import {
  BASIC_ARCHIVE_DAYS,
  COMPLETE_ARCHIVE_DAYS,
  PRICING_TIER_CONFIG,
} from '@/lib/pricing';
import { isThematicPackageAvailable, THEMATIC_PACKAGE_CONFIG } from '@/lib/packages';
import { CHECKOUT_ADDON_CONFIG } from '@/lib/checkout-addons';
import { CHECKOUT_TERMS_VERSION } from '@/lib/checkout-authorization';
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

const TOC: readonly LegalTocItem[] = [
  { id: 'charakter-sluzby', label: 'Charakter služby' },
  { id: 'provozovatel', label: '01. Provozovatel a identifikační údaje' },
  { id: 'predmet-sluzby', label: '02. Předmět služby' },
  { id: 'objednavka', label: '03. Uzavření smlouvy a objednávka' },
  { id: 'ceny', label: '04. Ceny a platební podmínky' },
  { id: 'dostupnost', label: '05. Dostupnost dokumentu ke stažení' },
  { id: 'odpovednost', label: '06. Odpovědnost poskytovatele' },
  { id: 'reklamace', label: '07. Reklamace a stížnosti' },
  ...(isFeatureEnabled('caseEngine') ? [{ id: 'moje-zakazka', label: '07a. Moje zakázka — pokračování případu' }] : []),
  { id: 'dusevni-vlastnictvi', label: '08. Duševní vlastnictví' },
  { id: 'zaverecna-ustanoveni', label: '09. Závěrečná ustanovení' },
];

export default function TermsPage() {
  return (
    <LegalLayout
      title="Obchodní podmínky"
      version={`Verze ${CHECKOUT_TERMS_VERSION} • SmlouvaHned.cz`}
      tocLabel="Obsah"
      toc={TOC}
      footerText="Karel Zdeněk · IČO 23660295 · SmlouvaHned.cz © 2026"
      homeHref="/"
      homeLabel="Zpět na úvodní stránku"
    >
      <section id="charakter-sluzby" className={legalSection}>
        <h2 className={legalHeading}>Charakter služby</h2>
        <p>
          SmlouvaHned.cz je <strong>automatizovaný softwarový nástroj</strong> (SaaS) pro tvorbu standardizovaných smluvních dokumentů. Provozovatelem je fyzická osoba — podnikatel Karel Zdeněk (IČO 23660295). Platforma není advokátní kanceláří a neposkytuje právní služby ve smyslu zákona č. 85/1996 Sb., o advokacii. Pro složité, sporné nebo nestandardní situace doporučujeme konzultaci s advokátem (seznam na <a href="https://www.cak.cz" target="_blank" rel="noopener noreferrer" className="link-gold-elegant">cak.cz</a>).
        </p>
      </section>

      <section id="provozovatel" className={legalSection}>
        <h2 className={legalHeading}>
          01. Provozovatel a identifikační údaje
        </h2>
        <p>
          Provozovatelem webu, prodávajícím a poskytovatelem služby je <strong>Karel Zdeněk</strong>, IČO 23660295, s místem podnikání Plzeňská 189, 345 61 Staňkov, kontaktní e-mail: <a href="mailto:info@smlouvahned.cz" className="link-gold-elegant">info@smlouvahned.cz</a>. Web SmlouvaHned.cz je obchodní označení online platformy provozované touto osobou.
        </p>
        <div className="mt-4 [&>p]:!mt-1">
          <p><strong>Provozovatel:</strong> Karel Zdeněk</p>
          <p><strong>IČO:</strong> 23660295</p>
          <p><strong>Místo podnikání:</strong> Plzeňská 189, 345 61 Staňkov</p>
          <p><strong>Obchodní označení platformy:</strong> SmlouvaHned.cz</p>
          <p><strong>Kontaktní e-mail:</strong> <a href="mailto:info@smlouvahned.cz" className="link-gold-elegant">info@smlouvahned.cz</a></p>
        </div>
        <p className={legalNote}>
          Tyto obchodní podmínky (dále jen „OP“) upravují práva a povinnosti mezi Poskytovatelem (Karel Zdeněk, IČO 23660295, dále jen „Poskytovatel“) a uživatelem (dále jen „Zákazník“).
        </p>
      </section>

      <section id="predmet-sluzby" className={legalSection}>
        <h2 className={legalHeading}>
          02. Předmět služby
        </h2>
        <p>
          Předmětem služby je umožnění Zákazníkovi sestavit strukturovaný smluvní dokument na základě údajů vložených do online formuláře. Platforma funguje jako softwarový nástroj (SaaS) pro automatizovanou tvorbu standardizovaných dokumentů — neposkytuje právní poradenství ani právní zastoupení. Výstupem je soubor ve formátu PDF a, pokud si jej Zákazník objedná, také editovatelný DOCX nebo související příloha či checklist, určené k závěrečné kontrole a podpisu.
        </p>
        <p>
          Aktuálně dostupné typy dokumentů: Nájemní smlouva, Podnájemní smlouva, Kupní smlouva, Kupní smlouva na vozidlo, Darovací smlouva, Smlouva o dílo, Smlouva o zápůjčce, Smlouva o mlčenlivosti (NDA), Pracovní smlouva, Dohoda o provedení práce (DPP), Smlouva o poskytování služeb, Smlouva o spolupráci, Plná moc, Uznání dluhu.
        </p>
        <p className={legalNote}>
          PDF lze otevřít v běžné aktuální čtečce PDF a vytisknout na formát A4. Volitelný DOCX je určen pro aktuální Microsoft Word, LibreOffice nebo jiný editor podporující formát Office Open XML; vzhled se může mezi editory nepatrně lišit. Soubory nejsou chráněny DRM a k jejich použití není potřeba účet ani předplatné.
        </p>
        <p className={legalNote}>
          Zákaznický účet je dobrovolná doplňková funkce. Umožňuje přihlášení uživatelským jménem nebo e-mailem a heslem, správu profilu a po ověření e-mailu bezpečné propojení s dokumenty a případy vedenými pod stejnou adresou. Uživatel odpovídá za utajení přihlašovacích údajů a nesmí účet zpřístupnit třetí osobě. Účet lze kdykoli smazat; smazání účtu samo o sobě nemaže samostatné objednávky a případy, které se řídí vlastní dobou dostupnosti a retence. Původní přístup přes bezpečný e-mailový odkaz zůstává dostupný i bez účtu.
        </p>
      </section>

      <section id="objednavka" className={legalSection}>
        <h2 className={legalHeading}>
          03. Uzavření smlouvy a objednávka
        </h2>
        <p>
          Smlouva mezi Poskytovatelem a Zákazníkem vzniká dokončením objednávky — tj. vyplněním formuláře a úspěšným provedením platby. Zákazník bere na vědomí, že vložené údaje musí být pravdivé a úplné.
        </p>
        {FREE_BASIC_DPP ? (
          <p>
            U aktuálně označené bezplatné základní DPP vzniká smluvní vztah potvrzením podmínek a požadavku na okamžité vytvoření dokumentu; platební krok se neprovádí. Bezplatnost se vztahuje pouze na základní PDF, ne na rozšířenou variantu, DOCX, doplňky ani tematické balíčky.
          </p>
        ) : null}
        <p>
          Zákazník je povinen zkontrolovat vygenerovaný dokument před jeho použitím. Poskytovatel neodpovídá za škody vzniklé chybným vyplněním formuláře.
        </p>
      </section>

      <section id="ceny" className={legalSection}>
        <h2 className={legalHeading}>
          04. Ceny a platební podmínky
        </h2>
        <div className="rows mt-4">
          <div className={legalRow}><span>{PRICING_TIER_CONFIG.basic.title}</span><span className="shrink-0 text-right font-medium tabular-nums text-cream">{PRICING_TIER_CONFIG.basic.priceLabel}</span></div>
          <div className={legalRow}><span>{PRICING_TIER_CONFIG.complete.title}</span><span className="shrink-0 text-right font-medium tabular-nums text-cream">{PRICING_TIER_CONFIG.complete.priceLabel}</span></div>
          {FREE_BASIC_DPP ? (
            <div className={legalRow}><span>Základní DPP v aktivním experimentu</span><span className="shrink-0 text-right font-medium tabular-nums text-cream">0 Kč</span></div>
          ) : null}
          <div className={legalRow}><span>Tematický balíček</span><span className="shrink-0 text-right font-medium tabular-nums text-cream">{THEMATIC_PACKAGE_CONFIG.landlord.priceLabel}</span></div>
          <div className={legalRow}><span>Zaměstnavatel Start 2026</span><span className="shrink-0 text-right font-medium tabular-nums text-cream">{THEMATIC_PACKAGE_CONFIG.employer_start.priceLabel}</span></div>
          {/* Ceník musí odpovídat tomu, co si zákazník může skutečně koupit,
              proto se položka objeví teprve s dostupností balíčku. */}
          {isThematicPackageAvailable('work_order') && (
            <div className={legalRow}><span>{THEMATIC_PACKAGE_CONFIG.work_order.title}</span><span className="shrink-0 text-right font-medium tabular-nums text-cream">{THEMATIC_PACKAGE_CONFIG.work_order.priceLabel}</span></div>
          )}
          {isFeatureEnabled('caseEngine') && (
            <div className={legalRow}><span>Navazující dokument v Moje zakázka (mimo balíček Zakázka Plus)</span><span className="shrink-0 text-right font-medium tabular-nums text-cream">{CASE_DOCUMENT_PRICE_LABEL}</span></div>
          )}
        </div>
        <h3 className="mt-8 text-base">Volitelné doplňky v checkoutu</h3>
        <div className="rows mt-2">
          {Object.values(CHECKOUT_ADDON_CONFIG).map((addon) => (
            <div key={addon.key} className={legalRow}>
              <span>{addon.title}</span>
              <span className="shrink-0 text-right font-medium tabular-nums text-cream">{addon.priceLabel}</span>
            </div>
          ))}
        </div>
        <p className={legalNote}>
          Poskytovatel není plátcem DPH. Uvedené ceny jsou konečné.
        </p>
        <p>
          Platba probíhá prostřednictvím zabezpečené platební brány <strong>Stripe</strong> (kartou). Ihned po potvrzení platby je Zákazníkovi zpřístupněn odkaz ke stažení dokumentu na stránce a zaslán na povinně uvedený doručovací e-mail.
        </p>
        <div id="odstoupeni" className="mt-6 scroll-mt-20 border-l-2 border-gold pl-4 lg:scroll-mt-8">
          <strong>Digitální obsah a právo na odstoupení:</strong> Předmětem plnění je digitální obsah (vygenerovaný PDF, případně DOCX dokument) doručovaný ihned po potvrzení platby. V souladu s § 1837 písm. l) OZ zákazník před dokončením objednávky výslovně potvrzuje, že souhlasí s okamžitým zahájením plnění, a bere na vědomí, že úplným dodáním digitálního obsahu ztrácí právo na odstoupení od smlouvy ve lhůtě 14 dnů dle § 1829 OZ. Čas a verze tohoto potvrzení se evidují u objednávky a zákazník je obdrží v potvrzovacím e-mailu na trvalém nosiči. Bez předchozího výslovného souhlasu, poučení a tohoto potvrzení právo na odstoupení nezaniká.
        </div>
        <p>
          Dokud spotřebiteli právo na odstoupení trvá, může od smlouvy odstoupit jakýmkoli jednoznačným prohlášením, například e-mailem na <a href="mailto:info@smlouvahned.cz" className="link-gold-elegant">info@smlouvahned.cz</a>. Poskytovatel vrátí přijaté peníze bez zbytečného odkladu, nejpozději do 14 dnů od odstoupení, stejným způsobem, jakým je přijal. Spotřebitel může použít tento vzorový formulář, není to však povinné:
        </p>
        <p className={legalNote}>
          <strong>Oznámení o odstoupení od smlouvy.</strong> Adresát: Karel Zdeněk, Plzeňská 189, 345 61 Staňkov, info@smlouvahned.cz. Oznamuji, že tímto odstupuji od smlouvy o poskytnutí digitálního obsahu: (název dokumentu nebo číslo objednávky). Datum objednání: (…). Jméno a příjmení spotřebitele: (…). Adresa spotřebitele: (…). Datum: (…). Podpis spotřebitele: (jen v listinné podobě).
        </p>
      </section>

      <section id="dostupnost" className={legalSection}>
        <h2 className={legalHeading}>
          05. Dostupnost dokumentu ke stažení
        </h2>
        <p>
          Odkaz ke stažení dokumentu a objednaných doplňků je aktivní po dobu <strong>{BASIC_ARCHIVE_DAYS} dní</strong> ({PRICING_TIER_CONFIG.basic.title}) nebo <strong>{COMPLETE_ARCHIVE_DAYS} dní</strong> ({PRICING_TIER_CONFIG.complete.title} a tematický balíček) od okamžiku zaplacení. Pokud si Zákazník zakoupí doplněk Dostupnost 90 dní, je odkaz dostupný <strong>90 dní</strong> od zaplacení. Po uplynutí této doby může být dokument nedostupný z důvodu automatického mazání dočasného úložiště. Zákazníkovi doporučujeme dokument ihned po stažení uložit na bezpečném místě. V případě problémů nás kontaktujte na <a href="mailto:info@smlouvahned.cz" className="link-gold-elegant">info@smlouvahned.cz</a>.
        </p>
        {FREE_BASIC_DPP ? (
          <p>
            Bezplatná základní DPP je po vytvoření dostupná přes jednorázově předaný zabezpečený token nejdéle 24 hodin. Není ukládána do zákaznické zóny ani zasílána e-mailem; zákazník ji má stáhnout a bezpečně uložit bezprostředně po vytvoření.
          </p>
        ) : null}
      </section>

      <section id="odpovednost" className={legalSection}>
        <h2 className={legalHeading}>
          06. Odpovědnost poskytovatele
        </h2>
        <p>
          Zákazník nese plnou odpovědnost za správnost a pravdivost údajů vložených do formuláře. Poskytovatel neodpovídá za škody vzniklé chybným vyplněním nebo nevhodným použitím vygenerovaného dokumentu v rozporu s platnými zákony.
        </p>
        <p>
          Šablony jsou navrženy pro typické standardní situace a nemusí být vhodné pro atypické nebo sporné případy. Poskytovatel neposkytuje právní poradenství ani právní zastoupení.
        </p>
        <p>
          Je-li Zákazník podnikatelem, je celková odpovědnost Poskytovatele za škodu vzniklou Zákazníkovi v souvislosti s jednou objednávkou omezena částkou skutečně zaplacenou Zákazníkem za tuto objednávku. Toto omezení se neuplatní u újmy způsobené úmyslně nebo z hrubé nedbalosti, u újmy na přirozených právech člověka ani tam, kde je vylučuje zákon. Práva Zákazníka, který je spotřebitelem, na náhradu újmy a z vadného plnění tím nejsou omezena.
        </p>
      </section>

      <section id="reklamace" className={legalSection}>
        <h2 className={legalHeading}>
          07. Reklamace a stížnosti
        </h2>
        <p>
          Reklamaci nebo stížnost podávejte na <a href="mailto:info@smlouvahned.cz" className="link-gold-elegant">info@smlouvahned.cz</a>. Reklamaci vyřídíme v přiměřené době, nejpozději do 30 dnů od jejího doručení.
        </p>
        <p>
          Za vady digitálního obsahu odpovídáme spotřebiteli podle § 2389a a násl. OZ. Spotřebitel může vytknout vadu, která se projeví do dvou let od zpřístupnění dokumentu, a požadovat její odstranění, ledaže je to nemožné nebo nepřiměřeně nákladné. Pokud vadu neodstraníme, projeví se znovu nebo je podstatným porušením smlouvy, může požadovat přiměřenou slevu nebo od smlouvy odstoupit; pro nevýznamnou vadu odstoupit nelze.
        </p>
        <p>
          Reklamaci lze uplatnit zejména v případě, kdy vygenerovaný dokument neodpovídá zadaným údajům (technická chyba systému). Reklamace se nevztahuje na nevhodné použití dokumentu nebo chyby vzniklé nesprávným vyplněním ze strany Zákazníka.
        </p>
        <p>
          Zákazník je oprávněn obrátit se na <strong>Českou obchodní inspekci (ČOI)</strong> jako subjekt mimosoudního řešení spotřebitelských sporů. Návrh na mimosoudní řešení sporu lze podat na adrese:{' '}
          <a href="https://adr.coi.cz" target="_blank" rel="noopener noreferrer" className="link-gold-elegant">adr.coi.cz</a>.
        </p>
        <p>
          Evropská platforma pro online řešení spotřebitelských sporů (ODR) byla k 20. červenci 2025 ukončena. Pro mimosoudní řešení spotřebitelského sporu proto použijte výše uvedený portál České obchodní inspekce.
        </p>
      </section>

      {isFeatureEnabled('caseEngine') ? (
        <section id="moje-zakazka" className={legalSection}>
          <h2 className={legalHeading}>
            07a. Moje zakázka — pokračování případu
          </h2>
          <p>
            Po zaplacení smlouvy o dílo může Zákazník bezplatně založit „zakázku“: přehled s termínem, fází, úkoly, historií a volitelnými e-mailovými připomínkami termínu (30, 14, 7 dní a 1 den před termínem). Připomínky jsou funkční upozornění k zakázce Zákazníka, nikoli obchodní sdělení; lze je kdykoli vypnout. Založení zakázky nevyžaduje registraci — přístup je vázán na návratový odkaz zaslaný na doručovací e-mail objednávky. Odkaz platí 30 dní; Zákazník jej může kdykoli zneplatnit a zakázku smazat nebo exportovat.
          </p>
          <p>
            V zakázce lze vytvářet navazující dokumenty (předávací protokol k dílu, změnový list, potvrzení víceprací, zápis o vadách, oznámení vad a výzva k jejich odstranění) z údajů, které Zákazník doplní. U zakázek založených z balíčku Zakázka Plus jsou tyto dokumenty zahrnuty v ceně balíčku; jinak stojí každý dokument {CASE_DOCUMENT_PRICE_LABEL} a jde o digitální obsah podle čl. 04 (výslovný souhlas s okamžitým dodáním, ztráta práva na odstoupení úplným dodáním za podmínek uvedených tamtéž). Dokument je dostupný ke stažení po dobu trvání zakázky.
          </p>
          <p className={legalNote}>
            Zakázka bez aktivity se automaticky maže 12 měsíců od poslední změny, uzavřená zakázka 6 měsíců od uzavření (pevný termín); rozpracovaný nezaplacený navazující dokument se po 30 dnech od vytvoření přestane zobrazovat a nejpozději následující den je automaticky odstraněn. Zaplacený navazující dokument je neměnný: pozdější změna termínu nebo názvu zakázky jej neovlivní. Do zakázky se nekopíruje obsah smlouvy, kontaktní údaje protistrany ani identifikátor platby. Poskytovatel neodpovídá za dodržení termínů Zákazníkem; připomínky jsou pomocný nástroj, nikoli právní služba.
          </p>
        </section>
      ) : null}

      <section id="dusevni-vlastnictvi" className={legalSection}>
        <h2 className={legalHeading}>
          08. Duševní vlastnictví
        </h2>
        <p>
          Vygenerovaný dokument je ve vlastnictví Zákazníka a může jej použít pro osobní i podnikatelské účely. Šablony, software a vizuální design platformy SmlouvaHned jsou duševním vlastnictvím Poskytovatele a nesmí být kopírovány ani distribuovány bez souhlasu.
        </p>
      </section>

      <section id="zaverecna-ustanoveni" className={legalSection}>
        <h2 className={legalHeading}>
          09. Závěrečná ustanovení
        </h2>
        <p>
          Tyto OP se řídí právním řádem České republiky. Případné spory budou řešeny věcně a místně příslušným soudem.
        </p>
        <p>
          Poskytovatel je oprávněn OP jednostranně měnit. O podstatných změnách informuje zákazníky — spotřebitele zveřejněním aktualizované verze na tomto místě a zasláním informace na e-mailovou adresu zadanou při objednávce, a to nejméně 14 dní před nabytím účinnosti změny. Změna OP nemá vliv na objednávky dokončené před její účinností. Aktuální znění OP je vždy dostupné na smlouvahned.cz/obchodni-podminky.
        </p>
      </section>
    </LegalLayout>
  );
}


