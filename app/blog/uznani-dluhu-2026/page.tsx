import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import Link from 'next/link';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleCta, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';

export const metadata = blogArticlePageMetadata("uznani-dluhu-2026", {
  title: "Uznání dluhu 2026: co musí obsahovat a proč je důležité",
  description: "Průvodce uznáním dluhu pro rok 2026 (§ 2053 OZ). Jak se liší od smlouvy o půjčce, jaké náležitosti musí mít a jak ovlivní promlčecí dobu.",
  keywords: ['uznání dluhu vzor 2026',
    'uznání dluhu náležitosti',
    'uznání dluhu promlčení',
    'uznání dluhu § 2053',
    'uznání závazku',
    'uznání dluhu chyby',],
});

export default function UznaniDluhu2026Page() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="uznani-dluhu-2026" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Uznání dluhu 2026" />
      {/* Article header */}
      <header>
        <h1>
          Uznání dluhu 2026: co musí obsahovat a proč je důležité
        </h1>
        <p className="post-lead">
          Dlužník vám dluží peníze, ale odmítá podepsat novou smlouvu o půjčce? Uznání dluhu je
          rychlé a účinné řešení — potvrzuje existenci závazku, spouští novou promlčecí lhůtu a výrazně
          usnadňuje případné vymáhání. Přečtěte si, co musí uznání dluhu obsahovat a jak ho správně sepsat.
        </p>
        <ArticleMeta
          category="Osobní a finanční"
          readTime="7 min čtení"
          dateTime="2026-04-02"
          dateLabel="2. dubna 2026"
        />
        <ArticleCta title="Potřebujete uznání dluhu?">
          <p>Vytvořte uznání dluhu online — s přesnou výší dluhu, důvodem vzniku a závazkem splácení. PDF ihned.</p>
          <p className="post-cta__action">
            <Link
              href="/uznani-dluhu"
              className="site-button-primary w-full sm:w-auto"
            >
              Vytvořit uznání dluhu
            </Link>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-je-uznani-dluhu', label: 'Co je uznání dluhu a k čemu slouží' },
            { href: '#promIceni', label: 'Jak uznání dluhu ovlivňuje promlčení' },
            { href: '#co-musi-obsahovat', label: 'Co musí uznání dluhu obsahovat' },
            { href: '#vymahani', label: 'Vymáhání dluhu po uznání' },
            { href: '#caste-situace', label: 'Typické situace použití' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby' },
            { href: '#zaver', label: 'Shrnutí' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-je-uznani-dluhu">
        <h2>1. Co je uznání dluhu a k čemu slouží</h2>
        <p>
          Uznání dluhu je jednostranné písemné prohlášení dlužníka, kterým potvrzuje, že existuje
          konkrétní dluh vůči věřiteli. Upraveno je § 2053 občanského zákoníku. Uznání dluhu není
          novou smlouvou — nevzniká jím nový závazek, pouze se potvrzuje (a důkazně upevňuje) ten existující.
        </p>
        <div className="rows">
          <div>
            <p><strong>Co uznání dluhu přináší věřiteli</strong></p>
            <ul>
              <li>Písemný důkaz o existenci závazku</li>
              <li>Nová desetiletá promlčecí lhůta</li>
              <li>Silnější pozice při soudním vymáhání</li>
              <li>Lze sepsat i bez advokáta</li>
            </ul>
          </div>
          <div>
            <p><strong>Kdy ho použít</strong></p>
            <ul>
              <li>Půjčka bez písemné smlouvy</li>
              <li>Dluh z nezaplacené faktury</li>
              <li>Blížící se konec promlčecí lhůty</li>
              <li>Potvrzení zbytku dluhu po částečné úhradě</li>
            </ul>
          </div>
        </div>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="promIceni">
        <h2>2. Jak uznání dluhu ovlivňuje promlčení</h2>
        <p>
          Obecná promlčecí lhůta u peněžitých pohledávek je <strong>3 roky</strong> (§ 629 OZ).
          Po jejím uplynutí může dlužník vznést námitku promlčení a soud pohledávku zamítne.
          Uzná-li dlužník dluh, začíná ode dne uznání běžet nová 10letá promlčecí lhůta. Určí-li v uznání i dobu, do které splní, běží od posledního dne této doby (§ 639 OZ).
        </p>
        <div className="post-note">
          <p><strong>Příklad — proč na načasování záleží</strong></p>
          <ul>
            <li>
              <strong>Rok 1:</strong> Věřitel půjčí 50 000 Kč, dlužník nesplácí. Promlčecí lhůta začíná běžet.
            </li>
            <li>
              <strong>Rok 2,5:</strong> Dlužník podepíše uznání dluhu na 50 000 Kč. Původní 3letá lhůta tím končí.
            </li>
            <li>
              <strong>Výsledek:</strong> Od podpisu uznání dluhu běží nová <strong>10letá</strong> promlčecí lhůta. Věřitel má čas do roku 12,5 od původní půjčky.
            </li>
          </ul>
        </div>
        <p className="post-note">
          <strong>Upozornění:</strong> I promlčený dluh lze uznat: nárok se tím obnoví a běží nová
          promlčecí lhůta (§ 653 OZ). Dlužník k tomu ale nemá povinnost, proto jednejte včas.
        </p>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>3. Co musí uznání dluhu obsahovat</h2>
        <p>
          Zákon (§ 2053 OZ) vyžaduje písemnou formu a podpis dlužníka. V praxi by uznání dluhu mělo obsahovat:
        </p>
        <div className="rows">
          {[
            { t: 'Identifikace dlužníka', d: 'Jméno, příjmení, datum narození, adresa. U firmy: název, IČO, sídlo, zastoupení.' },
            { t: 'Identifikace věřitele', d: 'Jméno, příjmení, datum narození, adresa (nebo IČO). Bez identifikace věřitele je dokument neúplný.' },
            { t: 'Přesná výše dluhu', d: 'Konkrétní částka v Kč. Pokud zbývá jen část dluhu, uveďte původní výši i aktuální zůstatek.' },
            { t: 'Důvod vzniku dluhu', d: 'Z čeho dluh pochází — půjčka ze dne X, nezaplacená faktura č. Y, náhrada škody. Bez důvodu je vymahatelnost slabší.' },
            { t: 'Závazek splatit', d: 'Dlužník výslovně uznává dluh a zavazuje se ho uhradit — ideálně s termínem splacení nebo splátkovým kalendářem.' },
            { t: 'Datum a podpis dlužníka', d: 'Datum podpisu je klíčové pro výpočet nové promlčecí lhůty. Bez podpisu je dokument neplatný.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <p>
          <Link href="/uznani-dluhu" className="link-gold-elegant post-cta__link">
            Vytvořit uznání dluhu s přesnou výší a důvodem
          </Link>
        </p>
      </section>
      {/* ── MID CTA ─────────────────────────────── */}
      <ArticleInlineCta
        title="Blíží se konec promlčecí lhůty?"
        body="Vytvořte uznání dluhu online; jeho podpisem začne běžet nová promlčecí lhůta. Formulář pokryje výši dluhu, důvod vzniku i závazek splatit. PDF ihned k podpisu."
        buttonLabel="Vytvořit uznání dluhu"
        href="/uznani-dluhu"
      />
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="vymahani">
        <h2>4. Vymáhání dluhu po uznání</h2>
        <p>
          Uznání dluhu výrazně zjednodušuje soudní vymáhání. Věřitel nemusí prokazovat, jak dluh
          vznikl — stačí doložit podepsané uznání. Postup vymáhání:
        </p>
        <ol className="rows">
          <li>
            <p><strong>Předsoudní výzva k zaplacení</strong></p>
            <p>Písemná výzva s lhůtou k úhradě. Doporučeně nebo datovou schránkou — doklad o doručení je důležitý pro soud.</p>
          </li>
          <li>
            <p><strong>Návrh na vydání platebního rozkazu</strong></p>
            <p>Rychlý a levný způsob soudního vymáhání — soud vydá platební rozkaz bez ústního jednání. K návrhu přiložte uznání dluhu jako důkaz.</p>
          </li>
          <li>
            <p><strong>Exekuce</strong></p>
            <p>Pravomocný platební rozkaz (nebo rozsudek) je exekuční titul — věřitel může podat návrh na exekuci a vymáhat dluh přes soudního exekutora.</p>
          </li>
        </ol>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="caste-situace">
        <h2>5. Typické situace použití</h2>
        <div className="rows">
          {[
            { t: 'Půjčka přátelům nebo rodině', d: 'Peníze byly půjčeny ústně nebo jen převodem bez smlouvy. Uznání dluhu vytvoří písemný důkaz o existenci a výši závazku — a zabrání sporům o to, zda šlo o dar nebo půjčku.' },
            { t: 'Nezaplacená faktura', d: 'Odběratel fakturu nezaplatil, ale sám e-mailem potvrdil, že dluh uznává. Takový e-mail může být důkazem uznání — lepší je však formální podpis na uznání dluhu.' },
            { t: 'Blížící se promlčení', d: 'Pohledávka je stará 2,5 roku a věřitel chce promlčení předejít. Dlužník podepíše uznání dluhu — začne běžet nová desetiletá promlčecí lhůta.' },
            { t: 'Částečná úhrada dluhu', d: 'Dlužník zaplatil část dluhu. Uznání dluhu potvrdí zůstatek (zbývající výši), aby bylo jasné, co ještě dluží.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
      </section>
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>6. Nejčastější chyby</h2>
        <div className="rows">
          {[
            { n: '1', title: 'Chybí důvod vzniku dluhu', body: 'Uznání dluhu říká pouze „dlužím 50 000 Kč" bez uvedení důvodu. Dlužník pak může namítat, že nevěděl, co podepisuje, nebo zpochybňovat existenci původního závazku. Vždy uveďte, z čeho dluh pochází.' },
            { n: '2', title: 'Ústní uznání dluhu', body: 'Dlužník verbálně přizná, že dluží — svědci to slyšeli. Bez písemné formy uznání dluhu podle § 2053 OZ nevznikají právní účinky uznání, včetně nové promlčecí lhůty. Vždy požadujte písemný dokument s podpisem.' },
            { n: '3', title: 'Podpis bez data', body: 'Uznání dluhu je podepsáno, ale není datováno. Bez data nelze určit, odkdy běží nová promlčecí lhůta. Datum podpisu je klíčový údaj — vždy ho uveďte.' },
            { n: '4', title: 'Čekání příliš dlouho', body: 'Věřitel čeká s uznáním dluhu na „vhodný moment" a mezitím uplyne 3letá promlčecí lhůta. Dlužník vznesl námitku promlčení a pohledávka je nevymahatelná. Jednejte, jakmile je jasné, že dlužník nesplácí.' },
            { n: '5', title: 'Záměna uznání dluhu a nové smlouvy o půjčce', body: 'Věřitel chce uzavřít novou smlouvu, ale dlužník odmítá. Uznání dluhu nevyžaduje souhlas věřitele ani nové ujednání — stačí jednostranný podpis dlužníka. Nepotřebujete novou smlouvu.' },
          ].map(c => (
            <div key={c.n}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </section>
      {/* ── SECTION 7: ZÁVĚR ────────────────────── */}
      <section id="zaver">
        <h2>7. Shrnutí</h2>
        <ul>
          {[
            'Uznání dluhu musí být písemné a podepsané dlužníkem — ústní uznání nemá právní účinky',
            'Uznáním začne běžet nová 10letá promlčecí lhůta',
            'Vždy uveďte důvod vzniku dluhu a přesnou výši — bez toho je dokument snáze zpochybnitelný',
            'Datum podpisu je klíčový údaj — bez data nelze určit začátek nové promlčecí lhůty',
            'Jednejte včas — uznat lze i promlčený dluh, ale dlužník k tomu nemá povinnost',
            'Uznání dluhu je jednostranné — nepotřebujete souhlas věřitele ani novou smlouvu',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Uznání dluhu z půjčky, nezaplacené faktury nebo jiného závazku — kdy dlužník uznává existenci dluhu a věřitel potřebuje písemný důkaz a novou promlčecí lhůtu."
        lawyerSuitable="Vymáhání starých pohledávek (blízko promlčení), spory o existenci dluhu, vysoké pohledávky (nad 500 000 Kč) nebo situace, kdy dlužník zpochybňuje původní závazek."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte uznání dluhu online">
        <p>
          Formulář vás provede každou částí dokumentu — od výše dluhu po závazek splatit. PDF ihned k podpisu.
        </p>
        <p className="post-cta__action">
          <Link
            href="/uznani-dluhu"
            className="site-button-primary w-full sm:w-auto"
          >
            Vytvořit uznání dluhu
          </Link>
        </p>
        <p className="post-small">Od 99 Kč · Dle OZ · Platné pro 2026</p>
      </ArticleCta>
      {/* ── RELATED ─────────────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/uznani-dluhu-vzor', label: 'Uznání dluhu — přehled' },
          { href: '/blog/smlouva-o-zapujcce-2026', label: 'Smlouva o půjčce' },
          { href: '/pujcka-smlouva', label: 'Průvodce smlouvou o půjčce' },
          { href: '/blog/kupni-smlouva-movita-vec', label: 'Kupní smlouva' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/uznani-dluhu-2026" cluster="finance" />
      <RelatedArticles currentSlug="uznani-dluhu-2026" />
    </article>
  );
}
