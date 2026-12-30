import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import Link from 'next/link';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleCta, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';
import { getContextualOffer } from '@/lib/marketing/contextual-offers';
import { getMonetizationPolicy } from '@/lib/monetization-policy';
import OfficialSources from '@/app/components/blog/OfficialSources';
import { DPP_SOURCES, dppThreshold2026, dppThreshold2027, hourlyMinimums } from '@/lib/legal/dpp-guide';

export const metadata = blogArticlePageMetadata("dpp-vzor-zdarma-2026", {
  title: "DPP vzor zdarma: co ověřit pro roky 2026 a 2027",
  keywords: ['DPP vzor zdarma',
    'vzor DPP 2027',
    'dohoda o provedení práce vzor zdarma',
    'DPP šablona',
    'dohoda o provedení práce ke stažení',
    'generátor DPP online',],
});

export default function DppVzorZdarmaPage() {
  const dppOffer = getContextualOffer('dpp');
  const freeBasic = getMonetizationPolicy('dpp', 'cs').mode === 'free_experiment';

  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="dpp-vzor-zdarma-2026" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="DPP vzor zdarma" />
      {/* Header */}
      <header>
        <h1>
          DPP vzor zdarma: co ověřit pro roky 2026 a 2027
        </h1>
        <p className="post-lead">
          Hledáte vzor dohody o provedení práce ke stažení zdarma? Před podpisem si ověřte,
          na jak dlouho dohodu uzavíráte a jak se počítá odměna. Ukážeme, které údaje ve vzoru
          zkontrolovat a co se od ledna 2027 mění v odvodech a daních.
        </p>
        <ArticleMeta
          category="Práce a zaměstnání"
          readTime="7 min čtení"
          dateTime="2026-05-20"
          dateLabel="20. května 2026"
          dateModified="2026-12-30"
          dateModifiedLabel="30. prosince 2026"
        />
        <ArticleCta title="Vytvořte DPP přímo pro váš případ">
          <p>
            Zadáte druh práce, dobu trvání a odměnu. Formulář zkontroluje hodinovou sazbu
            podle období práce a připraví dohodu v PDF.
          </p>
          <p className="post-cta__action">
            <Link
              href="/dpp"
              className="site-button-primary w-full sm:w-auto"
            >
              {dppOffer.cta}
            </Link>
          </p>
        </ArticleCta>
      </header>
      {/* TOC */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#vzory-zdarma', label: 'Kde vzory DPP zdarma najdete' },
            { href: '#co-chybi', label: 'Co volné vzory typicky vynechávají' },
            { href: '#zmeny-2026', label: 'DPP v letech 2026 a 2027' },
            { href: '#porovnani', label: 'Vzor zdarma vs. generátor — srovnání' },
            { href: '#kdy-zdarma-staci', label: 'Kdy vzor zdarma stačí' },
            { href: '#checklist', label: 'Checklist správné DPP' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* SECTION 1 */}
      <section id="vzory-zdarma">
        <h2>1. Kde vzory DPP zdarma najdete</h2>
        <p>
          Bezplatné vzory dohody o provedení práce nabízí řada webů — portály pro zaměstnavatele, HR blogy
          i stránky účetních firem. Na první pohled vypadají použitelně: obsahují strany, druh práce,
          odměnu a datum. Problém je v detailech.
        </p>
        <p>
          Při použití starší šablony zkontrolujte zejména minimální hodinovou odměnu.
          Přihlášení zaměstnance k ČSSZ musíte vyřídit samostatně.
        </p>
        <ArticleTrustBox
          generatorSuitable="Pravidelná brigáda, přivýdělek nebo jednorázový úkol — DPP se vyplatí vytvořit přesně pro vaši situaci, nikoliv přepisovat obecnou šablonu."
          lawyerSuitable="Pracovník z jiného státu EU, souběh více DPP u jednoho zaměstnavatele nebo nejasnost kolem zdravotního pojištění — konzultujte s odborníkem."
        />
      </section>
      {/* SECTION 2 */}
      <section id="co-chybi">
        <h2>2. Co volné vzory typicky vynechávají</h2>
        <p>
          Před podpisem prověřte zejména následující body.
        </p>
        <div className="rows">
          {[
            {
              problem: 'Chybí vymezení místa výkonu práce',
              dopad: 'Místo výkonu práce není podle § 75 ZP povinnou náležitostí dohody, zaměstnavatel o něm ale musí zaměstnance písemně informovat do 7 dnů od započetí práce (§ 77a ZP). Praktické je uvést ho rovnou v dohodě.',
            },
            {
              problem: 'Není uveden způsob odměňování',
              dopad: 'Odměna musí být v dohodě sjednána písemně (§ 138 ZP). Vzory bez konkrétní hodinové nebo úkolové sazby jsou právně problematické.',
            },
            {
              problem: 'Zbytečné osobní údaje',
              dopad: 'Do dohody doplňte údaje potřebné k identifikaci stran. Údaje pro zákonná hlášení může zaměstnavatel shromáždit zvlášť.',
            },
            {
              problem: 'Není zmíněn limit 300 hodin ročně u jednoho zaměstnavatele',
              dopad: 'Sčítají se hodiny odpracované na všech DPP u stejného zaměstnavatele v kalendářním roce. U každého zaměstnavatele se limit posuzuje zvlášť.',
            },
            {
              problem: 'Zastaralé sazby pro odvody',
              dopad: 'Ověřte hranici pro příslušný rok. Při jejím dosažení už z DPP vzniká účast na pojištění.',
            },
          ].map(item => (
            <div key={item.problem}>
              <p><strong>{item.problem}</strong></p>
              <p>{item.dopad}</p>
            </div>
          ))}
        </div>
      </section>
      {/* SECTION 3 */}
      <section id="zmeny-2026">
        <h2>3. DPP v letech 2026 a 2027</h2>
        <p>
          Pro výši pojistného a daně záleží na měsíci zúčtování příjmů. U minimální odměny rozhoduje období výkonu práce.
        </p>
        <div className="post-table" role="region" aria-label="DPP v letech 2026 a 2027" tabIndex={0}>
          <table className="min-w-0">
            <thead>
              <tr>
                <th scope="col">Oblast</th>
                <th scope="col">Co zkontrolovat</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Limit hodin', '300 hodin ročně u jednoho zaměstnavatele (§ 75 ZP)'],
                ['Pojistné', `Sečtěte započitatelné příjmy ze všech DPP za měsíc u jednoho zaměstnavatele. Sociální a zdravotní pojištění se odvádí od ${dppThreshold2026} Kč v roce 2026 a od ${dppThreshold2027} Kč v roce 2027 včetně.`],
                ['Daň u DPP', 'Pod hranicí pojistného bez prohlášení poplatníka se v roce 2026 uplatní 15% srážková daň, v roce 2027 pak 15% záloha ze samostatného základu daně bez měsíčních slev. Při dosažení hranice nebo s prohlášením se uplatní běžná záloha.'],
                ['DPČ', 'U zdravotního pojištění je měsíční hranice pro DPČ 4 500 Kč v roce 2026 a 5 000 Kč v roce 2027.'],
                ['ČSSZ', 'Od 1. 7. 2026 přihlaste zaměstnance před zahájením práce i u DPP bez pojistného. U občana ČR lze využít předregistraci a údaje doplnit do 8 dnů od nástupu. Zahraničního zaměstnance přihlaste předem v plném rozsahu.'],
                ['Odměna', `Při stanovené týdenní pracovní době 40 hodin činí hodinové minimum ${hourlyMinimums}. U úkolové odměny ověřte přepočet na odpracovanou hodinu.`],
              ].map(([oblast, pravidlo]) => (
                <tr key={oblast}>
                  <td>{oblast}</td>
                  <td>{pravidlo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Při přechodu mezi roky pozor na prosincovou odměnu. Pokud je zúčtovaná za prosinec 2026 a vyplacená v běžném lednovém termínu, může ještě podléhat srážkové dani.
        </p>
      </section>
      {/* SECTION 4 */}
      <section id="porovnani">
        <h2>4. Vzor zdarma vs. generátor — srovnání</h2>
        <div className="rows">
          <div>
            <p><strong>Vzor ke stažení zdarma</strong></p>
            <ul>
            {[
              'Údaje o stranách a práci doplníte ručně',
              'Sazby a pravidla ověřte pro období práce',
              'Případné odkazy na zákon porovnejte s aktuálním zněním',
              'Zkontrolujte datum poslední aktualizace',
            ].map(line => (
              <li key={line}>{line}</li>
            ))}
            </ul>
          </div>
          <div>
            <p><strong>Generátor SmlouvaHned</strong></p>
            <ul>
            {[
              'Dokument sestavený z vašich konkrétních údajů',
              'Kontrola minimální sazby pro roky 2026 a 2027',
              'Citace § 75 a dalších ustanovení ZP přímo v textu',
              'Varování při překročení limitu nebo rizikových volbách',
              'Přizpůsobí se druhu práce, odměně i době trvání',
              freeBasic
                ? 'Základní PDF ihned ke stažení zdarma, bez registrace'
                : 'PDF ihned ke stažení po platbě',
            ].map(line => (
              <li key={line}>{line}</li>
            ))}
            </ul>
          </div>
        </div>
        <ArticleInlineCta
          href="/dpp"
          title={dppOffer.title}
          body="Formulář vás provede sjednáním práce, délky dohody a odměny."
          buttonLabel={dppOffer.cta}
          articleSlug="dpp-vzor-zdarma-2026"
        />
      </section>
      {/* SECTION 5 */}
      <section id="kdy-zdarma-staci">
        <h2>5. Kdy vzor zdarma stačí</h2>
        <p>
          Chceme být féroví — volný vzor může v určitých situacích posloužit:
        </p>
        <ul>
          <li>Jde o jednorázovou práci s jasným rozsahem a způsobem odměňování.</li>
          <li>Obě strany si jsou vědomy limitů a podmínek a vzor slouží jen jako písemné zachycení ústní dohody.</li>
          <li>Zaměstnavatel má vlastního HR právníka, který vzor před podpisem zkontroluje.</li>
        </ul>
        <p>
          Ve všech ostatních případech — pravidelná brigáda, vyšší odměna, pracovník z jiného státu EU,
          nebo opakující se spolupráce — se vyplatí mít dokument sestavený pro konkrétní situaci,
          nikoliv obecnou šablonu.
        </p>
      </section>
      {/* SECTION 6 */}
      <section id="checklist">
        <h2>6. Kontrolní seznam před podpisem DPP</h2>
        <p>
          Ať použijete jakýkoliv vzor, zkontrolujte před podpisem těchto 8 bodů:
        </p>
          <ol>
            {[
              'Jednoznačná identifikace zaměstnance a zaměstnavatele',
              'Sjednané práce a doba, na kterou se dohoda uzavírá',
              'Místo nebo oblast výkonu práce',
              `Odměna a podmínky jejího poskytování. Hodinové minimum při stanovených 40 hodinách týdně je ${hourlyMinimums}`,
              'Maximální rozsah práce — ideálně s odkazem na limit 300 hodin ročně (§ 75 ZP)',
              'Způsob a termín vyplacení odměny',
              'Datum uzavření dohody a podpisy obou stran',
              'Přihlášení na ČSSZ před zahájením práce podle pravidel výše',
            ].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
      </section>
      {/* Final CTA */}
      <ArticleCta title="Vytvořte DPP správně napoprvé">
        <p>
          Z vyplněných údajů získáte dohodu o provedení práce s popisem práce, dobou trvání a odměnou.
        </p>
        <p className="post-cta__action">
          <Link
            href="/dpp"
            className="site-button-primary w-full sm:w-auto"
          >
            {dppOffer.cta}
          </Link>
        </p>
      </ArticleCta>
      {/* Related */}
      <OfficialSources sources={DPP_SOURCES} />
      <ArticleLinks
        title="Související články"
        links={[
          { href: '/blog/dpp-dohoda-provedeni-prace', label: 'DPP 2026 a 2027: limit 300 hodin, odvody a daně' },
          { href: '/blog/dpp-dpc-porovnani-2026', label: 'DPP vs. DPČ — kdy použít kterou dohodu' },
        ]}
      />
      <RelatedContracts currentHref="/blog/dpp-vzor-zdarma-2026" cluster="prace" />
      <RelatedArticles currentSlug="dpp-vzor-zdarma-2026" />
    </article>
  );
}
