import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import Link from 'next/link';
import ContextualProductOffer from '@/app/components/marketing/ContextualProductOffer';
import { getContextualOffer } from '@/lib/marketing/contextual-offers';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleCta, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';

export const metadata = blogArticlePageMetadata("nda-smlouva-mlcenlivost", {
  title: "NDA smlouva o mlčenlivosti 2026: co musí obsahovat",
  description: "Průvodce NDA smlouvou o mlčenlivosti pro rok 2026. Co chrání NDA, jak vymezit důvěrné informace, smluvní pokuta, jednostranná vs. vzájemná NDA a nejčastější chyby.",
  keywords: ['NDA smlouva',
    'smlouva o mlčenlivosti',
    'NDA vzor 2026',
    'co chrání NDA',
    'smlouva o mlčenlivosti chyby',
    'NDA obchodní tajemství',],
});

export default function NdaSmlouvaPage() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="nda-smlouva-mlcenlivost" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="NDA smlouva o mlčenlivosti 2026" />
      {/* Article header */}
      <header>
        <h1>
          NDA smlouva o mlčenlivosti 2026: co musí obsahovat
        </h1>
        <p className="post-lead">
          Sdílíte obchodní tajemství, zákaznické databáze nebo know-how s partnerem, dodavatelem nebo
          zaměstnancem? Bez NDA smlouvy je ochrana sdílených informací obtížně vymahatelná. Tento průvodce vám ukáže, co má NDA
          obsahovat a jak se vyhnout chybám, pro které jsou NDA smlouvy nevymahatelné.
        </p>
        <ArticleMeta
          category="Podnikatelé a OSVČ"
          readTime="8 min čtení"
          dateTime="2026-04-01"
          dateLabel="1. dubna 2026"
        />
        <ArticleCta title="Chcete přeskočit teorii?">
          <p>Vytvořte si NDA smlouvu online — jednostrannou nebo vzájemnou, s vymezením rozsahu. PDF ihned.</p>
          <p className="post-cta__action">
            <Link
              href="/nda"
              className="site-button-primary w-full sm:w-auto"
            >
              Vytvořit NDA smlouvu
            </Link>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-chrani-nda', label: 'Co NDA chrání — a co nechrání' },
            { href: '#co-musi-obsahovat', label: 'Co musí NDA obsahovat' },
            { href: '#jednostranna-vzajemna', label: 'Jednostranná vs. vzájemná NDA' },
            { href: '#trvani', label: 'Jak dlouho NDA trvá' },
            { href: '#sankce', label: 'Sankce za porušení NDA' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby' },
            { href: '#zaver', label: 'Shrnutí' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-chrani-nda">
        <h2>1. Co NDA chrání — a co nechrání</h2>
        <p>
          NDA (Non-Disclosure Agreement, česky smlouva o mlčenlivosti) je smluvní nástroj pro ochranu
          informací, které nechcete, aby se dostaly ke konkurenci nebo na veřejnost. V českém prostředí
          se řídí obecnými pravidly smluvního práva (§ 1746 OZ) a ustanoveními občanského zákoníku o obchodním tajemství (§ 504 a § 2985 OZ).
        </p>
        <div className="rows">
          <div>
            <p><strong>Co NDA chrání</strong></p>
            <ul>
              <li>Obchodní tajemství a know-how</li>
              <li>Zákaznické a kontaktní databáze</li>
              <li>Finanční údaje, marže, cenové kalkulace</li>
              <li>Zdrojový kód a technické specifikace</li>
              <li>Obchodní strategie a plány</li>
              <li>Výsledky výzkumu a vývoje</li>
            </ul>
          </div>
          <div>
            <p><strong>Co NDA nechrání</strong></p>
            <ul>
              <li>Veřejně dostupné informace</li>
              <li>Informace, které druhá strana znala před NDA</li>
              <li>Informace získané legálně od třetí strany</li>
              <li>Informace zveřejněné se souhlasem poskytovatele</li>
              <li>Informace, jejichž zveřejnění nařídí zákon nebo soud</li>
            </ul>
          </div>
        </div>
        <p className="post-note">
          <strong>Poznámka:</strong> NDA nenahrazuje ochranu autorskými právy ani ochranu softwaru.
          Pokud sdílíte software nebo umělecká díla, zvažte i licenční smlouvu vedle NDA.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>2. Co musí NDA obsahovat</h2>
        <div className="rows">
          {[
            { t: 'Identifikace stran', d: 'Poskytovatel důvěrných informací a příjemce. U firem: název, sídlo, IČO, zastoupení (kdo podepisuje).' },
            { t: 'Definice důvěrných informací', d: 'Nejkritičtější část NDA — přesně vymezuje, co je a co není chráněno. Vágní definice snižuje vymahatelnost.' },
            { t: 'Účel sdílení informací', d: 'Za jakým účelem jsou informace sdíleny — jednání o spolupráci, due diligence, vývoj produktu. Tím se omezí možnost zneužití pro jiné účely.' },
            { t: 'Povinnosti příjemce', d: 'Co příjemce nesmí dělat — sdílet s třetími stranami, kopírovat, používat pro jiné účely. Čím konkrétnější, tím lépe.' },
            { t: 'Doba trvání', d: 'Jak dlouho trvá povinnost mlčenlivosti — typicky 2–5 let po ukončení spolupráce. Možná i na dobu neurčitou.' },
            { t: 'Sankce za porušení', d: 'Smluvní pokuta za každé porušení nebo za celkové porušení smlouvy. Bez sankce je vymáhání složitější.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <p>
          <Link href="/nda" className="link-gold-elegant post-cta__link">
            Vytvořit NDA smlouvu s přesnou definicí důvěrných informací
          </Link>
        </p>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="jednostranna-vzajemna">
        <h2>3. Jednostranná vs. vzájemná NDA</h2>
        <div className="rows">
          <div>
            <p><strong>Jednostranná NDA</strong></p>
            <p>
              Chrání informace pouze jedné strany. Typicky: firma sdílí informace s dodavatelem,
              konzultantem nebo potenciálním partnerem. Povinnost mlčenlivosti dopadá jen na příjemce.
            </p>
            <p className="post-small">Vhodná pro: zaměstnanecké smlouvy, oslovení dodavatele, demo produktu investorovi</p>
          </div>
          <div>
            <p><strong>Vzájemná NDA</strong></p>
            <p>
              Obě strany sdílejí důvěrné informace a obě se zavazují k mlčenlivosti. Typicky: M&A
              jednání, joint venture, výzkumná spolupráce, obchodní partnerství.
            </p>
            <p className="post-small">Vhodná pro: partnerská jednání, co-development, oboustranné sdílení dat</p>
          </div>
        </div>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="trvani">
        <h2>4. Jak dlouho NDA trvá</h2>
        <p>
          Délku trvání mlčenlivosti si strany sjednají ve smlouvě. Existují dvě základní varianty:
        </p>
        <ul>
          <li>
            <strong>Pevná doba</strong> (nejběžnější) — mlčenlivost trvá X let od podpisu nebo od ukončení spolupráce.
            Typicky 2–5 let. Po uplynutí doby zanikají povinnosti ze smlouvy.
          </li>
          <li>
            <strong>Na dobu neurčitou</strong> — mlčenlivost trvá po celou dobu existence informací jako obchodního tajemství.
            Obtížněji vymahatelná — soudy někdy posuzují takovou povinnost jako nepřiměřenou.
            Vhodná pro výjimečně citlivé informace (recepty, klíčový know-how).
          </li>
        </ul>
        <p className="post-note">
          <strong>Doporučení:</strong> Pro standardní obchodní spolupráci sjednejte 3–5 let po ukončení spolupráce.
          Delší doba zvyšuje riziko napadení jako nepřiměřené omezení obchodní soutěže.
        </p>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="sankce">
        <h2>5. Sankce za porušení NDA</h2>
        <p>
          NDA bez sankce je prázdný papír. Pokud příjemce poruší mlčenlivost a smlouva neobsahuje
          smluvní pokutu, musíte prokazovat konkrétní škodu — což je v praxi extrémně obtížné.
        </p>
        <div className="rows">
          <div>
            <p><strong>Smluvní pokuta za porušení</strong></p>
            <p>
              Pevně stanovená částka za každé porušení (např. 50 000 Kč za každý prokázaný případ
              sdílení) nebo paušální pokuta za celkové porušení smlouvy. Smluvní pokuta je vymahatelná
              bez prokazování výše škody — stačí prokázat porušení samotné.
            </p>
          </div>
          <div>
            <p><strong>Náhrada škody</strong></p>
            <p>
              Vedle nebo místo smluvní pokuty lze požadovat náhradu skutečné škody a ušlého zisku.
              Nevýhoda: musíte prokázat, že ke škodě skutečně došlo a v jaké výši. U úniku informací
              ke konkurenci je to velmi obtížné.
            </p>
          </div>
          <div>
            <p><strong>Předběžné opatření</strong></p>
            <p>
              Pokud hrozí bezprostřední zveřejnění, lze se obrátit na soud s žádostí o předběžné
              opatření — zakázat zveřejnění nebo šíření informací, dokud nebude věc rozhodnuta.
              Vyžaduje rychlé jednání (hodiny až dny).
            </p>
          </div>
        </div>
      </section>
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>6. Nejčastější chyby</h2>
        <div className="rows">
          {[
            { n: '1', title: 'Příliš vágní definice důvěrných informací', body: 'NDA říká „veškeré informace sdílené v rámci spolupráce jsou důvěrné". Příjemce pak tvrdí, že nevěděl, které konkrétní informace chrání. Definice musí být co nejpřesnější — kategorie informací, označení dokumentů, způsob sdělení.' },
            { n: '2', title: 'Žádná smluvní pokuta', body: 'NDA zakazuje sdílení informací, ale neobsahuje sankci. Pokud příjemce poruší NDA, musíte prokazovat konkrétní finanční škodu — což je u úniku know-how téměř nemožné. Vždy sjednejte smluvní pokutu.' },
            { n: '3', title: 'Podpis NDA až po sdílení informací', body: 'Firmy si NDA posílají e-mailem a mezitím probíhá schůzka, kde sdílejí citlivé informace. NDA chrání jen informace sdílené po jejím podpisu. Informace sdílené před podpisem nejsou pokryty.' },
            { n: '4', title: 'NDA bez definice výjimek', body: 'Smlouva nezahrnuje standardní výjimky (veřejné informace, informace získané legálně od třetí strany). Příjemce pak může namítat, že konkrétní informace byly veřejně dostupné ještě před podpisem NDA — bez výjimek je pozice poskytovatele oslabena.' },
            { n: '5', title: 'Nepřiměřeně dlouhá nebo věčná mlčenlivost', body: 'NDA sjednána na dobu neurčitou nebo na 20 let. Soud může takovou dobu považovat za nepřiměřené omezení a smlouvu (nebo toto ujednání) neuznat. Pro běžnou spolupráci stačí 3–5 let po skončení.' },
          ].map(c => (
            <div key={c.n}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </section>
      {/* ── MID CTA ─────────────────────────────── */}
      <ContextualProductOffer
        {...getContextualOffer('nda')}
        articleSlug="nda-smlouva-mlcenlivost"
      />
      {/* ── SECTION 7: ZÁVĚR ────────────────────── */}
      <section id="zaver">
        <h2>7. Shrnutí</h2>
        <ul>
          {[
            'Definice důvěrných informací musí být přesná — vágní definice snižuje vymahatelnost',
            'Vždy sjednejte smluvní pokutu za porušení — bez ní je vymáhání extrémně obtížné',
            'NDA podepište před jakýmkoli sdílením citlivých informací — ne po',
            'Zahrňte standardní výjimky (veřejné info, info od třetích stran)',
            'Sjednejte reálnou dobu — 3–5 let po ukončení spolupráce je standard',
            'Pro M&A, investiční jednání nebo sdílení klíčového know-how doporučujeme advokáta',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="NDA pro běžnou obchodní spolupráci, freelancery, dodavatele nebo zaměstnance. Pokrývá definici důvěrných informací, povinnosti příjemce, dobu trvání a smluvní pokutu."
        lawyerSuitable="M&A procesy a due diligence, mezinárodní NDA se zahraniční stranou, sdílení výzkumných dat nebo klíčového technologického know-how, nebo probíhající spory z porušení NDA."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte NDA smlouvu online">
        <p>
          Formulář vás provede každou částí smlouvy. Hotovo za méně než 5 minut, PDF ke stažení ihned.
        </p>
        <p className="post-cta__action">
          <Link
            href="/nda"
            className="site-button-primary w-full sm:w-auto"
          >
            Vytvořit NDA smlouvu
          </Link>
        </p>
        <p className="post-small">Od 99 Kč · Dle OZ · Platné pro 2026</p>
      </ArticleCta>
      {/* ── RELATED ─────────────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/nda-smlouva', label: 'NDA smlouva — přehled' },
          { href: '/blog/smlouva-o-dilo-2026', label: 'Smlouva o dílo' },
          { href: '/blog/pracovni-smlouva-2026', label: 'Pracovní smlouva' },
          { href: '/spoluprace', label: 'Smlouva o spolupráci' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/nda-smlouva-mlcenlivost" cluster="b2b" />
      <RelatedArticles currentSlug="nda-smlouva-mlcenlivost" />
    </article>
  );
}
