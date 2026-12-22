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
import { faqPageSchema, jsonLdScript } from '@/lib/schemas';

const faq = [
  {
    q: 'Kdy je darovací smlouva povinně písemná?',
    a: 'U nemovitostí je písemná forma vždy nutná. U movitých věcí a peněz ji zákon nevyžaduje vždy, ale u darů vyšší hodnoty je písemný záznam prakticky nezbytný.',
  },
  {
    q: 'Jak správně darovat auto?',
    a: 'Ve smlouvě uveďte přesný popis vozidla včetně VIN, stavu a data předání. U vozidel je vhodné mít písemnou smlouvu i při darování v rodině.',
  },
  {
    q: 'Co zvážit při darování nemovitosti?',
    a: 'U nemovitostí je nutná písemná smlouva, vklad do katastru a často i daňové a rodinné aspekty. U složitějších případů doporučujeme konzultaci s advokátem a daňovým poradcem.',
  },
  {
    q: 'Platí se daň z daru?',
    a: 'Dary mezi příbuznými v přímé linii, sourozenci, manželi a dalšími osobami uvedenými v § 10 odst. 3 písm. c) zákona o daních z příjmů jsou osvobozeny. U ostatních je osvobozen příležitostný dar, pokud dary od téhož dárce nepřesáhnou 50 000 Kč ročně. Osvobozený dar nad 5 000 000 Kč je třeba oznámit finančnímu úřadu (§ 38v).',
  },
  {
    q: 'Můžu dar po předání odvolat?',
    a: 'Zákon připouští odvolání jen ve výjimečných situacích, například pro nevděk nebo nouzi dárce. U nemovitostí navíc není návrat vlastnictví automatický.',
  },
];

const faqSchema = faqPageSchema(faq.map((item) => ({ question: item.q, answer: item.a })));

export const metadata = blogArticlePageMetadata("darovaci-smlouva-2026", {
  title: "Darovací smlouva vzor 2026 | Auto, peníze i movité věci",
  description: "Kdy použít darovací smlouvu, co má obsahovat a na co si dát pozor při darování auta, peněz, movitých věcí nebo nemovitosti.",
  keywords: ['darovací smlouva vzor 2026',
    'co musí obsahovat darovací smlouva',
    'darovací smlouva nemovitost',
    'darovací smlouva movitá věc',
    'darovací smlouva chyby',
    'dar daň 2026',
    'darovací smlouva OZ',],
});

export default function DarovaciSmlouvaVzor2026Page() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="darovaci-smlouva-2026" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faqSchema) }}
      />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Darovací smlouva vzor 2026" />
      {/* Article header */}
      <header>
        <h1>
          Darovací smlouva vzor 2026: Auto, peníze i movité věci
        </h1>
        <p className="post-lead">
          Darujete nemovitost, auto nebo jinou hodnotnou věc? Správná darovací smlouva je základ — bez ní
          riskujete spory o vlastnictví, daňové komplikace nebo nevymahatelnou dohodu. Podrobný přehled
          najdete také na stránce{' '}
          <Link href="/darovaci-smlouva">
            darovací smlouva — průvodce
          </Link>
          .
        </p>
        <ArticleMeta
          category="Osobní a finanční"
          readTime="7 min čtení"
          dateTime="2026-03-15"
          dateLabel="15. března 2026"
        />
        {/* Inline CTA */}
        <ArticleCta title="Chcete přeskočit teorii?">
          <p>Vytvořte si darovací smlouvu online — formulář vás provede krok za krokem, hotovo za 5 minut.</p>
          <p className="post-cta__action">
            <Link
              href="/darovaci"
              className="site-button-primary w-full sm:w-auto"
            >
              Vytvořit darovací smlouvu
            </Link>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-je-darovaci-smlouva', label: 'Co je darovací smlouva a kdy ji potřebujete' },
            { href: '#co-musi-obsahovat', label: 'Co musí darovací smlouva obsahovat' },
            { href: '#pisemna-forma', label: 'Kdy je povinná písemná forma' },
            { href: '#dan-z-daru', label: 'Daň z daru v roce 2026' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby při darování' },
            { href: '#odvolani-daru', label: 'Kdy lze dar odvolat' },
            { href: '#checklist', label: 'Checklist před podpisem' },
            { href: '#zaver', label: 'Shrnutí a doporučení' },
            { href: '#faq', label: 'Časté otázky' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-je-darovaci-smlouva">
        <h2>1. Co je darovací smlouva a kdy ji potřebujete</h2>
        <p>
          Darovací smlouva je právní dokument, kterým dárce bezplatně přenechává věc nebo právo obdarovanému,
          a ten dar přijímá. Řídí se <strong>§ 2055 a násl. zákona č. 89/2012 Sb. (občanský zákoník)</strong>.
          Klíčovým znakem je bezúplatnost — dárce nezíská žádnou protihodnotu.
        </p>
        <p>
          Darovací smlouvu potřebujete vždy, když chcete darování právně doložit. Bez smlouvy se v budoucnu
          může obdarovaný i dárce ocitnout v situaci, kdy nikdo nemůže prokázat, za jakých podmínek k darování
          došlo — a zda vůbec. To platí dvojnásob u darů vyšší hodnoty.
        </p>
        <h3>Typické situace, kdy se darovací smlouva uzavírá</h3>
        <ul>
          <li>Darování nemovitosti (bytu, domu, pozemku) mezi rodinnými příslušníky — u složitějších případů doporučujeme odbornou kontrolu smlouvy</li>
          <li>Darování vozidla nebo jiné hodnotné movité věci</li>
          <li>Darování peněz — zejména jako pomoc při koupi nemovitosti</li>
          <li>Darování obchodního podílu nebo pohledávky</li>
          <li>Darování v rámci dědického plánování (anticipace dědictví)</li>
        </ul>
        <p className="post-note">
          <strong>Poznámka:</strong> Darování peněz v rodině (manžel, děti, rodiče) je od daně
          z příjmů osvobozeno. Přesto je vhodné mít písemný záznam — zejména pokud jde o vyšší sumy
          darované jako příspěvek na koupi nemovitosti. Banka nebo finanční úřad mohou dokumentaci vyžadovat.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>2. Co musí darovací smlouva obsahovat</h2>
        <p>
          Zákon nestanoví pevný seznam náležitostí darovací smlouvy, avšak z obecných pravidel smluvního práva
          a z judikatury vyplývá, co musí smlouva obsahovat, aby byla platná a vymahatelná.
        </p>
        <h3>Povinné náležitosti</h3>
        <div className="rows">
          {[
            { t: 'Identifikace dárce', d: 'Celé jméno, datum narození nebo rodné číslo, adresa trvalého bydliště. U podnikatelů IČO a sídlo.' },
            { t: 'Identifikace obdarovaného', d: 'Stejné údaje jako u dárce. Obdarovaným může být i právnická osoba (spolek, nadace).' },
            { t: 'Přesný předmět daru', d: 'Co přesně se daruje — u nemovitostí: katastrální označení, LV, obec, k. ú. U movitých věcí: popis, VIN (auto), sériové číslo.' },
            { t: 'Projev vůle bezplatně darovat', d: 'Smlouva musí jasně vyjadřovat, že dárce dar poskytuje bezúplatně a obdarovaný jej přijímá.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <h3>Doporučená — ale klíčová — ujednání</h3>
        <ul>
          <li>
            <strong>Datum a místo uzavření smlouvy</strong> — pro přesné zachycení okamžiku uzavření a případné prokázání
            předcházení dluhovým problémům (odporovatelnost darování).
          </li>
          <li>
            <strong>Podmínky daru (věcné břemeno / výhrada)</strong> — dárce může dar podmínit,
            např. právem dožití v darované nemovitosti (služebnost bytu).
          </li>
          <li>
            <strong>Prohlášení o stavu daru</strong> — zejména u nemovitostí a vozidel: zda je dar
            bez závad, zástavního práva, exekuce nebo jiného zatížení.
          </li>
          <li>
            <strong>Ujednání o nákladech</strong> — kdo hradí náklady spojené s převodem vlastnictví
            (vklad do katastru, poplatky, daně).
          </li>
          <li>
            <strong>Klauzule o odvolání daru</strong> — za jakých podmínek může dárce dar odvolat
            (nevděk, nouze). Jasné smluvní vymezení předchází budoucím sporům.
          </li>
        </ul>
        {/* CTA inline */}
        <div className="post-note">
          <p>
            Darovací smlouva na SmlouvaHned obsahuje všechna povinná i doporučená ustanovení — formulář vás provede krok za krokem.
          </p>
          <p><Link href="/darovaci" className="link-gold-elegant post-cta__link">
            Vytvořit darovací smlouvu online
          </Link></p>
        </div>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="pisemna-forma">
        <h2>3. Kdy je povinná písemná forma</h2>
        <p>
          Tato otázka bývá zdrojem mnoha nedorozumění. Občanský zákoník rozlišuje dvě situace:
        </p>
        <div className="rows">
          <div>
            <p><strong>Písemná forma POVINNÁ</strong></p>
            <ul>
              <li>Darování nemovitosti (vždy — vklad do katastru)</li>
              <li>Darování, při kterém se dar neodevzdá hned při uzavření smlouvy (§ 2057 odst. 2 OZ)</li>
              <li>Darování vyšší hodnoty — silně doporučeno z praktických důvodů</li>
            </ul>
          </div>
          <div>
            <p><strong>Písemná forma není zákonem vyžadována</strong></p>
            <ul>
              <li>Darování movité věci při současném odevzdání</li>
              <li>Darování menší sumy peněz v hotovosti</li>
              <li>Drobné dary (narozeninový dárek apod.)</li>
            </ul>
          </div>
        </div>
        <p className="post-note">
          <strong>Praktické pravidlo:</strong> I tam, kde zákon písemnou smlouvu nevyžaduje,
          doporučujeme ji uzavřít při každém daru přesahujícím 10 000 Kč. Bez písemného záznamu nelze
          v budoucnu prokázat podmínky darování ani to, zda šlo o dar nebo půjčku.
        </p>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="dan-z-daru">
        <h2>4. Daň z daru v roce 2026</h2>
        <p>
          Daň darovací jako samostatná daň byla v České republice zrušena v roce 2014. Příjmy z darování
          jsou od té doby řešeny v rámci <strong>daně z příjmů fyzických nebo právnických osob</strong>.
        </p>
        <div className="rows">
          <div>
            <p><strong>Darování v rodině — osvobozeno</strong></p>
            <p>
              Dary mezi příbuznými v přímé linii (rodiče, děti, prarodiče, vnuci), manželi, sourozenci
              a od strýce, tety, synovce nebo neteře jsou od daně z příjmů osvobozeny. Osvobozený dar
              nad 5 000 000 Kč je třeba oznámit finančnímu úřadu (§ 38v ZDP).
            </p>
          </div>
          <div>
            <p><strong>Darování mimo rodinu — zpravidla zdaněno</strong></p>
            <p>
              Obdarovaný musí hodnotu daru zahrnout do daňového přiznání jako ostatní příjem (§ 10 ZDP)
              a zdanit ji. Výjimka: příležitostné dary, jejichž úhrn od téhož dárce nepřevýší 50 000 Kč
              za rok, jsou osvobozeny (§ 10 odst. 3 písm. c) ZDP).
            </p>
          </div>
          <div>
            <p><strong>Darování nemovitosti — speciální situace</strong></p>
            <p>
              Při darování nemovitosti se výše daru pro daňové účely stanovuje dle znaleckého posudku nebo
              dle ceny zjištěné jiným způsobem. Osvobození pro příbuzné platí i zde. Dárce daň neplatí —
              darování není příjmem dárce.
            </p>
          </div>
        </div>
        <p className="post-note">
          <strong>Doporučení:</strong> Daňové dopady darování se liší dle konkrétní situace.
          Pro darování nemovitostí vyšší hodnoty nebo darování mimo příbuzenstvo vždy doporučujeme konzultovat
          daňového poradce.
        </p>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>5. Nejčastější chyby při darování</h2>
        <p>
          Darování vypadá jednoduše — dárce dá, obdarovaný přijme. Praxe ale ukazuje, že bez správně
          sestavené smlouvy dochází k zbytečným sporům. Zde jsou nejčastější chyby.
        </p>
        <div className="rows">
          {[
            {
              n: '1',
              title: 'Nepřesný popis předmětu daru',
              body: 'Nejčastější chyba: smlouva říká „auto Honda Civic" místo přesného VIN, nebo „byt v Praze" místo katastrálního čísla parcely, LV a přesné adresy. Nepřesný popis vede k pochybnostem o tom, co bylo darováno, a může způsobit, že katastr odmítne vklad zapsat.',
            },
            {
              n: '2',
              title: 'Chybějící souhlas druhého manžela',
              body: 'Pokud je předmět daru součástí společného jmění manželů (SJM), potřebujete k darování, které není běžnou záležitostí, souhlas druhého manžela. Bez souhlasu se druhý manžel může dovolat neplatnosti darování (§ 714 OZ). To platí i pro auto nebo finanční prostředky na společném účtu.',
            },
            {
              n: '3',
              title: 'Darování jako zastřená půjčka',
              body: 'Rodiče darují dítěti peníze na byt „jako dar", ale interně počítají s tím, že peníze budou vráceny. Bez smlouvy o zápůjčce nejde vymáhat vrácení. A naopak: pokud je smlouva označena jako darování, ale ve skutečnosti šlo o půjčku, může to být problém při dědickém řízení.',
            },
            {
              n: '4',
              title: 'Neuvedení výhrady práva dožití',
              body: 'Dárce daruje dítěti nemovitost, ale chce v ní dožít. Pokud tato výhrada (věcné břemeno dožití nebo výměnek) není zakotvena ve smlouvě a zapsána v katastru, dítě může nemovitost prodat a dárce přijde o domov. Výhradu je nutné uvést přímo v darovací smlouvě.',
            },
            {
              n: '5',
              title: 'Ignorování odporovatelnosti darování',
              body: 'Pokud dárce v době darování měl dluhy a věřitelé mohou prokázat, že darování bylo na jejich úkor, mohou se darování „odporovat" — tedy domáhat se, aby bylo relativně neúčinné vůči nim (§ 589 a násl. OZ). U osob blízkých jde zpravidla o jednání z posledních dvou let, při úmyslu zkrátit věřitele známém druhé straně z posledních pěti let (§ 590 OZ).',
            },
          ].map(c => (
            <div key={c.n}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </section>
      {/* ── MID-ARTICLE CTA ─────────────────────── */}
      <ContextualProductOffer
        {...getContextualOffer('gift')}
        articleSlug="darovaci-smlouva-2026"
      />
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="odvolani-daru">
        <h2>6. Kdy lze dar odvolat</h2>
        <p>
          Darování je zpravidla trvalé a nevratné. Přesto zákon připouští dvě situace, kdy dárce může
          dar odvolat — i po předání věci obdarovanému.
        </p>
        <div className="rows">
          <div>
            <p><strong>Odvolání pro nevděk (§ 2072 OZ)</strong></p>
            <p>
              Dárce může dar odvolat, pokud mu obdarovaný úmyslně nebo z hrubé nedbalosti a ve zjevném rozporu s dobrými mravy
              ublíží. Odvolání učiňte písemně a uveďte v něm konkrétní důvod, ať ho můžete prokázat.
            </p>
            <p className="post-small">Lhůta: 1 rok od okamžiku, kdy se dárce o nevděku dozvěděl</p>
          </div>
          <div>
            <p><strong>Odvolání pro nouzi (§ 2068 OZ)</strong></p>
            <p>
              Upadne-li dárce do takové nouze, že nemá ani na nutnou výživu, může dar odvolat a požadovat
              jeho vydání nebo zaplacení obvyklé ceny — nejvýš v rozsahu, v jakém se mu na výživu
              nedostává.
            </p>
            <p className="post-small">Nemá-li obdarovaný dar ani jeho hodnotu, vydává to, co mu z obohacení zbývá (§ 2078 OZ)</p>
          </div>
        </div>
        <p className="post-note">
          <strong>Důležité:</strong> Odvolání daru nezpůsobuje automaticky přechod vlastnictví zpět.
          U nemovitostí je nutný nový vklad do katastru nemovitostí. Pokud obdarovaný odmítá dar vrátit,
          je nutné podat žalobu — a právní pomoc advokáta je zde nezbytná.
        </p>
      </section>
      {/* ── SECTION 7: CHECKLIST ────────────────── */}
      <section id="checklist">
        <h2>7. Checklist před podpisem darovací smlouvy</h2>
        <p>
          Před podpisem si ověřte, že smlouva pokrývá tyto body. U darování auta, peněz a movitých věcí
          můžete využít{' '}
          <Link href="/darovaci">
            online generátor darovací smlouvy
          </Link>
          ; u nemovitostí doporučujeme odbornou kontrolu.
        </p>
        <ul>
          {[
            'Dárce i obdarovaný jsou správně identifikováni',
            'Předmět daru je popsán přesně — u auta VIN, u nemovitosti katastrální údaje',
            'Smlouva jasně vyjadřuje bezúplatnost daru',
            'Datum a způsob předání jsou uvedeny',
            'U nemovitosti je smlouva písemná a připravena pro vklad do katastru',
            'U darování ze SJM souhlasí oba manželé',
            'U vyšší hodnoty nebo složitějšího daru zvažte konzultaci advokáta',
          ].map((t) => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── SECTION 8: ZÁVĚR ────────────────────── */}
      <section id="zaver">
        <h2>8. Shrnutí a doporučení</h2>
        <p>
          Darovací smlouva chrání obě strany — dárce i obdarovaného. Správně sestavená předchází
          sporům o vlastnictví, daňovým komplikacím i rodinným nedorozuměním.
        </p>
        <ul>
          {[
            'Vždy uzavírejte písemnou smlouvu — i při darování movité věci vyšší hodnoty',
            'Popis předmětu daru musí být přesný — u nemovitostí katastrální označení, u vozidel VIN',
            'Při darování ze SJM musí souhlasit oba manželé',
            'Chcete-li v darované nemovitosti dožít, zakotvte výhradu dožití přímo ve smlouvě a nechte ji odborně zkontrolovat',
            'Darování mezi příbuznými uvedenými v § 10 odst. 3 písm. c) zákona o daních z příjmů je od daně osvobozeno; nad 5 000 000 Kč se oznamuje',
            'Pro darování nemovitostí nebo darování v hodnotě nad 500 000 Kč zvažte konzultaci advokáta',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      <section id="faq">
        <h2>9. Časté otázky</h2>
        <div>
          {faq.map((item) => (
            <details
              key={item.q}
              className="fold"
            >
              <summary>
                <span className="fold__title">{item.q}</span>
              </summary>
              <div className="fold__body">
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Darování movitých věcí, vozidel a peněz mezi příbuznými nebo blízkými osobami. Online generátor pokryje povinné náležitosti, prohlášení o stavu daru a podmínky odvolání."
        lawyerSuitable="Darování nemovitostí s výhradou dožití nebo věcným břemenem, darování obchodního podílu, situace, kdy má dárce dluhy (riziko odporovatelnosti), nebo spory po odvolání daru."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte darovací smlouvu online">
        <p>
          Formulář vás provede každou částí smlouvy. Hotovo za méně než 5 minut,
          PDF ke stažení ihned po zaplacení.
        </p>
        <p className="post-cta__action">
          <Link
            href="/darovaci"
            className="site-button-primary w-full sm:w-auto"
          >
            Vytvořit darovací smlouvu
          </Link>
        </p>
        <p className="post-small">Od 99 Kč · Dle § 2055 OZ · Platné pro 2026</p>
      </ArticleCta>
      {/* ── RELATED ARTICLES ────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/darovaci', label: 'Vytvořit darovací smlouvu' },
          { href: '/darovaci-smlouva', label: 'Darovací smlouva — průvodce' },
          { href: '/blog/kupni-smlouva-na-auto-2026', label: 'Kupní smlouva na auto' },
          { href: '/blog/najemni-smlouva-vzor-2026', label: 'Nájemní smlouva vzor' },
        ]}
      />
      <RelatedContracts currentHref="/blog/darovaci-smlouva-2026" cluster="darovani" />
      <RelatedArticles currentSlug="darovaci-smlouva-2026" />
    </article>
  );
}
