import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import Link from 'next/link';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleCta, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';

export const metadata = blogArticlePageMetadata("kupni-smlouva-movita-vec", {
  title: "Kupní smlouva na movitou věc 2026: obsah a chyby",
  description: "Průvodce kupní smlouvou na movitou věc 2026. Zákonné náležitosti dle OZ, jak popsat předmět koupě, odpovědnost za vady a bezpečné předání věci.",
  keywords: ['kupní smlouva na věc',
    'kupní smlouva movitá věc',
    'kupní smlouva vzor 2026',
    'co musí obsahovat kupní smlouva',
    'kupní smlouva chyby',
    'kupní smlouva OZ',],
});

export default function KupniSmlouvaMovitaVecPage() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="kupni-smlouva-movita-vec" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Kupní smlouva na věc 2026" />
      {/* Article header */}
      <header>
        <h1>
          Kupní smlouva na movitou věc 2026: obsah a chyby
        </h1>
        <p className="post-lead">
          Prodáváte nebo kupujete věc — elektroniku, nábytek, stroj nebo jiný hodnotný předmět?
          Správná kupní smlouva ochrání obě strany při sporech o stav věci, skrytých vadách nebo
          odmítnutí zaplatit. Bez ní se spoléháte jen na dobrou vůli druhé strany.
        </p>
        <ArticleMeta
          category="Prodej a koupě"
          readTime="7 min čtení"
          dateTime="2026-03-25"
          dateLabel="25. března 2026"
        />
        <ArticleCta title="Chcete přeskočit teorii?">
          <p>Vytvořte si kupní smlouvu online — formulář vás provede krok za krokem, hotovo za 5 minut.</p>
          <p className="post-cta__action">
            <Link
              href="/kupni"
              className="site-button-primary w-full sm:w-auto"
            >
              Vytvořit kupní smlouvu
            </Link>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-musi-obsahovat', label: 'Co musí kupní smlouva obsahovat' },
            { href: '#popis-predmetu', label: 'Jak správně popsat předmět koupě' },
            { href: '#odpovdnost-za-vady', label: 'Odpovědnost za vady a záruky' },
            { href: '#bezpecne-predani', label: 'Bezpečné předání a zaplacení' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby' },
            { href: '#zaver', label: 'Shrnutí' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>1. Co musí kupní smlouva obsahovat</h2>
        <p>
          Kupní smlouva se řídí <strong>§ 2079 a násl. zákona č. 89/2012 Sb. (občanský zákoník)</strong>.
          Zákon nestanoví pevný seznam náležitostí pro movité věci, ale z obecných pravidel plyne,
          co smlouva musí obsahovat, aby byla platná a vymahatelná.
        </p>
        <div className="rows">
          {[
            { t: 'Identifikace prodávajícího', d: 'Celé jméno (nebo název firmy), adresa, datum narození nebo IČO. U firem: název, sídlo, IČO, zápis v obchodním rejstříku.' },
            { t: 'Identifikace kupujícího', d: 'Stejné údaje jako u prodávajícího. Obě strany musí být jednoznačně identifikovatelné.' },
            { t: 'Přesný popis předmětu koupě', d: 'Výrobce, model, sériové číslo, rok výroby, barva, velikost — čím přesnější, tím lépe. Nejednoznačný popis je nejčastější příčina sporů.' },
            { t: 'Kupní cena', d: 'Konkrétní částka v Kč, způsob platby (hotovost, převodem), datum splatnosti a číslo účtu pro bezhotovostní platbu.' },
            { t: 'Datum a místo předání', d: 'Kdy a kde dojde k fyzickému předání věci. Od tohoto okamžiku přechází nebezpečí škody na kupujícím.' },
            { t: 'Prohlášení o stavu věci', d: 'Zda věc nemá vady, jaký je její stav, zda je zaplacena (bez zástavního práva, nelegálního původu).' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <p className="post-note">
          <strong>Kdy je kupní smlouva povinně písemná?</strong> Pro movité věci zákon písemnou formu nevyžaduje —
          věc lze platně prodat i ústní dohodou při předání. V praxi ale doporučujeme písemnou smlouvu
          vždy, kdy hodnota přesahuje 5 000 Kč. Bez ní nemůžete v případě sporu prokázat dohodnuté podmínky.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="popis-predmetu">
        <h2>2. Jak správně popsat předmět koupě</h2>
        <p>
          Přesný popis předmětu je nejdůležitější částí kupní smlouvy — a zároveň nejčastěji podceňovanou.
          Vágní popis vede ke sporům o to, co vlastně bylo prodáno, v jakém stavu a s jakým příslušenstvím.
        </p>
        <h3>Co zahrnout do popisu věci</h3>
        <ul>
          <li><strong>Výrobce a model</strong> — plný název, ne jen „notebook" nebo „pračka"</li>
          <li><strong>Sériové číslo nebo jiný identifikátor</strong> — u elektroniky, nářadí, přístrojů</li>
          <li><strong>Rok výroby nebo datum zakoupení</strong> — relevantní pro odpovědnost za vady</li>
          <li><strong>Stav věci</strong> — nová, použitá, stav X/10, viditelné opotřebení</li>
          <li><strong>Příslušenství a dokumentace</strong> — co je součástí prodeje (kabely, obaly, manuály, záruční list)</li>
          <li><strong>Známé vady nebo nedostatky</strong> — výslovné prohlášení chrání prodávajícího před pozdějšími reklamacemi</li>
        </ul>
        <p className="post-note">
          <strong>Příklad špatného popisu:</strong> „Jeden notebook."<br />
          <strong>Správný popis:</strong> „Laptop Lenovo ThinkPad X1 Carbon Gen 10, s/n PF3XY12, rok výroby 2023, 16 GB RAM, 512 GB SSD, barva černá, použitý, funkční stav, mírné škrábance na víku, bez adaptéru."
        </p>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="odpovdnost-za-vady">
        <h2>3. Odpovědnost za vady a záruky</h2>
        <p>
          Kupuje-li spotřebitel od podnikatele, může vytknout vadu, která se projeví do dvou let od převzetí
          (§ 2165 OZ). I soukromý prodávající odpovídá za vady, které věc měla při předání. Skrytou vadu musí
          kupující oznámit bez zbytečného odkladu, nejpozději do dvou let od odevzdání (§ 2112 OZ). Záruka
          za jakost je něco navíc a platí jen, je-li sjednána.
        </p>
        <div className="rows">
          <div>
            <p><strong>B2C — podnikatel prodává spotřebiteli</strong></p>
            <ul>
              <li>Vytknout lze vadu, která se projeví do 2 let; u použité věci lze dobu zkrátit až na 1 rok (§ 2168 OZ)</li>
              <li>U smluv uzavřených od 1. 1. 2027 činí doba po odstranění vady opravou 3 roky; zkrácená doba se při první opravě prodlouží o rok</li>
              <li>Kupující může žádat opravu nebo novou věc, případně slevu či odstoupit (§ 2169 a § 2171 OZ)</li>
              <li>Prodávající nemůže odpovědnost smluvně omezit</li>
            </ul>
          </div>
          <div>
            <p><strong>C2C — fyzická osoba prodává fyzické osobě</strong></p>
            <ul>
              <li>Prodávající odpovídá za vady, které věc měla při předání</li>
              <li>Práv z vad se kupující může předem vzdát jen písemně (§ 1916 odst. 2 OZ)</li>
              <li>Záruka za jakost platí jen, je-li sjednána</li>
            </ul>
          </div>
        </div>
        <p className="post-note">
          <strong>Důležité:</strong> Prodávající vždy odpovídá za vady, o nichž věděl a úmyslně je zatajil (§ 2103 OZ).
          K prohlášení, kterým prodávající sám předem omezí svou odpovědnost, se nepřihlíží (§ 1916 odst. 2 OZ).
          Konkrétní známé vady proto popište přímo ve smlouvě.
        </p>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="bezpecne-predani">
        <h2>4. Bezpečné předání a zaplacení</h2>
        <h3>Předání věci</h3>
        <p>
          Okamžikem předání přechází nebezpečí škody na kupujícím (§ 2121 OZ) — tedy pokud věc
          po předání shoří, rozbije se nebo bude odcizena, je to problém kupujícího. Proto je důležité:
        </p>
        <ul>
          <li>Ve smlouvě uvést přesné datum a místo předání</li>
          <li>Kupující si věc před podpisem prohlédne a případné nedostatky uvede do smlouvy</li>
          <li>Příslušenství a dokumenty se předají spolu s věcí — vyjmenované ve smlouvě</li>
        </ul>
        <h3>Bezpečná platba</h3>
        <ul>
          <li>
            <strong>Bankovní převod s identifikovaným účelem</strong> — nejsnadnější pro doložení platby
          </li>
          <li>
            <strong>Hotovost + příjmový doklad</strong> — prodávající potvrdí příjem podpisem na smlouvě nebo zvláštním příjmovým dokladem
          </li>
          <li>
            <strong>Hotovost bez dokladu</strong> — v případě sporu nemůžete platbu prokázat. Obzvlášť rizikové u vyšších částek.
          </li>
        </ul>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>5. Nejčastější chyby</h2>
        <div className="rows">
          {[
            {
              n: '1',
              title: 'Příliš vágní popis věci',
              body: 'Prodávající uvede jen „notebook" nebo „kolo". Kupující po čase tvrdí, že dostal věc v horším stavu, než čekal. Bez přesného popisu (sériové číslo, stav, vady) nelze prokázat, co bylo předmětem koupě.',
            },
            {
              n: '2',
              title: 'Žádné prohlášení o vadách',
              body: 'Prodávající věc prodá „jak stojí a leží" bez výslovného prohlášení o stavu. Kupující po předání objeví skrytou vadu a tvrdí, že o ní prodávající věděl. Bez jasného prohlášení o stavu věci je pozice prodávajícího obtížná.',
            },
            {
              n: '3',
              title: 'Platba v hotovosti bez dokladu',
              body: 'Kupující zaplatí v hotovosti. Prodávající peníze „neviděl" — nemá co prokázat. Při sporu kupující tvrdí, že nezaplatil nebo zaplatil méně. Vždy potvrzujte platbu podpisem na smlouvě nebo příjmovým dokladem.',
            },
            {
              n: '4',
              title: 'Absence příslušenství ve smlouvě',
              body: 'Prodávající a kupující se ústně dohodnou, že součástí prodeje je i obal, nabíječka a záruční list. Ve smlouvě to ale není. Po předání prodávající tvrdí, že příslušenství nebylo součástí dohody. Vše, co má být předáno, musí být ve smlouvě vyjmenováno.',
            },
            {
              n: '5',
              title: 'Smlouva podepsaná po předání',
              body: 'Strany si věc předají a peníze zaplatí, smlouvu podepíší až druhý den. To může vytvářet nejistotu o tom, kdy přešlo nebezpečí škody a které vady věc měla při předání. Smlouvu ideálně podepisujte při fyzickém předání.',
            },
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
        body="Kupní smlouva na SmlouvaHned pokryje přesný popis věci, prohlášení o stavu, záruční podmínky i způsob platby. Formulář vás provede, PDF stáhnete ihned."
        buttonLabel="Vytvořit kupní smlouvu"
        href="/kupni"
      />
      {/* ── SECTION 6: ZÁVĚR ────────────────────── */}
      <section id="zaver">
        <h2>6. Shrnutí</h2>
        <ul>
          {[
            'Popis předmětu koupě musí být přesný — výrobce, model, sériové číslo, stav, vady',
            'I soukromý prodávající odpovídá za vady, které věc měla při předání — známé vady uveďte ve smlouvě',
            'Prohlášení o stavu věci chrání prodávajícího před pozdějšími reklamacemi',
            'Platbu vždy potvrďte podpisem nebo příjmovým dokladem',
            'Veškeré příslušenství zahrňte do smlouvy — co tam není, nebylo součástí prodeje',
            'Pro věci nad 50 000 Kč nebo nestandardní podmínky zvažte konzultaci advokáta',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Prodej nebo koupě movité věci mezi fyzickými osobami nebo od podnikatele — elektronika, nábytek, nářadí, stroje nebo jiné hodnotné předměty. Generátor pokryje popis věci, prohlášení o stavu a způsob předání."
        lawyerSuitable="Prodej věci vyšší hodnoty (nad 200 000 Kč), spory o vady nebo stav věci, koupě věci zatížené zástavním právem nebo probíhající exekucí, obchodní transakce mezi firmami."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte kupní smlouvu online">
        <p>
          Formulář vás provede každou částí smlouvy. Hotovo za méně než 5 minut, PDF ke stažení ihned.
        </p>
        <p className="post-cta__action">
          <Link
            href="/kupni"
            className="site-button-primary w-full sm:w-auto"
          >
            Vytvořit kupní smlouvu
          </Link>
        </p>
        <p className="post-small">Od 99 Kč · Dle § 2079 OZ · Platné pro 2026</p>
      </ArticleCta>
      {/* ── RELATED ─────────────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/kupni-smlouva', label: 'Kupní smlouva — přehled' },
          { href: '/blog/kupni-smlouva-na-auto-2026', label: 'Kupní smlouva na auto' },
          { href: '/blog/darovaci-smlouva-2026', label: 'Darovací smlouva' },
          { href: '/blog/smlouva-o-zapujcce-2026', label: 'Smlouva o zápůjčce' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/kupni-smlouva-movita-vec" cluster="auto" />
      <RelatedArticles currentSlug="kupni-smlouva-movita-vec" />
    </article>
  );
}
