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
import {
  DPP_MONTHLY_THRESHOLD_2026_CZK,
  MIN_WAGE_HOURLY_2026_CZK,
  MIN_WAGE_MONTHLY_2026_CZK,
} from '@/lib/legal-constants-2026';

const dppThreshold2026 = DPP_MONTHLY_THRESHOLD_2026_CZK.toLocaleString('cs-CZ');
const minimumMonthlyWage2026 = MIN_WAGE_MONTHLY_2026_CZK.toLocaleString('cs-CZ');
const minimumHourlyWage2026 = MIN_WAGE_HOURLY_2026_CZK.toLocaleString('cs-CZ', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const metadata = blogArticlePageMetadata("dpp-vzor-zdarma-2026", {
  title: "DPP vzor zdarma 2026 — co v něm chybí a proč na tom záleží",
  description: "Stáhnete vzor DPP zdarma — ale je správně pro rok 2026? Porovnáme, co volné šablony vynechávají a kdy se vyplatí použít generátor s citacemi zákoníku práce.",
  keywords: ['DPP vzor zdarma 2026',
    'vzor dpp 2026',
    'dohoda o provedení práce vzor zdarma',
    'DPP šablona 2026',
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
      <ArticleBreadcrumb current="DPP vzor zdarma 2026" />
      {/* Header */}
      <header>
        <h1>
          DPP vzor zdarma 2026 — co v něm chybí a proč na tom záleží
        </h1>
        <p className="post-lead">
          Hledáte vzor dohody o provedení práce ke stažení zdarma? Volné šablony existují — ale většina
          z nich nepočítá se změnami platnými od roku 2024 a 2026. Ukážeme vám konkrétně, co v typickém
          vzoru chybí a kdy to může zaměstnavatele nebo brigádníka skutečně poškodit.
        </p>
        <ArticleMeta
          category="Práce a zaměstnání"
          readTime="7 min čtení"
          dateTime="2026-05-20"
          dateLabel="20. května 2026"
        />
        <ArticleCta title="Vytvořte DPP přímo pro váš případ">
          <p>
            Zadáte jméno, druh práce a odměnu — systém sestaví dohodu se správnými paragrafovými
            citacemi zákoníku práce aktuálními pro rok 2026. PDF ke stažení ihned.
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
            { href: '#zmeny-2026', label: 'Změny v DPP pro rok 2026' },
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
          Většina volně dostupných šablon pochází z let 2019–2022 a nebyla aktualizována po legislativních
          změnách v roce 2024, které zavedly nová pravidla pro zdravotní pojištění a oznamovací povinnost
          zaměstnavatele vůči správě sociálního zabezpečení.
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
          Prošli jsme desítky volně dostupných šablon. Tady jsou nejčastější mezery:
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
              problem: 'Chybí ochrana osobních údajů / GDPR doložka',
              dopad: 'Zaměstnavatel zpracovává osobní údaje brigádníka — bez zákonného základu hrozí pokuta od ÚOOÚ.',
            },
            {
              problem: 'Není zmíněn limit 300 hodin ročně u jednoho zaměstnavatele',
              dopad: 'Zákon limit nestanovuje přímo do smlouvy, ale vynechání může vést k nedorozuměním — zejm. při DPP u více zaměstnavatelů.',
            },
            {
              problem: 'Zastaralé sazby pro odvody',
              dopad: 'Vzory z roku 2022 pracují se starým hraničním příjmem pro zdravotní pojištění. Od roku 2024 platí jiná pravidla.',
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
        <h2>3. Změny v DPP pro rok 2026</h2>
        <p>
          Od roku 2024 platí pro dohody o provedení práce nová pravidla, která zůstávají v platnosti i v roce 2026:
        </p>
        <div className="post-table" role="region" aria-label="Změny v DPP pro rok 2026" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Oblast</th>
                <th scope="col">Pravidlo 2026</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Limit hodin', '300 hodin ročně u jednoho zaměstnavatele (§ 75 ZP)'],
                ['Pojistné a daň', `Pro rok 2026 sledujte rozhodný příjem ${dppThreshold2026} Kč/měsíc; daňový režim závisí na prohlášení poplatníka a konkrétní situaci`],
                ['Zdravotní pojištění', `U DPP vzniká účast při dosažení příjmu ${dppThreshold2026} Kč za měsíc u jednoho zaměstnavatele; hranice 4 500 Kč platí pro DPČ`],
                ['Oznamovací povinnost', 'Od 1. 7. 2026 registrace nebo předregistrace před zahájením práce; úplná registrace do 8 dnů od nástupu'],
                ['Minimální odměna', `Hodinová odměna nesmí být nižší než minimální mzda pro rok 2026 (${minimumMonthlyWage2026} Kč/měs. → ${minimumHourlyWage2026} Kč/hod.)`],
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
          Volné vzory tyto změny zpravidla nezohledňují — jsou statické a neaktualizují se automaticky.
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
              'Blanketní text — nevyplní se automaticky',
              'Zastaralé sazby a pravidla',
              'Chybí citace zákonných paragrafů',
              'Žádná varování u rizikových situací',
              'Nelze přizpůsobit bez znalosti práva',
              'Nelze ověřit datum poslední aktualizace',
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
              'Průběžně aktualizováno pro rok 2026',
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
          body="Vyplníte formulář za 3 minuty — systém sestaví dohodu s aktuálními paragrafovými citacemi a správnými náležitostmi pro rok 2026."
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
          <li>Jde o jednorázovou výpomoc v rodině nebo mezi přáteli na minimální odměnu.</li>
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
        <h2>6. Checklist správné DPP pro rok 2026</h2>
        <p>
          Ať použijete jakýkoliv vzor, zkontrolujte před podpisem těchto 8 bodů:
        </p>
          <ol>
            {[
              'Jméno, adresa a rodné číslo / datum narození obou stran',
              'Přesný druh práce nebo popis pracovního úkolu',
              'Místo nebo oblast výkonu práce',
              `Výše odměny — hodinová nebo úkolová sazba (min. ${minimumHourlyWage2026} Kč/hod. v roce 2026)`,
              'Maximální rozsah práce — ideálně s odkazem na limit 300 hodin ročně (§ 75 ZP)',
              'Způsob a termín vyplacení odměny',
              'Datum uzavření dohody a podpisy obou stran',
              'Registrace nebo předregistrace na ČSSZ před zahájením práce a úplná registrace do 8 dnů od nástupu',
            ].map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
      </section>
      {/* Final CTA */}
      <ArticleCta title="Vytvořte DPP správně napoprvé">
        <p>
          Systém sestaví dohodu o provedení práce přímo z vašich údajů — s citacemi zákoníku práce,
          správnou odměnou a všemi náležitostmi platnými pro rok 2026. Žádné kopírování, žádné
          přepisování jmen v šabloně.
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
      <ArticleLinks
        title="Související články"
        links={[
          { href: '/blog/dpp-dohoda-provedeni-prace', label: 'DPP 2026 — limity, odvody a jak ji správně napsat' },
          { href: '/blog/dpp-dpc-porovnani-2026', label: 'DPP vs. DPČ — kdy použít kterou dohodu' },
        ]}
      />
      <RelatedContracts currentHref="/blog/dpp-vzor-zdarma-2026" cluster="prace" />
      <RelatedArticles currentSlug="dpp-vzor-zdarma-2026" />
    </article>
  );
}
