import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import { getBlogHreflangAlternates } from '@/lib/seo/blog-hreflang-clusters';
import { canonicalUrl } from '@/lib/seo/site';
import Link from 'next/link';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import RelatedArticles from '@/app/components/blog/RelatedArticles';
import { ArticleBreadcrumb, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';

const SLUG = 'proc-smlouvahned-misto-vzoru-2026';

export const metadata = {
  ...blogArticlePageMetadata(SLUG, {
    title: 'Proč zvolit SmlouvaHned místo staženého vzoru smlouvy (2026)',
    description:
      'Srovnání vzoru z internetu, generického generátoru a SmlouvaHned — § u klauzulí, upozornění ve formuláři a náhled před stažením PDF.',
    keywords: [
      'proč smlouvahned',
      'smlouvahned vs vzor',
      'generátor smluv online',
      'stažený vzor smlouvy',
      'smlouva s paragrafy',
      'online smlouva vs šablona',
      'smlouvahned recenze',
      'alternativa vzoru smlouvy 2026',
    ],
  }),
  alternates: {
    canonical: canonicalUrl(`/blog/${SLUG}`),
    languages: getBlogHreflangAlternates(SLUG),
  },
};

const faq = [
  {
    q: 'Čím se SmlouvaHned liší od staženého vzoru smlouvy?',
    a: 'Stažený soubor je statická šablona — údaje dopisujete ručně a nevíte dopředu, jak bude finální text vypadat. SmlouvaHned sestaví PDF z vašeho formuláře, u klíčových klauzulí uvádí § OZ nebo ZP a u rizikových voleb zobrazí upozornění ještě při vyplňování.',
  },
  {
    q: 'Je SmlouvaHned advokátní kancelář?',
    a: 'Ne. Jde o softwarový nástroj pro automatizovanou tvorbu standardizovaných dokumentů. Neposkytuje individuální právní služby ve smyslu zákona o advokacii.',
  },
  {
    q: 'Kdy nestačí generátor a patří věc advokátovi?',
    a: 'Při probíhajícím sporu, komerčním nájmu, nestandardním pracovním poměru, insolvenci, trestní odpovědnosti nebo transakci, kde potřebujete individuální posouzení konkrétní situace.',
  },
  {
    q: 'Musím smlouvu podepsat hned po vygenerování?',
    a: 'Ne. Nejdřív projdete formulář, zkontrolujete náhled a teprve pak rozhodnete, jestli PDF stáhnete. Máte čas porovnat text s tím, na čem jste se domluvili.',
  },
  {
    q: 'Funguje to i pro cizince, kteří neumí plynně česky?',
    a: 'U vybraných typů smluv lze formulář vyplnit s anglickou nebo ukrajinskou nápovědou. Výstupní smlouva zůstává primárně v češtině — u nájmu může být součástí i vysvětlující překlad, který není úřední.',
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export default function ProcSmlouvahnedMistoVzoru2026Page() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug={SLUG} datePublished="2026-07-01" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />
      <ArticleBreadcrumb current="Proč SmlouvaHned místo vzoru" />
      <header>
        <h1>
          Proč zvolit SmlouvaHned místo staženého vzoru smlouvy (2026)
        </h1>
        <p className="post-lead">
          Hledáte „nájemní smlouva vzor“ nebo „kupní smlouva ke stažení“? Většina lidí začne u souboru z
          internetu. Tento článek vysvětlí, kde statická šablona končí, co typicky chybí u generických
          generátorů a proč dává smysl projít strukturovaný formulář s náhledem — bez slibů právní
          služby.
        </p>
        <ArticleMeta
          category="Obecné a praktické"
          readTime="9 min čtení"
          dateTime="2026-07-01"
          dateLabel="1. července 2026"
        />
        <div className="mt-3 flex flex-wrap gap-x-7 text-base">
          <Link
            href="/blog/expat/why-smlouvahned-not-template-2026-guide-en"
            hrefLang="en"
            className="link-gold-elegant post-cta__link"
          >
            English version
          </Link>
          <Link
            href="/blog/expat/why-smlouvahned-not-template-2026-guide-ua"
            hrefLang="uk"
            className="link-gold-elegant post-cta__link"
          >
            Українська версія
          </Link>
        </div>
        <ArticleInlineCta
          title="Chcete rovnou do formuláře?"
          body="Vyberte typ smlouvy, projděte krok za krokem a zkontrolujte náhled dokumentu před stažením PDF."
          buttonLabel="Přejít na generátor smluv"
          href="/"
          articleSlug={SLUG}
        />
      </header>
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#proc-lide-hledaji-vzor', label: 'Proč lidé stále sahají po vzoru z webu' },
            { href: '#limity-vzoru', label: 'Co umí stažený vzor — a co ne' },
            { href: '#genericke-generatory', label: 'Generické generátory a jejich slepá místa' },
            { href: '#smlouvahned-jinak', label: 'Jak pracuje SmlouvaHned' },
            { href: '#srovnani', label: 'Praktické srovnání' },
            { href: '#cizinci', label: 'Pro cizince: formulář EN/UA, smlouva v češtině' },
            { href: '#advokat', label: 'Kdy už patříte k advokátovi' },
            { href: '#faq', label: 'Časté otázky' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      <section id="proc-lide-hledaji-vzor">
        <h2>
          1. Proč lidé stále sahají po vzoru z webu
        </h2>
        <p>
          Vyhledávání „vzor smlouvy“ je pořád nejčastější první krok. Soubor z fóra nebo katalogu dokumentů
          vypadá rychle — otevřete Word, dopíšete jména a tisknete. Pro jednoduchou jednorázovou věc to
          někdy stačí.
        </p>
        <p>
          Problém nastane, když smlouva má být konkrétní: jiná výše kauce, jiný termín předání auta,
          jiná doba výpovědi u nájmu. Šablona nezná vaše domluvy. Vy ji musíte dohledat v textu, ručně
          upravit a doufat, že jste nevynechali klauzuli, která se u daného typu smlouvy běžně řeší.
        </p>
      </section>
      <section id="limity-vzoru">
        <h2>
          2. Co umí stažený vzor — a co ne
        </h2>
        <p>
          Statický PDF nebo DOCX je obecný text. Neptejte se vás na strany, částky ani termíny. Neupozorní
          vás, když zvolíte neobvyklou pokutu nebo chybí souhlas pronajímatele s podnájmem.
        </p>
        <ul>
          {[
            'Ruční dopisování — snadno zůstanou zástupné symboly nebo nesoulad v datech',
            'Bez odkazu na § OZ nebo zákoníku práce u jednotlivých ustanovení',
            'Bez náhledu finální podoby dokumentu před tiskem',
            'Obvykle jen jeden typ smlouvy — bez navazujícího předávacího protokolu',
          ].map((item) => (
            <li key={item}>
              {item}
            </li>
          ))}
        </ul>
        <p className="post-note">
          <strong>Praktická poznámka:</strong> Vzor z internetu neřeší, jestli
          jste sjednali podmínky, které zákon umožňuje nebo naopak omezuje — jen nabízí obecnou formulaci.
          Posouzení konkrétní věci patří advokátovi.
        </p>
      </section>
      <section id="genericke-generatory">
        <h2>
          3. Generické generátory a jejich slepá místa
        </h2>
        <p>
          Online generátory „na pár kliků“ často vypíší text bez kontextu zákona. Některé schovávají
          důležité klauzule do vyšší varianty dokumentu. Jiné neukážou celý obsah, dokud neprojdete celým
          procesem.
        </p>
        <p>
          U cizinců v ČR je další bariéra: formulář i PDF zůstávají jen v češtině, takže podepisujete text,
          kterému nerozumíte do detailu. To nenahrazuje advokáta — ale vysvětlující vedení formuláře může
          snížit riziko přehlédnutí zásadních bodů.
        </p>
      </section>
      <section id="smlouvahned-jinak">
        <h2>4. Jak pracuje SmlouvaHned</h2>
        <p>
          SmlouvaHned je softwarový nástroj pro typické situace, kdy se strany shodly a chtějí podmínky
          zachytit písemně. Nejde o advokátní kancelář — neposkytuje individuální právní službu.
        </p>
        <p>
          Postup je jiný než u staženého souboru: nejdřív formulář, pak náhled, teprve potom rozhodnutí o
          stažení PDF sestaveného z vašich odpovědí.
        </p>
        <div className="rows">
          {[
            {
              t: '§ u klauzulí',
              d: 'U důležitých ustanovení v PDF uvidíte, na který paragraf OZ nebo ZP text navazuje.',
            },
            {
              t: 'Upozornění ve formuláři',
              d: 'Při rizikových volbách se zobrazí hint — informativní, ne posouzení vaší věci.',
            },
            {
              t: 'Klauzule, na které se zapomíná',
              d: 'Kauce, předání vozidla, záruky u díla — v rozšířené variantě dokumentu.',
            },
            {
              t: '14 typů smluv',
              d: 'Nájem, prodej auta, práce, DPP, NDA, plná moc a další v jednom nástroji.',
            },
          ].map((item) => (
            <div key={item.t}>
              <p><strong>{item.t}</strong></p>
              <p>{item.d}</p>
            </div>
          ))}
        </div>
        <p>
          Více o metodice a limitech nástroje na{' '}
          <Link href="/o-projektu">
            stránce O projektu
          </Link>
          .
        </p>
      </section>
      <section id="srovnani">
        <h2>5. Praktické srovnání</h2>
        <div className="post-table" role="region" aria-label="Praktické srovnání" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Kritérium</th>
                <th scope="col">Vzor z webu</th>
                <th scope="col">SmlouvaHned</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Vaše údaje v dokumentu', 'Ruční dopisování', 'PDF z formuláře'],
                ['Odkaz na zákon u klauzulí', 'Obvykle ne', '§ OZ / ZP u klíčových bodů'],
                ['Upozornění při vyplnění', 'Ne', 'Ano u rizikových voleb'],
                ['Náhled před stažením', 'Ne', 'Ano'],
                ['EN/UA vedení formuláře', 'Ne', 'U vybraných typů'],
              ].map(([k, a, b]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section id="cizinci">
        <h2>
          6. Pro cizince: formulář EN/UA, smlouva v češtině
        </h2>
        <p>
          V Česku podepisujete smlouvy primárně v češtině. U vybraných dokumentů můžete formulář vyplnit s
          anglickou nebo ukrajinskou nápovědou. U nájemní smlouvy může PDF obsahovat i vysvětlující překlad —
          ten není úřední; v případě rozporu platí české znění.
        </p>
        <p>
          Anglická a ukrajinská verze tohoto článku najdete v odkazech nahoře. Přehled všech expat průvodců
          je na{' '}
          <Link href="/en">
            /en
          </Link>{' '}
          a{' '}
          <Link href="/ua">
            /ua
          </Link>
          .
        </p>
      </section>
      <section id="advokat">
        <h2>
          7. Kdy už patříte k advokátovi
        </h2>
        <p>
          Generátor ani vzor nenahradí advokáta, pokud řešíte spor, komerční nájem, kolektivní vyjednávání,
          insolvenci, trestní odpovědnost nebo imigrační řízení vyžadující ověřené dokumenty.
        </p>
        <ArticleTrustBox
          generatorSuitable="Běžný nájem bytu, prodej auta mezi soukromníky, DPP, plná moc nebo smlouva o dílo — když jsou podmínky domluvené a typické."
          lawyerSuitable="Spory, nestandardní ujednání, vysoké hodnoty transakcí, firemní režimy a vše, kde potřebujete posouzení konkrétní situace."
        />
      </section>
      <section id="faq">
        <h2>8. Časté otázky</h2>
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
      <ArticleInlineCta
        title="Projděte formulář a zkontrolujte náhled"
        body="Vyberte typ smlouvy, doplňte údaje a porovnejte náhled s tím, na čem jste se domluvili — teprve pak stáhnete PDF."
        buttonLabel="Otevřít generátor smluv"
        href="/"
        articleSlug={SLUG}
      />
      <ArticleLinks
        links={[
          { href: '/o-projektu', label: 'Jak nástroj funguje' },
          { href: '/najem', label: 'Nájemní smlouva online' },
          { href: '/blog/najemni-smlouva-vzor-2026', label: 'Nájemní smlouva vzor 2026' },
          { href: '/blog/expat/foreigners-czech-contracts-guide-en', label: 'Guides for foreigners (EN)' },
        ]}
      />
      <RelatedArticles currentSlug={SLUG} />
    </article>
  );
}
