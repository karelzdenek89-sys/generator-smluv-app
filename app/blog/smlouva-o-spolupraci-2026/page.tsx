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

export const metadata = blogArticlePageMetadata("smlouva-o-spolupraci-2026", {
  title: "Smlouva o spolupráci OSVČ 2026: co musí obsahovat",
  description: "Průvodce smlouvou o spolupráci pro OSVČ a freelancery. Náležitosti, předmět spolupráce, honorář, autorská práva a jak se vyhnout švarcsystému.",
  keywords: ['smlouva o spolupráci OSVČ',
    'smlouva o spolupráci vzor 2026',
    'freelancer smlouva',
    'smlouva o spolupráci náležitosti',
    'švarcsystém smlouva',
    'smlouva o spolupráci autorská práva',],
});

export default function SmlouvaOSpolupraci2026Page() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="smlouva-o-spolupraci-2026" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Smlouva o spolupráci OSVČ 2026" />
      {/* Article header */}
      <header>
        <h1>
          Smlouva o spolupráci OSVČ 2026: co musí obsahovat
        </h1>
        <p className="post-lead">
          Pracujete jako freelancer nebo OSVČ a fakturujete klientům? Ústní dohoda nestačí.
          Smlouva o spolupráci chrání váš honorář, autorská práva i dobré jméno — a odděluje vás
          od zaměstnaneckého vztahu, který by mohl přilákat pozornost inspektorátu práce.
        </p>
        <ArticleMeta
          category="Podnikání a OSVČ"
          readTime="9 min čtení"
          dateTime="2026-04-02"
          dateLabel="2. dubna 2026"
        />
        <ArticleCta title="Potřebujete smlouvu o spolupráci?">
          <p>Vytvořte smlouvu o spolupráci online — s vymezením předmětu, honorářem, autorskými právy a mlčenlivostí. PDF ihned.</p>
          <p className="post-cta__action">
            <Link
              href="/spoluprace"
              className="site-button-primary w-full sm:w-auto"
            >
              Vytvořit smlouvu o spolupráci
            </Link>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-je-smlouva-o-spolupraci', label: 'Co je smlouva o spolupráci a kdy ji použít' },
            { href: '#co-musi-obsahovat', label: 'Co musí smlouva obsahovat' },
            { href: '#honorar-platby', label: 'Honorář a platební podmínky' },
            { href: '#autorska-prava', label: 'Autorská práva a výstupy spolupráce' },
            { href: '#svarcsystem', label: 'Švarcsystém — jak se chránit' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby' },
            { href: '#zaver', label: 'Shrnutí' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-je-smlouva-o-spolupraci">
        <h2>1. Co je smlouva o spolupráci a kdy ji použít</h2>
        <p>
          Smlouva o spolupráci (nebo také rámcová smlouva o poskytování služeb) je smluvní typ
          uzavíraný dle § 1746 odst. 2 občanského zákoníku jako tzv. inominátní (nepojmenovaná) smlouva.
          Není tedy upravena zvláštním zákonným ustanovením — obsah si strany sjednají dle potřeby.
        </p>
        <p>
          Typicky ji uzavírají OSVČ, freelanceři, konzultanti nebo agentury s klienty při opakované
          nebo projektové spolupráci. Hodí se všude tam, kde vztah není jednorázový (na to slouží
          smlouva o dílo) a zároveň jde o obchodní vztah mezi dvěma podnikateli — ne zaměstnanecký poměr.
        </p>
        <div className="rows">
          {[
            { t: 'Marketingová agentura', d: 'Správa sociálních sítí, PPC kampaně, SEO — opakující se měsíční výkony.' },
            { t: 'IT freelancer', d: 'Vývoj a správa webů nebo aplikací na měsíční retainer nebo projektové bázi.' },
            { t: 'Konzultant / kouč', d: 'Konzultační hodiny, školení, poradenství — pravidelné nebo ad hoc.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>2. Co musí smlouva obsahovat</h2>
        <div className="rows">
          {[
            { t: 'Identifikace stran', d: 'Jméno / název, IČO, sídlo, zastoupení. U OSVČ: jméno, příjmení, IČO, místo podnikání.' },
            { t: 'Předmět spolupráce', d: 'Přesný popis toho, co OSVČ poskytuje — konkrétní výkony, rozsah, výstupy. Čím konkrétnější, tím méně sporů.' },
            { t: 'Způsob a rozsah plnění', d: 'Jak se výkony provádějí — na základě dílčích objednávek, měsíčního retaineru, nebo jinak.' },
            { t: 'Odměna a fakturace', d: 'Výše honoráře, způsob fakturace, splatnost faktury (typicky 14–30 dní), sankce za prodlení.' },
            { t: 'Mlčenlivost', d: 'Povinnost chránit důvěrné informace klienta — nebo přímo odkaz na samostatnou NDA.' },
            { t: 'Ukončení spolupráce', d: 'Výpovědní doba (typicky 1–3 měsíce), výpovědní důvody a postup při ukončení.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <p>
          <Link href="/spoluprace" className="link-gold-elegant post-cta__link">
            Vytvořit smlouvu o spolupráci s přesným vymezením předmětu
          </Link>
        </p>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="honorar-platby">
        <h2>3. Honorář a platební podmínky</h2>
        <p>
          Honorář je srdcem každé smlouvy o spolupráci. Špatně nastavené platební podmínky jsou
          nejčastější příčina sporů mezi OSVČ a klienty. Co sjednat:
        </p>
        <div className="rows">
          <div>
            <p><strong>Způsob stanovení odměny</strong></p>
            <p>
              Měsíční paušál (retainer) — pevná částka za sjednaný rozsah výkonů. Nebo hodinová
              sazba vynásobená odpracovanými hodinami. Nebo projektová cena za konkrétní výstup.
              Způsob musí být ve smlouvě jasně popsán.
            </p>
          </div>
          <div>
            <p><strong>Splatnost faktur</strong></p>
            <p>
              Sjednejte splatnost faktury (typicky 14 nebo 30 dní) a úrok z prodlení za pozdní
              platbu (zákonný úrok z prodlení nebo smluvně vyšší). Bez sjednání platí zákonný
              úrok z prodlení dle nařízení vlády č. 351/2013 Sb.
            </p>
          </div>
          <div>
            <p><strong>Zálohy a platba předem</strong></p>
            <p>
              Pro větší zakázky nebo nové klienty doporučujeme zálohu 30–50 % před zahájením
              práce. Chrání OSVČ před situací, kdy klient odmítne zaplatit po dodání výstupu.
            </p>
          </div>
        </div>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="autorska-prava">
        <h2>4. Autorská práva a výstupy spolupráce</h2>
        <p>
          Pokud OSVČ vytváří texty, grafiku, software, fotografie nebo jiná autorská díla, musí
          smlouva řešit, kdo je vlastníkem výstupů. Bez smluvní úpravy platí, že autor (OSVČ)
          si ponechává autorská práva a klient má pouze licenci k užití.
        </p>
        <div className="rows">
          <div>
            <p><strong>Licenční model</strong></p>
            <p>
              OSVČ si ponechává autorská práva a poskytuje klientovi licenci k užití díla.
              Rozsah licence (teritorium, způsoby užití, exkluzivita) musí být přesně sjednán.
              Vhodné pro fotografy, ilustrátory nebo agentury.
            </p>
          </div>
          <div>
            <p><strong>Převod autorských práv</strong></p>
            <p>
              OSVČ převede veškerá majetková autorská práva na klienta. Obvyklé u vývoje softwaru
              nebo tvorby marketingových materiálů. Musí být sjednáno výslovně a zpravidla za vyšší
              odměnu.
            </p>
          </div>
        </div>
        <p className="post-note">
          <strong>Pozor:</strong> Morální autorská práva (právo být uveden jako autor, právo na nedotknutelnost díla)
          nelze převést — zůstávají autorovi vždy.
        </p>
      </section>
      {/* ── MID CTA ─────────────────────────────── */}
      <ContextualProductOffer
        {...getContextualOffer('cooperation')}
        articleSlug="smlouva-o-spolupraci-2026"
      />
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="svarcsystem">
        <h2>5. Švarcsystém — jak se chránit</h2>
        <p>
          Švarcsystém je nelegální zastřený pracovní poměr — situace, kdy OSVČ fakticky pracuje
          jako zaměstnanec, ale formálně fakturuje jako podnikatel. Hrozí pokuta pro klienta až
          10 milionů Kč a doměření odvodů za celou dobu spolupráce.
        </p>
        <div className="rows">
          <div>
            <p><strong>Znaky švarcsystému</strong></p>
            <ul>
              <li>Jeden klient = 100 % příjmů OSVČ</li>
              <li>Pevná pracovní doba a místo výkonu</li>
              <li>Práce dle pokynů klienta (ne vlastní metodou)</li>
              <li>Klient poskytuje nástroje a vybavení</li>
              <li>Zákaz práce pro jiné klienty</li>
            </ul>
          </div>
          <div>
            <p><strong>Jak se chránit</strong></p>
            <ul>
              <li>Pracujte pro více klientů</li>
              <li>Smlouva definuje výstupy, ne pracovní dobu</li>
              <li>Vlastní vybavení a pracovní prostředky</li>
              <li>Svoboda volby metod a postupů</li>
              <li>Žádný zákaz konkurence ve smlouvě</li>
            </ul>
          </div>
        </div>
      </section>
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>6. Nejčastější chyby</h2>
        <div className="rows">
          {[
            { n: '1', title: 'Vágní předmět spolupráce', body: 'Smlouva říká „marketingová podpora" bez konkrétního popisu výkonů. Klient pak očekává víc, než OSVČ plánovala dodat, a spor o honorář je na světě. Vždy popište konkrétní výkony, rozsah a výstupy.' },
            { n: '2', title: 'Žádná splatnost ani úrok z prodlení', body: 'Smlouva neobsahuje splatnost faktur ani sankci za prodlení. Mezi podnikateli je pak cena splatná do 30 dnů (§ 1963 OZ) a při prodlení náleží zákonný úrok (§ 1970 OZ). Vlastní splatnost 14–30 dní a sankce ale předejdou dohadům.' },
            { n: '3', title: 'Nevyřešená autorská práva', body: 'OSVČ dodá web, texty nebo grafiku a smlouva mlčí o vlastnictví. Klient předpokládá, že je vše jeho. OSVČ si myslí, že si ponechává práva. Vždy autorská práva ve smlouvě explicitně ošetřete.' },
            { n: '4', title: 'Žádná výpovědní podmínka', body: 'Spolupráce se pokazí a ani jedna strana neví, jak ji ukončit. Bez výpovědní doby mohou nastat spory o to, zda smlouva trvá a zda vznikl nárok na odměnu. Sjednejte výpovědní dobu a podmínky.' },
            { n: '5', title: 'Ústní dohoda bez smlouvy', body: 'Spolupráce funguje na důvěře a e-mailech. Klient neplatí, OSVČ nemá co předložit soudu. Smlouva musí být písemná — i prostá e-mailová korespondence může být důkazem, ale je to nejisté.' },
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
            'Přesně popište předmět spolupráce — konkrétní výkony a výstupy, ne obecné fráze',
            'Sjednejte splatnost faktur a úrok z prodlení — chrání váš cash flow',
            'Vyřešte autorská práva explicitně — kdo vlastní výstupy spolupráce',
            'Sjednejte výpovědní dobu pro případ ukončení spolupráce',
            'Vyhněte se znakům švarcsystému — pracujte pro více klientů, vlastní metodou',
            'Smlouvu uzavřete vždy písemně — e-mailová výměna je nejistý důkaz',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Standardní smlouva o spolupráci mezi OSVČ nebo freelancerem a klientem — marketingové, IT, konzultační nebo kreativní služby. Pokrývá předmět, honorář, autorská práva a mlčenlivost."
        lawyerSuitable="Spolupráce s vysokým finančním objemem, mezinárodní klienti, složité licenční modely nebo situace blízká švarcsystému, kde je nutná analýza pracovněprávního rizika."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte smlouvu o spolupráci online">
        <p>
          Formulář vás provede každou částí smlouvy — od předmětu přes honorář po autorská práva. PDF ihned.
        </p>
        <p className="post-cta__action">
          <Link
            href="/spoluprace"
            className="site-button-primary w-full sm:w-auto"
          >
            Vytvořit smlouvu o spolupráci
          </Link>
        </p>
        <p className="post-small">Od 99 Kč · Dle OZ · Platné pro 2026</p>
      </ArticleCta>
      {/* ── RELATED ─────────────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/spoluprace', label: 'Vytvořit smlouvu o spolupráci' },
          { href: '/blog/smlouva-o-dilo-2026', label: 'Smlouva o dílo' },
          { href: '/blog/nda-smlouva-mlcenlivost', label: 'NDA smlouva' },
          { href: '/smlouva-o-sluzbach', label: 'Smlouva o službách' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/smlouva-o-spolupraci-2026" cluster="b2b" />
      <RelatedArticles currentSlug="smlouva-o-spolupraci-2026" />
    </article>
  );
}
