import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleCta, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';
import TrackedLink from '@/app/components/analytics/TrackedLink';

export const metadata = blogArticlePageMetadata("smlouva-o-zapujcce-2026", {
  title: "Smlouva o zápůjčce 2026: vzor a nejčastější chyby",
  description: "Průvodce smlouvou o zápůjčce pro rok 2026. Co musí obsahovat dle § 2390 OZ, jak nastavit úrok a splátky, co dělat při nesplacení a proč nestačí SMS.",
  keywords: ['smlouva o zápůjčce',
    'smlouva o půjčce vzor 2026',
    'půjčka smlouva',
    'zapůjčka peněz smlouva',
    'co musí obsahovat smlouva o půjčce',
    'smlouva o zápůjčce OZ',],
});

export default function SmlouvaOZapujcce2026Page() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="smlouva-o-zapujcce-2026" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Smlouva o zápůjčce 2026" />
      {/* Article header */}
      <header>
        <h1>
          Smlouva o zápůjčce 2026: Vzor a nejčastější chyby při půjčce peněz
        </h1>
        <p className="post-lead">
          Půjčujete peníze příteli, partnerovi nebo rodině? Bez písemné smlouvy
          riskujete, že dluh nebude nikdy splacen — a přijdete o peníze i vztah.
          Tento průvodce vám ukáže, co zákon vyžaduje a jak se chránit.
        </p>
        <ArticleMeta
          category="Osobní a finanční"
          readTime="8 min čtení"
          dateTime="2026-03-28"
          dateLabel="28. března 2026"
        />
        <ArticleCta title="Chcete dohodnutou půjčku zachytit písemně?">
          <p>Připravte si údaje věřitele a dlužníka, částku, splatnost a případný úrok. Vyplnění a náhled jsou bez platby; stažení hotového dokumentu je placené. Standard od 99 Kč · Rozšířená varianta od 199 Kč. Konkrétní doporučení podle zadané situace uvidíte před objednávkou. Bez registrace a předplatného.</p>
          <p className="post-cta__action">
            <TrackedLink
              href="/pujcka#formular"
              eventName="blog_cta_click"
              eventParams={{ surface: 'blog_article', cta_type: 'hero_primary', destination: '/pujcka#formular', variant: 'article_entry_v1' }}
              className="site-button-primary w-full sm:w-auto"
            >
              Vyplnit smlouvu o zápůjčce
            </TrackedLink>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-je-zapujcka', label: 'Co je smlouva o zápůjčce a proč ji potřebujete' },
            { href: '#co-musi-obsahovat', label: 'Co smlouva musí obsahovat' },
            { href: '#urok', label: 'Úrok — jak ho nastavit správně' },
            { href: '#splatky', label: 'Splátkový kalendář a zajištění dluhu' },
            { href: '#nesplaceni', label: 'Co dělat, když dlužník nezaplatí' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby' },
            { href: '#zaver', label: 'Shrnutí' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-je-zapujcka">
        <h2>1. Co je smlouva o zápůjčce a proč ji potřebujete</h2>
        <p>
          Smlouva o zápůjčce je právní dokument, jímž věřitel přenechává dlužníkovi peníze nebo věci určené
          druhově (fungibilní věci) a dlužník se zavazuje vrátit stejné množství ve stejném druhu a kvalitě.
          Řídí se <strong>§ 2390 a násl. zákona č. 89/2012 Sb. (OZ)</strong>.
        </p>
        <p>
          Bez písemné smlouvy vznikají tato rizika:
        </p>
        <ul>
          <li>Dlužník tvrdí, že šlo o dar, ne půjčku</li>
          <li>Věřitel nemůže prokázat výši ani podmínky půjčky</li>
          <li>Bez smlouvy nelze zahájit soudní vymáhání efektivně</li>
          <li>Promlčecí doba bez uznání dluhu je pouze 3 roky</li>
        </ul>
        <p className="post-note">
          <strong>Půjčka vs. zápůjčka:</strong> Správný právní termín dle OZ je „zápůjčka" (§ 2390).
          Hovorový výraz „půjčka" je v praxi přijatelný, ale v titulku smlouvy doporučujeme použít
          zákonný termín „smlouva o zápůjčce". Právně jde o totéž.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>2. Co smlouva musí obsahovat</h2>
        <div className="rows">
          {[
            { t: 'Identifikace věřitele', d: 'Celé jméno, datum narození nebo rodné číslo, adresa trvalého bydliště. U podnikatelů IČO a sídlo.' },
            { t: 'Identifikace dlužníka', d: 'Stejné údaje jako u věřitele. Oba musí být jednoznačně identifikovatelní.' },
            { t: 'Výše zápůjčky', d: 'Přesná částka v Kč. U věcí: druh, množství a kvalita. Vágní výše (\"přibližně\") způsobuje problémy při vymáhání.' },
            { t: 'Datum poskytnutí', d: 'Kdy věřitel peníze dlužníkovi předá (nebo kdy mu je přepošle na účet). Od tohoto data zpravidla běží úrok.' },
            { t: 'Datum splatnosti', d: 'Kdy dlužník peníze vrátí. Může být jednorázové nebo ve splátkách (splátkový kalendář jako příloha).' },
            { t: 'Způsob vrácení', d: 'Hotovost nebo bankovní převod. Pokud převodem, uveďte číslo účtu věřitele.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <h3>Doporučená ujednání navíc</h3>
        <ul>
          <li><strong>Smluvní pokuta za prodlení</strong> — jinak máte nárok pouze na zákonný úrok z prodlení</li>
          <li><strong>Soudní doložka</strong> — jak se řeší spory</li>
          <li><strong>Uznání závazku</strong> — dlužník výslovně potvrdí, že dluh existuje a ve výše uvedené výši</li>
        </ul>
        <p>
          <TrackedLink
            href="/pujcka"
            eventName="blog_cta_click"
            eventParams={{ surface: 'blog_article', cta_type: 'inline_text', destination: '/pujcka' }}
            className="link-gold-elegant post-cta__link"
          >
            Vytvořit smlouvu o zápůjčce se splátkovým kalendářem online
          </TrackedLink>
        </p>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="urok">
        <h2>3. Úrok — jak ho nastavit správně</h2>
        <p>
          Zápůjčka může být bezúročná nebo úročená. Zákon výši úroku neomezuje pevnou hranicí,
          ale úrok výrazně převyšující obvyklou bankovní sazbu může být neplatný pro rozpor s dobrými mravy.
        </p>
        <div className="rows">
          <div>
            <p><strong>Bezúročná zápůjčka</strong></p>
            <p>
              Pokud smlouva úrok nezmiňuje, je zápůjčka bezúročná. Dlužník vrací pouze jistinu.
              U zápůjček příbuzným nebo blízkým osobám je bezúročnost běžná.
            </p>
          </div>
          <div>
            <p><strong>Sjednaný úrok</strong></p>
            <p>
              Úrok se sjednává jako roční procentní sazba (p.a.) — např. 5 % p.a. Pevná hranice
              neexistuje; soudy posuzují případ od případu a srovnávají úrok s obvyklou bankovní sazbou.
            </p>
            <p className="post-small">
              Příklad: půjčka 100 000 Kč na 1 rok při 6 % p.a. = úrok 6 000 Kč, dlužník vrátí 106 000 Kč.
            </p>
          </div>
          <div>
            <p><strong>Daňové aspekty úroku</strong></p>
            <p>
              Přijatý úrok je příjmem věřitele a musí být zahrnut do daňového přiznání. U bezúročné zápůjčky je
              prospěch dlužníka osvobozen u příbuzných uvedených v § 4a písm. m) zákona o daních z příjmů,
              u ostatních do 100 000 Kč ročně od téhož poplatníka.
            </p>
          </div>
        </div>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="splatky">
        <h2>4. Splátkový kalendář a zajištění dluhu</h2>
        <h3>Splátkový kalendář</h3>
        <p>
          U půjček nad 20 000 Kč nebo u půjček na delší dobu je vhodné sjednat splátkový kalendář.
          Kalendář může být součástí smlouvy nebo přílohou. Obsahuje:
        </p>
        <ul>
          <li>Datum každé splátky</li>
          <li>Výši splátky (jistina + úrok zvlášť nebo dohromady)</li>
          <li>Zbývající dluh po každé splátce</li>
        </ul>
        <h3>Zajištění dluhu</h3>
        <p>
          Pro vyšší půjčky je vhodné dluh zajistit. Možnosti:
        </p>
        <ul>
          <li>
            <strong>Zástavní právo k věci</strong> — dluh je zajištěn konkrétní věcí (auto, šperky). Zástavní právo k movité věci vznikne jejím odevzdáním věřiteli, označením jako zastavené, nebo zápisem do rejstříku zástav vedeného notáři (§ 1317 a § 1319 OZ).
          </li>
          <li>
            <strong>Ručení třetí osoby</strong> — ručitel se zavazuje splnit dluh, pokud dlužník nesplatí. Smlouva o ručení musí být písemná.
          </li>
          <li>
            <strong>Notářský zápis s doložkou vykonatelnosti</strong> — dlužník souhlasí s přímou exekucí bez soudního řízení. Nejsilnější forma zajištění.
          </li>
        </ul>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="nesplaceni">
        <h2>5. Co dělat, když dlužník nezaplatí</h2>
        <ol className="rows">
          <li>
            <p><strong>Výzva k úhradě</strong></p>
            <p>
              Zašlete písemnou výzvu k úhradě (e-mailem s potvrzením přijetí nebo doporučeně poštou).
              Uveďte výši dluhu, číslo smlouvy, datum splatnosti a lhůtu k úhradě (typicky 15–30 dnů).
              Bez výzvy odeslané aspoň 7 dnů před podáním žaloby riskujete, že vám soud nepřizná náhradu
              nákladů řízení (§ 142a občanského soudního řádu).
            </p>
          </li>
          <li>
            <p><strong>Uznání dluhu</strong></p>
            <p>
              Pokud hrozí promlčení (3 roky od splatnosti), požádejte dlužníka o podpis uznání dluhu
              (§ 2053 OZ). Uznáním začne běžet nová desetiletá promlčecí lhůta; určí-li dlužník dobu plnění, běží od jejího posledního dne (§ 639 OZ).
            </p>
          </li>
          <li>
            <p><strong>Soudní vymáhání</strong></p>
            <p>
              U peněžitého dluhu lze podat návrh na vydání platebního rozkazu — soud může
              rozhodnout bez jednání. Platební rozkaz se stane podkladem pro exekuci, pokud dlužník
              nepodá odpor do 15 dnů od doručení.
            </p>
          </li>
        </ol>
        <p className="post-note">
          <strong>Promlčení:</strong> Pohledávka ze zápůjčky se promlčuje za 3 roky od splatnosti (§ 629 OZ).
          Po promlčení nemůžete dluh soudně vymáhat — dlužník může promlčení namítnout a soud žalobu zamítne.
          Proto je důležité jednat včas nebo si zajistit uznání dluhu.
        </p>
      </section>
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>6. Nejčastější chyby</h2>
        <div className="rows">
          {[
            { n: '1', title: 'Pouze ústní dohoda nebo SMS', body: 'Věřitel půjčí na základě ústní dohody nebo textové zprávy. Dlužník pak tvrdí, že šlo o dar. Bez písemné smlouvy s podpisy je vymáhání extrémně obtížné — i pokud máte SMS jako důkaz, soud posuzuje jeho věrohodnost.' },
            { n: '2', title: 'Neurčená splatnost', body: 'Smlouva říká „dlužník vrátí, jak to půjde" nebo „do konce roku" bez konkrétního data. Bez přesného data splatnosti nelze počítat promlčecí dobu ani uplatnit smluvní pokutu za prodlení.' },
            { n: '3', title: 'Chybějící uznání závazku', body: 'Věřitel půjčí peníze bez písemné smlouvy a spoléhá na dobrou vůli dlužníka. Tři roky po splatnosti se dluh promlčí a věřitel přichází o možnost vymáhání. Řešení: uzavřete smlouvu nebo si alespoň nechte podepsat uznání dluhu.' },
            { n: '4', title: 'Příliš vysoký úrok', body: 'Věřitel sjedná úrok 30–50 % p.a. Pevná hranice neexistuje, ale úrok výrazně převyšující obvyklou bankovní sazbu může být neplatný pro rozpor s dobrými mravy, případně může jít o lichvu (§ 1796 OZ).' },
            { n: '5', title: 'Platba v hotovosti bez dokladu', body: 'Věřitel předá peníze v hotovosti a ve smlouvě je pouze „dlužník přijal peníze". Po sporech dlužník tvrdí, že peníze nedostal. Potvrďte předání peněz podpisem v den předání nebo proveďte převod na účet, který slouží jako důkaz.' },
          ].map(c => (
            <div key={c.n}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </section>
      {/* ── MID CTA ─────────────────────────────── */}
      <ArticleInlineCta
        title="Nechcete chyby řešit dodatečně?"
        body="Smlouva o zápůjčce na SmlouvaHned pokryje výši dluhu, splatnost, úrok, splátkový kalendář a uznání závazku. Formulář vás provede, PDF stáhnete ihned."
        buttonLabel="Vytvořit smlouvu o zápůjčce"
        href="/pujcka"
        articleSlug="smlouva-o-zapujcce-2026"
      />
      {/* ── SECTION 7: ZÁVĚR ────────────────────── */}
      <section id="zaver">
        <h2>7. Shrnutí</h2>
        <ul>
          {[
            'Vždy uzavírejte písemnou smlouvu — ústní dohoda nebo SMS není dostatečná',
            'Uveďte přesnou výši, datum poskytnutí a datum splatnosti',
            'Úrok nastavte přiměřeně obvyklým bankovním sazbám — výrazně vyšší může být neplatný',
            'Pro vyšší částky použijte splátkový kalendář a zvažte zajištění (ručení, zástavní právo)',
            'Pokud dlužník nezaplatí, jednejte do 3 let od splatnosti — jinak se dluh promlčí',
            'Notářský zápis s doložkou vykonatelnosti umožní přímou exekuci bez soudu',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Zápůjčka peněz mezi fyzickými osobami nebo podnikateli — bezúročná nebo úročená, jednorázová nebo splátkový kalendář. Generátor pokryje výši, splatnost, úrok a uznání závazku."
        lawyerSuitable="Zápůjčky nad 500 000 Kč, zajištění zástavním právem k nemovitosti, notářský zápis s doložkou vykonatelnosti, nebo situace, kdy dlužník odmítá platit a je třeba soudní vymáhání."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte smlouvu o zápůjčce online">
        <p>
          Formulář vás provede každou částí smlouvy. Hotovo za méně než 5 minut, PDF ke stažení ihned.
        </p>
        <p className="post-cta__action">
          <TrackedLink
            href="/pujcka"
            eventName="blog_cta_click"
            eventParams={{ surface: 'blog_article', cta_type: 'final_primary', destination: '/pujcka' }}
            className="site-button-primary w-full sm:w-auto"
          >
            Vytvořit smlouvu o zápůjčce
          </TrackedLink>
        </p>
        <p className="post-small">Od 99 Kč · Dle § 2390 OZ · Platné pro 2026</p>
      </ArticleCta>
      {/* ── RELATED ─────────────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/pujcka-smlouva', label: 'Smlouva o zápůjčce — přehled' },
          { href: '/uznani-dluhu-vzor', label: 'Uznání dluhu' },
          { href: '/blog/darovaci-smlouva-2026', label: 'Darovací smlouva' },
          { href: '/blog/nda-smlouva-mlcenlivost', label: 'NDA smlouva' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/smlouva-o-zapujcce-2026" cluster="finance" />
      <RelatedArticles currentSlug="smlouva-o-zapujcce-2026" />
    </article>
  );
}
