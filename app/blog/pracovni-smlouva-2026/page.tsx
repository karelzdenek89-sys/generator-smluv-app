import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import Link from 'next/link';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import ContextualProductOffer from '@/app/components/marketing/ContextualProductOffer';
import { getContextualOffer } from '@/lib/marketing/contextual-offers';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';
import { faqPageSchema, jsonLdScript } from '@/lib/schemas';

const faq = [
  {
    q: 'Co musí pracovní smlouva obsahovat podle zákona?',
    a: 'Zákoník práce vyžaduje druh práce, místo výkonu práce a den nástupu. Další podmínky lze uvést ve smlouvě nebo v samostatných dokumentech, například mzdovém výměru.',
  },
  {
    q: 'Kdy použít pracovní smlouvu místo DPP nebo DPČ?',
    a: 'Pracovní smlouva je vhodná pro pravidelný pracovní poměr s plným rozshem práv a povinností. DPP nebo DPČ se hodí pro krátkodobou nebo příležitostnou práci do zákonných limitů hodin.',
  },
  {
    q: 'Musí být mzda přímo ve smlouvě?',
    a: 'Ne. Výši mzdy lze uvést v pracovní smlouvě nebo v samostatném mzdovém výměru. Důležité je, aby zaměstnanec měl písemně sjednané mzdové podmínky.',
  },
  {
    q: 'Jak dlouhá může být zkušební doba?',
    a: 'U běžného zaměstnance maximálně 4 měsíce, u vedoucího zaměstnance 8 měsíců. Musí být sjednána nejpozději v den nástupu do práce.',
  },
  {
    q: 'Nahrazuje online generátor právní poradenství?',
    a: 'Ne. Generátor připraví standardizovaný dokument podle vámi zadaných údajů. U agenturního zaměstnávání, cizinců nebo složitých konkurenčních doložek je vhodné obrátit se na advokáta.',
  },
];

const faqSchema = faqPageSchema(faq.map((item) => ({ question: item.q, answer: item.a })));

export const metadata = blogArticlePageMetadata("pracovni-smlouva-2026", {
  title: "Pracovní smlouva vzor 2026 | Co musí obsahovat",
  description: "Co musí obsahovat pracovní smlouva v roce 2026, na co si dát pozor před podpisem a kdy použít pracovní smlouvu místo DPP nebo DPČ.",
  keywords: ['pracovní smlouva vzor 2026',
    'co musí obsahovat pracovní smlouva',
    'pracovní smlouva zákoník práce',
    'pracovní smlouva zkušební doba',
    'pracovní smlouva chyby',
    'pracovní smlouva zaměstnanec',
    'jak napsat pracovní smlouvu',],
});

export default function PracovniSmlouvaVzor2026Page() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="pracovni-smlouva-2026" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faqSchema) }}
      />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Pracovní smlouva vzor 2026" />
      {/* Article header */}
      <header>
        <h1>
          Pracovní smlouva vzor 2026: Co musí obsahovat
        </h1>
        <p className="post-lead">
          Přijímáte nového zaměstnance nebo si nejste jisti, zda vaše pracovní smlouva splňuje zákonné
          požadavky? Zákoník práce je přísný — smlouva bez povinných náležitostí nebo s neplatnými
          ustanoveními vás jako zaměstnavatele vystavuje zbytečnému riziku.
        </p>
        <ArticleMeta
          category="Práce a zaměstnání"
          readTime="9 min čtení"
          dateTime="2026-03-20"
          dateLabel="20. března 2026"
        />
        <ArticleInlineCta
          title="Potřebujete pracovní smlouvu k podpisu?"
          body="Připravte si údaje zaměstnavatele a zaměstnance, druh práce, pracoviště, nástup a mzdu. Vyplnění a náhled jsou bez platby; stažení hotového dokumentu je placené. Standard od 99 Kč · Rozšířená varianta od 199 Kč. Konkrétní doporučení podle zadané situace uvidíte před objednávkou. Bez registrace a předplatného."
          buttonLabel="Vyplnit pracovní smlouvu"
          href="/pracovni#formular"
          articleSlug="pracovni-smlouva-2026"
        />
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#tri-povinne-nalezitosti', label: 'Tři povinné náležitosti dle zákoníku práce' },
            { href: '#co-smlouva-obsahovat-musi', label: 'Co smlouva obsahovat musí a co doporučujeme přidat' },
            { href: '#zkusebni-doba', label: 'Zkušební doba: pravidla a chyby' },
            { href: '#mzda-a-precsas', label: 'Mzda, přesčas a benefity ve smlouvě' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby zaměstnavatelů' },
            { href: '#vypoved', label: 'Výpověď a skončení pracovního poměru' },
            { href: '#checklist', label: 'Checklist před podpisem' },
            { href: '#zaver', label: 'Shrnutí a doporučení' },
            { href: '#faq', label: 'Časté otázky' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="tri-povinne-nalezitosti">
        <h2>1. Tři povinné náležitosti dle zákoníku práce</h2>
        <p>
          Pracovní smlouva se řídí <strong>zákonem č. 262/2006 Sb. (zákoník práce)</strong>.
          Na rozdíl od smluv dle občanského zákoníku je zákoník práce kogentní — mnohá jeho ustanovení
          nelze smluvně obejít v neprospěch zaměstnance.
        </p>
        <p>
          Zákon v <strong>§ 34 odst. 1 zákoníku práce</strong> stanoví tři povinné
          náležitosti, bez nichž pracovní smlouva není platně uzavřena:
        </p>
        <ol className="rows">
          {[
            {
              n: '1',
              t: 'Druh práce',
              d: 'Co přesně bude zaměstnanec vykonávat. Čím přesnější popis, tím snazší je hodnotit, zda zaměstnanec plní, co má.',
            },
            {
              n: '2',
              t: 'Místo výkonu práce',
              d: 'Konkrétní adresa pracoviště. Může být i více míst nebo celé území ČR — záleží na dohodě.',
            },
            {
              n: '3',
              t: 'Den nástupu do práce',
              d: 'Přesné datum prvního pracovního dne. Od tohoto dne vzniká pracovní poměr a práva i povinnosti obou stran.',
            },
          ].map(i => (
            <li key={i.n}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </li>
          ))}
        </ol>
        <p className="post-note">
          <strong>Klíčové:</strong> Chybí-li ve smlouvě byť jedna z těchto tří náležitostí,
          pracovní poměr sice může fakticky vzniknout (zaměstnanec začne pracovat), ale smlouva je vadná.
          To může způsobit komplikace při výpovědi nebo sporech. Vždy ověřte, že smlouva všechny tři
          obsahuje ještě před podpisem.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="co-smlouva-obsahovat-musi">
        <h2>2. Co smlouva obsahovat musí a co doporučujeme přidat</h2>
        <h3>Zákonem vyžadované informace</h3>
        <p>
          Mimo tří povinných náležitostí musí zaměstnavatel zaměstnanci poskytnout — buď přímo ve smlouvě,
          nebo v samostatném dokumentu (§ 37 ZP) — tyto informace:
        </p>
        <ul>
          <li>Délka dovolené a způsob jejího čerpání</li>
          <li>Výpovědní lhůty</li>
          <li>Délka pracovní doby a její rozvržení</li>
          <li>Mzdové nebo platové podmínky (výše mzdy nebo odkaz na kolektivní smlouvu)</li>
          <li>Druh a rozsah výkonu práce (pokud není ve smlouvě)</li>
        </ul>
        <h3>Doporučená ujednání</h3>
        <ul>
          <li>
            <strong>Mlčenlivost a ochrana obchodního tajemství</strong> — bez tohoto ustanovení je ochrana
            informací v zákoníku práce minimální. Mlčenlivost může být sjednána i pro dobu po skončení
            pracovního poměru.
          </li>
          <li>
            <strong>Konkurenční doložka</strong> — zakazuje zaměstnanci po skončení pracovního poměru
            pracovat pro konkurenci (max. 1 rok, § 310 ZP). Musí být kompenzována alespoň polovinou průměrného
            výdělku za každý měsíc plnění.
          </li>
          <li>
            <strong>Práce z domova (home office)</strong> — podmínky a rozsah práce z domova, příspěvek
            na náklady. Zákoník práce vyžaduje pro home office písemnou dohodu od roku 2023.
          </li>
          <li>
            <strong>Odpovědnost za škodu a svěřené hodnoty</strong> — pokud zaměstnanec hospodaří
            s penězi nebo zbožím, je vhodné uzavřít dohodu o hmotné odpovědnosti.
          </li>
        </ul>
        <ArticleInlineCta
          title="Pracovní smlouva online"
          body="Pracovní smlouva na SmlouvaHned pokrývá všechny zákonné náležitosti i doporučená ujednání — mlčenlivost, home office i zkušební dobu."
          buttonLabel="Vytvořit pracovní smlouvu"
          href="/pracovni"
          variant="subtle"
          articleSlug="pracovni-smlouva-2026"
        />
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="zkusebni-doba">
        <h2>3. Zkušební doba: pravidla a chyby</h2>
        <p>
          Zkušební doba je jedním z nejčastějších témat pracovních smluv — a zároveň zdrojem mnoha chyb.
          Řídí se <strong>§ 35 zákoníku práce</strong>.
        </p>
        <div className="rows">
          {[
            { t: 'Délka zkušební doby', d: 'Max. 4 měsíce (zaměstnanec), max. 8 měsíců (vedoucí zaměstnanec) — dle aktuálního znění § 35 zákoníku práce. Kratší zkušební dobu lze sjednat — delší ne.' },
            { t: 'Kdy musí být sjednána', d: 'Písemně nejpozději v den vzniku pracovního poměru. Dokud běží, mohou ji strany písemnou dohodou prodloužit, ale jen do zákonného maxima.' },
            { t: 'Nesmí přesáhnout polovinu doby', d: 'U pracovního poměru na dobu určitou nesmí zkušební doba přesáhnout polovinu sjednané doby trvání.' },
            { t: 'Prodloužení pro nemoc a překážky', d: 'Zkušební doba se prodlužuje o dny, kdy zaměstnanec nepracoval pro překážky v práci nebo čerpal dovolenou.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <p className="post-note">
          <strong>Časté pochybení:</strong> Zaměstnavatel omylem sjedná zkušební dobu
          delší než 4 měsíce (nebo 8 pro vedoucí). Taková ujednání jsou neplatná — zkušební doba se automaticky
          zkrátí na zákonné maximum. Přitom zaměstnavatel počítá s delší dobou a může být překvapen, že
          zaměstnance nelze ve zkušební době propustit bez udání důvodu o týden déle.
        </p>
        <p>
          Podrobná pravidla včetně smluvního i automatického prodloužení shrnuje{' '}
          <Link href="/blog/zkusebni-doba-2026">
            průvodce zkušební dobou 2026
          </Link>.
        </p>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="mzda-a-precsas">
        <h2>4. Mzda, přesčas a benefity ve smlouvě</h2>
        <h3>Mzda ve smlouvě vs. v mzdovém výměru</h3>
        <p>
          Výši mzdy lze uvést přímo v pracovní smlouvě nebo v samostatném mzdovém výměru. Oba přístupy
          jsou zákonné. Praxe se liší:
        </p>
        <ul>
          <li>
            <strong>Mzda ve smlouvě</strong> — přehledné, ale změna mzdy vyžaduje písemný dodatek ke smlouvě.
          </li>
          <li>
            <strong>Mzda v mzdovém výměru</strong> — flexibilnější, změnu lze provést vydáním nového výměru bez úpravy smlouvy.
          </li>
        </ul>
        <h3>Přesčas — co smlouva musí a může říkat</h3>
        <p>
          Přesčasová práce je regulována zákonem:
        </p>
        <ul>
          <li>Max. 8 hodin přesčasů týdně, max. 150 hodin ročně na příkaz zaměstnavatele</li>
          <li>Další přesčas je možný jen po dohodě se zaměstnancem; celkem nejvýše 8 hodin týdně v průměru za období nejvýše 26 týdnů, podle kolektivní smlouvy až 52 týdnů (§ 93 odst. 3 a 4 ZP)</li>
          <li>Přesčas se kompenzuje příplatkem 25 % nebo náhradním volnem (po dohodě)</li>
          <li>Mzdu s přihlédnutím k přesčasům lze sjednat nejvýše v rozsahu 150 hodin ročně, u vedoucích zaměstnanců v mezích celkového rozsahu práce přesčas (§ 114 odst. 3 ZP)</li>
        </ul>
        <p className="post-note">
          <strong>Tip:</strong> Benefity (stravenkový paušál, sick days, příspěvek na sport) nelze přímo vymáhat,
          pokud nejsou zakotveny ve smlouvě nebo interní směrnici zaměstnavatele. Zaměstnanec, který spoléhá
          na ústně přislíbené benefity bez smlouvy, nemá právní nárok na jejich poskytnutí.
        </p>
        <p>
          Pokud nejde o pravidelný pracovní poměr, ale o krátkodobou práci do zákonných limitů, může být
          vhodnější{' '}
          <Link href="/dpp">
            dohoda o provedení práce
          </Link>
          . Rozdíly mezi pracovní smlouvou, DPP a DPČ shrnujeme v{' '}
          <Link href="/blog/dpp-dpc-porovnani-2026">
            porovnání DPP a DPČ
          </Link>
          ; k minimální mzdě a odměně u DPP viz{' '}
          <Link href="/blog/minimalni-mzda-dpp-pracovni-smlouva-2026">
            článek o minimální mzdě a DPP
          </Link>
          .
        </p>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>5. Nejčastější chyby zaměstnavatelů</h2>
        <p>
          Zákoník práce chrání zaměstnance — a zaměstnavatele, kteří smlouvy podceňují, čekají zbytečné
          komplikace. Zde jsou nejčastější pochybení.
        </p>
        <div className="rows">
          {[
            {
              n: '1',
              title: 'Příliš obecný druh práce',
              body: 'Popis „pracovník kanceláře" nebo „obchodní zástupce" je příliš vágní. Pokud zaměstnavatel přiděluje práci mimo rámec sjednaného druhu, zaměstnanec ji může odmítnout bez právních důsledků. Druh práce by měl být konkrétní, ale ne tak úzký, aby omezoval běžnou operativu.',
            },
            {
              n: '2',
              title: 'Neexistence konkurenční doložky',
              body: 'Zaměstnavatel investuje do zaměstnance a školení, zaměstnanec pak odejde ke konkurenci a využije vše, co se naučil. Bez sjednané konkurenční doložky (§ 310 ZP) se tomu nelze bránit. Doložka musí být písemná, může platit nejdéle 1 rok po skončení zaměstnání a zaměstnavatel za ni platí vyrovnání nejméně ve výši poloviny průměrného výdělku za každý měsíc.',
            },
            {
              n: '3',
              title: 'Chybějící dohoda o home office',
              body: 'Od roku 2023 musí být podmínky práce z domova sjednány písemně. Ústní dohoda nestačí. Bez písemné dohody nemůže zaměstnavatel home office nařídit — ani odvolat. Zaměstnanec na home office má také právo na příspěvek na náklady (energie, internet), pokud není smluvně dohodnuto jinak.',
            },
            {
              n: '4',
              title: 'Neplatná nebo chybějící mlčenlivost',
              body: 'Zákoník práce ukládá zaměstnancům povinnost mlčenlivosti pouze v omezeném rozsahu. Pro citlivé obchodní informace, klientské databáze nebo know-how je nutné sjednat mlčenlivost výslovně — a ideálně i na dobu po skončení pracovního poměru.',
            },
            {
              n: '5',
              title: 'Neurčitá nebo neplatná výpovědní lhůta',
              body: 'Zákonná výpovědní doba je nejméně 2 měsíce, u výpovědi zaměstnavatele z důvodů podle § 52 písm. f) až h) ZP nejméně 1 měsíc, a běží od doručení výpovědi (§ 51 ZP). Smlouvou ji lze prodloužit, ale jen symetricky — stejně pro zaměstnavatele i zaměstnance. Nelze sjednat delší lhůtu jen pro zaměstnance. Neplatná ujednání se jednoduše ignorují a uplatní se zákonná lhůta.',
            },
            {
              n: '6',
              title: 'Podpis smlouvy až po nástupu',
              body: 'Zákon (§ 34 odst. 2 ZP) vyžaduje písemnou pracovní smlouvu. Pokud zaměstnanec nastoupí bez podepsané smlouvy a zaměstnavatel mu ji dá podepsat za týden, existuje právní nejistota o podmínkách pracovního poměru za ten týden. Smlouva musí být podepsána nejpozději v den nástupu.',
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
      <ArticleInlineCta
        title="Nechcete chyby řešit dodatečně?"
        body="Pracovní smlouva na SmlouvaHned pokrývá tři povinné náležitosti, zkušební dobu, mlčenlivost, home office i výpovědní lhůtu. Formulář vás provede, PDF stáhnete ihned."
        buttonLabel="Vytvořit pracovní smlouvu"
        href="/pracovni"
        articleSlug="pracovni-smlouva-2026"
      />
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="vypoved">
        <h2>6. Výpověď a skončení pracovního poměru</h2>
        <p>
          Zákoník práce přísně reguluje, jak lze pracovní poměr ukončit. Zaměstnavatel má méně možností
          než zaměstnanec — a musí dodržet přesná pravidla.
        </p>
        <div className="rows">
          <div>
            <p><strong>Výpověď ze strany zaměstnance</strong></p>
            <p>
              Zaměstnanec může dát výpověď bez udání důvodu. Výpovědní doba je zpravidla nejméně 2 měsíce.
              U výpovědí doručených od 1. června 2025 začíná běžet už dnem doručení; odlišný běh může
              vyplývat z individuální písemné dohody. Podrobnosti včetně starších ujednání popisuje{' '}
              <Link href="/blog/vypovedni-doba-pracovni-pomer-2026">
                průvodce výpovědní dobou
              </Link>.
            </p>
          </div>
          <div>
            <p><strong>Výpověď ze strany zaměstnavatele</strong></p>
            <p>
              Zaměstnavatel může dát výpověď pouze z důvodů taxativně vyjmenovaných v zákoně (§ 52 ZP):
              organizační důvody (nadbytečnost), zdravotní způsobilost, nesplňování předpokladů nebo
              závažné porušení pracovní kázně.
            </p>
            <p className="post-small">
              Výpověď musí být písemná, doručena zaměstnanci a musí obsahovat přesný zákonný důvod. Nesprávný nebo chybějící důvod → výpověď je neplatná.
            </p>
          </div>
          <div>
            <p><strong>Okamžité zrušení pracovního poměru</strong></p>
            <p>
              Možné pro obě strany, ale jen v zákonem stanovených případech. Zaměstnavatel: zvlášť hrubé
              porušení pracovní kázně nebo odsouzení pro trestný čin. Zaměstnanec: zaměstnavatel neposlal
              mzdu do 15 dnů po splatnosti, nebo závažně ohrožuje zdraví zaměstnance.
            </p>
          </div>
        </div>
        <p className="post-note">
          <strong>Poznámka:</strong> Spory ze skončení pracovního poměru patří k nejčastějším
          pracovněprávním sporům. Pro neplatnou výpověď zaměstnavatele platí: zaměstnanec může do 2 měsíců
          uplatnit neplatnost u soudu a domáhat se náhrady mzdy za dobu neplatného rozvázání.
        </p>
      </section>
      {/* ── SECTION 7: CHECKLIST ────────────────── */}
      <section id="checklist">
        <h2>7. Checklist před podpisem pracovní smlouvy</h2>
        <p>
          Než smlouvu podepíšete, projděte si tyto body. U standardní pracovní smlouvy je můžete vyřešit
          přes{' '}
          <Link href="/pracovni">
            online generátor pracovní smlouvy
          </Link>
          ; u složitějších situací doporučujeme konzultaci s odborníkem.
        </p>
        <ul>
          {[
            'Druh práce je konkrétní, ale ne příliš úzce vymezený',
            'Místo výkonu práce a den nástupu jsou uvedeny správně',
            'Zkušební doba je sjednána v den nástupu a nepřesahuje zákonný limit',
            'Mzdové podmínky jsou písemně sjednány ve smlouvě nebo mzdovém výměru',
            'Home office, mlčenlivost a konkurenční doložka jsou zakotveny, pokud je potřebujete',
            'Smlouva je podepsána nejpozději v den nástupu do práce',
            'Víte, zda potřebujete pracovní smlouvu, nebo spíše DPP či DPČ',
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
          Pracovní smlouva je základ každého pracovního vztahu. Správně sestavená chrání zaměstnavatele i
          zaměstnance — a předchází zbytečným sporům.
        </p>
        <ul>
          {[
            'Smlouva musí vždy obsahovat druh práce, místo výkonu a den nástupu',
            'Zkušební dobu sjednejte v den nástupu — dodatečně ji nelze přidat',
            'Konkurenční doložku a mlčenlivost zakotvěte přímo ve smlouvě',
            'Home office vyžaduje od roku 2023 písemnou dohodu',
            'Mzdu uveďte ve smlouvě nebo v samostatném mzdovém výměru — ústní příslib nestačí',
            'Pro složité situace (agenturní zaměstnávání, zahraniční pracovníci, výrazná konkurenční doložka) doporučujeme advokáta',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
        <p>
          Hotovou smlouvu podle zadaných podmínek můžete připravit ve{' '}
          <Link href="/pracovni">
            formuláři pracovní smlouvy
          </Link>
          .
        </p>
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
        generatorSuitable="Standardní pracovní smlouva pro jednoho zaměstnance — na dobu určitou i neurčitou, se zkušební dobou, mlčenlivostí a home office doložkou. Generátor pokryje všechny zákonné náležitosti."
        lawyerSuitable="Agenturní zaměstnávání, hromadné propouštění, převod podniku, zaměstnávání cizinců, složité konkurenční doložky nebo spory ze skončení pracovního poměru."
      />
      <ContextualProductOffer
        {...getContextualOffer('employment')}
        articleSlug="pracovni-smlouva-2026"
      />
      {/* ── RELATED ARTICLES ────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/pracovni', label: 'Vytvořit pracovní smlouvu' },
          { href: '/dpp', label: 'Dohoda o provedení práce' },
          { href: '/blog/dpp-dpc-porovnani-2026', label: 'DPP vs. DPČ' },
          { href: '/blog/minimalni-mzda-dpp-pracovni-smlouva-2026', label: 'Minimální mzda a DPP' },
        ]}
      />
      <RelatedContracts currentHref="/blog/pracovni-smlouva-2026" cluster="prace" />
      <RelatedArticles currentSlug="pracovni-smlouva-2026" />
    </article>
  );
}
