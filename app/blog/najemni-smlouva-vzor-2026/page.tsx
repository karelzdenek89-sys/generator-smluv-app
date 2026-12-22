import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import ContextualProductOffer from '@/app/components/marketing/ContextualProductOffer';
import { getContextualOffer } from '@/lib/marketing/contextual-offers';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';

export const metadata = blogArticlePageMetadata("najemni-smlouva-vzor-2026", {
  title: "Nájemní smlouva vzor 2026: co musí obsahovat",
  description: "Kompletní průvodce nájemní smlouvou pro rok 2026. Co musí smlouva obsahovat dle OZ, nejčastější chyby pronajímatelů, jak se chránit a kdy nestačí vzor z internetu.",
  keywords: ['nájemní smlouva vzor 2026',
    'co musí obsahovat nájemní smlouva',
    'nájemní smlouva chyby',
    'nájemní smlouva byt 2026',
    'jak napsat nájemní smlouvu',
    'nájemní smlouva náležitosti',
    'nájemní smlouva podle OZ',],
});

export default function NajemniSmlouvaVzor2026Page() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="najemni-smlouva-vzor-2026" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Nájemní smlouva vzor 2026" />
      {/* Article header */}
      <header>
        <h1>
          Nájemní smlouva vzor 2026: co musí obsahovat
        </h1>
        <p className="post-lead">
          Pronajímáte byt nebo hledáte nájemní smlouvu pro rok 2026? Tento průvodce vám ukáže, co zákon vyžaduje,
          čeho se vyvarovat a jak smlouvu sestavit tak, aby vás skutečně chránila.
        </p>
        <ArticleMeta
          category="Bydlení"
          readTime="8 min čtení"
          dateTime="2026-03-01"
          dateLabel="1. března 2026"
        />
        <ArticleInlineCta
          title="Chcete přeskočit teorii?"
          body="Vytvořte si nájemní smlouvu online — formulář vás provede krok za krokem, hotovo za 5 minut."
          buttonLabel="Vytvořit nájemní smlouvu"
          href="/najem"
          articleSlug="najemni-smlouva-vzor-2026"
        />
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-je-najemni-smlouva', label: 'Co je nájemní smlouva a kdy je povinná' },
            { href: '#co-musi-obsahovat', label: 'Co musí nájemní smlouva obsahovat' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby při sestavování smlouvy' },
            { href: '#jak-se-chranit', label: 'Jak se chránit jako pronajímatel i nájemce' },
            { href: '#predavaci-protokol', label: 'Proč je předávací protokol klíčový' },
            { href: '#vzor-nebo-vlastni', label: 'Vzor z internetu, nebo vlastní smlouva?' },
            { href: '#zaver', label: 'Shrnutí a doporučení' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-je-najemni-smlouva">
        <h2>1. Co je nájemní smlouva a kdy je povinná</h2>
        <p>
          Nájemní smlouva je písemná dohoda, která upravuje práva a povinnosti pronajímatele a nájemce při
          nájmu bytu nebo domu. Řídí se zejména ustanoveními <strong>§ 2201 a násl. zákona č. 89/2012 Sb. (občanský zákoník)</strong>.
        </p>
        <p>
          U nájmu bytu nebo domu zákon písemnou formu vyžaduje. Pokud písemná forma chybí,
          pronajímatel nemůže vůči nájemci namítat neplatnost jen z tohoto důvodu.
          Písemná smlouva je proto <strong>naprosto zásadní</strong> pro obě strany:
          zachycuje výši nájemného, jistotu, pravidla užívání i délku nájmu.
        </p>
        <h3>Kdy je písemná forma povinná?</h3>
        <ul>
          <li>U nájmu bytu nebo domu podle § 2237 OZ</li>
          <li>Vždy, když potřebujete prokazatelně doložit nájemné, jistotu, dobu nájmu a pravidla užívání</li>
          <li>V praxi: u každého dlouhodobějšího bydlení</li>
        </ul>
        <p className="post-note">
          <strong>Praktická poznámka:</strong> U běžného nájmu bytu nebo domu berte písemnou
          smlouvu jako nutnost. Ústní dohody jsou v případě sporu obtížně prokazatelné a často neobsahují všechny
          důležité podmínky.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>2. Co musí nájemní smlouva obsahovat</h2>
        <p>
          Zákon stanoví povinné náležitosti, bez nichž je smlouva neplatná nebo vymahatelnost
          jejích podmínek sporná. Zároveň existuje řada ustanovení, která zákon nevyžaduje,
          ale která v praxi <strong>výrazně pomáhají předcházet sporům</strong>.
        </p>
        <h3>Povinné náležitosti dle OZ</h3>
        <div className="rows">
          {[
            { t: 'Identifikace stran', d: 'Celé jméno, adresa, datum narození nebo rodné číslo (u fyzických osob), případně IČO (u podnikatelů).' },
            { t: 'Předmět nájmu', d: 'Přesná adresa, číslo bytu, patro, příslušenství (sklep, garážové stání). Čím přesnější, tím lépe.' },
            { t: 'Výše nájemného', d: 'Konkrétní částka v Kč, den splatnosti, způsob platby (bankovní převod, číslo účtu, VS).' },
            { t: 'Doba nájmu', d: 'Na dobu určitou (s datem ukončení) nebo neurčitou (s podmínkami výpovědi).' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <h3>Doporučená — ale klíčová — ujednání</h3>
        <p>
          Tato ustanovení zákon přímo nevyžaduje, ale jejich absence je jednou z
          <strong> nejčastějších příčin sporů</strong> mezi pronajímateli a nájemníky:
        </p>
        <ul>
          <li>
            <strong>Kauce a podmínky vrácení</strong> — výše jistoty a případných smluvních pokut
            musí v souhrnu respektovat limit trojnásobku měsíčního nájemného dle § 2254 OZ.
          </li>
          <li>
            <strong>Zálohy na služby a jejich vyúčtování</strong> — kolik platí nájemce za vodu, teplo, elektřinu,
            internet, výtah a jak probíhá roční vyúčtování.
          </li>
          <li>
            <strong>Pravidla užívání</strong> — zvířata, kouření, podnájem, Airbnb, maximální počet osob, podnikání v bytě.
            U zvířat nejde o jednoduchý absolutní zákaz: nájemce je může chovat, pokud tím nepůsobí nepřiměřené obtíže.
          </li>
          <li>
            <strong>Odpovědnost za opravy</strong> — kdo hradí drobné opravy, co je povinností pronajímatele.
          </li>
          <li>
            <strong>Smluvní pokuty</strong> — sankce za prodlení, porušení pravidel nebo nevrácení klíčů.
            Musí být přiměřené a u nájmu bytu se spolu s jistotou počítají do limitu podle § 2254 OZ.
          </li>
        </ul>
        <ArticleInlineCta
          title="Nájemní smlouva online"
          body="Nájemní smlouva na SmlouvaHned obsahuje všechna povinná i doporučená ustanovení — vyplníte je krok za krokem ve formuláři."
          buttonLabel="Vytvořit nájemní smlouvu"
          href="/najem"
          variant="subtle"
          articleSlug="najemni-smlouva-vzor-2026"
        />
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>3. Nejčastější chyby při sestavování nájemní smlouvy</h2>
        <p>
          Zkušenosti z praxe ukazují, že se pronajímatelé i nájemníci dopouštějí opakujících se chyb.
          Níže jsou ty nejzásadnější — a jak se jim vyhnout.
        </p>
        <div className="rows">
          {[
            {
              n: '1',
              title: 'Chybí nebo je nejasná výše kauce',
              body: 'Mnozí pronajímatelé kauci sjednají, ale zapomínají uvést, za jakých podmínek ji vrátí, na co ji lze použít a jak proběhne vyúčtování. Zákon vyžaduje vrácení jistoty při skončení nájmu, případně započtení řádně specifikovaných dluhů nájemce. Lhůtu a postup vyúčtování je vhodné výslovně upravit ve smlouvě.',
            },
            {
              n: '2',
              title: 'Neurčité podmínky pro výpověď',
              body: 'Nájemní smlouva na dobu neurčitou vyžaduje výpovědní lhůtu. Bez jasně sjednané výpovědní doby platí zákonná pravidla, která jsou složitá a pro pronajímatele nevýhodná. Výpověď nájemníkovi bez jeho zavinění vyžaduje závažný důvod a tříměsíční výpovědní lhůtu.',
            },
            {
              n: '3',
              title: 'Žádná pravidla pro Airbnb a podnájem',
              body: 'Pokud smlouva výslovně nezakazuje nebo neupravuje krátkodobý pronájem (Airbnb, Booking) nebo podnájem, nájemce může toto právo bez souhlasu pronajímatele uplatnit. § 2274 OZ umožňuje podnájem se souhlasem pronajímatele — ten souhlas si zajistěte smluvně.',
            },
            {
              n: '4',
              title: 'Chybějící nebo neúplný předávací protokol',
              body: 'Bez dokumentovaného stavu bytu při předání není možné prokázat, jaké škody způsobil nájemce. Bez protokolu se kauce vrátí i za škody, které nájemce nezpůsobil — nebo naopak pronajímatel neoprávněně sráží za předexistující poškození.',
            },
            {
              n: '5',
              title: 'Neaktuální vzor z internetu',
              body: 'Volně dostupné vzory nájemních smluv jsou často staré 5–10 let a neodpovídají aktuálnímu znění OZ. Velká novela občanského zákoníku proběhla v roce 2021 (NOZ 2012 s novelami). Smlouva sestavená na zastaralém vzoru může obsahovat neplatná nebo nevymahatelná ustanovení.',
            },
            {
              n: '6',
              title: 'Příliš obecné podmínky bez konkrétních čísel',
              body: 'Formulace jako „nájemce uhradí přiměřené náklady" nebo „po dohodě stran" jsou v praxi nevymahatelné. Vždy uvádějte konkrétní čísla: výši pokut, lhůty, peněžní limity.',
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
        body="Nájemní smlouva na SmlouvaHned vás provede kritickými místy — jistotou, podmínkami výpovědi, pravidly užívání, Airbnb doložkou i přiměřenými sankcemi. Vyplníte formulář a po platbě stáhnete PDF."
        buttonLabel="Vytvořit nájemní smlouvu"
        href="/najem"
        articleSlug="najemni-smlouva-vzor-2026"
      />
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="jak-se-chranit">
        <h2>4. Jak se chránit jako pronajímatel i nájemce</h2>
        <h3>Pronajímatel: klíčové kroky</h3>
        <ul>
          <li>
            <strong>Vždy požadujte písemnou smlouvu</strong> — u nájmu bytu nebo domu je zákonem vyžadovaná a zároveň zásadní pro dokazování dohodnutých podmínek.
          </li>
          <li>
            <strong>Sjednejte kauci formálně v smlouvě</strong> — výši, podmínky použití i lhůtu vrácení.
          </li>
          <li>
            <strong>Zdokumentujte stav bytu předávacím protokolem</strong> — fotografie, popis, odečty. Podepisuje pronajímatel i nájemce.
          </li>
          <li>
            <strong>Smluvní pokuty nastavujte přiměřeně</strong> — u nájmu bytu se jejich souhrn spolu s jistotou počítá do limitu dle § 2254 OZ.
          </li>
          <li>
            <strong>Explicitně upravte Airbnb a podnájem</strong> — jinak to nájemce může dělat bez souhlasu.
          </li>
        </ul>
        <h3>Nájemce: na co si dát pozor</h3>
        <ul>
          <li>
            <strong>Čtěte smlouvu celou</strong> — zejména podmínky kauce, pravidla pro výpověď a co je zakázáno.
          </li>
          <li>
            <strong>Trvejte na předávacím protokolu</strong> — bez něj riskujete, že budete platit za škody, které jste nezpůsobili.
          </li>
          <li>
            <strong>Ověřte, kdo je skutečný vlastník</strong> — pronajímatel musí mít právo pronajímat. Výpis z katastru nemovitostí je online zdarma.
          </li>
          <li>
            <strong>Neplatte kauci bez smlouvy</strong> — čelíte riziku, že ji nikdy neuvidíte.
          </li>
        </ul>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="predavaci-protokol">
        <h2>5. Proč je předávací protokol klíčový</h2>
        <p>
          Předávací protokol je samostatná příloha nájemní smlouvy. Zachycuje <strong>stav bytu ke dni předání</strong> —
          případná poškození, stav vybavení, odečty vody, elektřiny a plynu.
        </p>
        <p>
          Bez protokolu je po skončení nájmu obtížné nebo nemožné prokázat:
        </p>
        <ul>
          <li>Jaké škody existovaly před nastěhováním nájemce</li>
          <li>Jaký byl stav spotřebičů a vybavení při předání</li>
          <li>Kolik klíčů bylo předáno</li>
          <li>Jaké byly odečty měřidel — základ pro vyúčtování</li>
        </ul>
        <p className="post-note">
          <strong>Dobré vědět:</strong> Nájemní smlouvy vytvořené na SmlouvaHned automaticky generují
          předávací protokol jako přílohu — není třeba hledat šablonu zvlášť. Protokol obsahuje soupis
          vybavení, místa pro odečty měřidel a podpisy obou stran.
        </p>
      </section>
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="vzor-nebo-vlastni">
        <h2>6. Vzor z internetu, nebo vlastní smlouva?</h2>
        <p>
          Na internetu je dostupná celá řada vzorů nájemních smluv — zdarma ke stažení, v PDF i Word.
          Proč tedy platit za smlouvu?
        </p>
        <div className="rows">
          <div>
            <p><strong>Vzor z internetu</strong></p>
            <ul>
              <li>Zpravidla zastaralý (5–10 let)</li>
              <li>Obecný — nezohledňuje vaše podmínky</li>
              <li>Chybí klauzule pro váš konkrétní případ</li>
              <li>Musíte sami vyplnit a zkontrolovat</li>
              <li>Může obsahovat neplatná ustanovení</li>
            </ul>
          </div>
          <div>
            <p><strong>Smlouva na SmlouvaHned</strong></p>
            <ul>
              <li>Aktualizováno pro legislativu 2026</li>
              <li>Přizpůsobeno přesně vašim podmínkám</li>
              <li>Předávací protokol automaticky jako příloha</li>
              <li>Formulář vás provede krok za krokem</li>
              <li>Volitelné smluvní pokuty a ochranné klauzule</li>
            </ul>
          </div>
        </div>
        <p>
          Pro standardní pronájem bytu nebo domu je online generátor smluv
          <strong> plně dostačující</strong>. Doporučujeme advokáta v případě
          nestandardních podmínek, sporů nebo transakcí s vysokou hodnotou.
        </p>
      </section>
      {/* ── SECTION 7: ZÁVĚR ────────────────────── */}
      <section id="zaver">
        <h2>7. Shrnutí a doporučení</h2>
        <p>
          Nájemní smlouva je základní dokument každého pronájmu. Dobře sestavená pomáhá předejít sporům,
          špatná nebo neexistující může v praxi znamenat zbytečné náklady.
        </p>
        <ul>
          {[
            'Vždy uzavírejte písemnou smlouvu — i na krátký pronájem',
            'Nezapomeňte na kauci, podmínky vrácení a pravidla užívání',
            'Vytvořte předávací protokol s fotografiemi při každém předání bytu',
            'Smluvní pokuty sjednávejte přiměřeně a hlídejte souhrnný limit s jistotou',
            'Používejte aktuální smlouvy — legislativa se mění, vzory z roku 2015 nestačí',
            'Pro nestandardní situace (spory, dědictví, komerční pronájem) konzultujte advokáta',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Standardní pronájem bytu nebo domu, kdy potřebujete aktuální smlouvu s kaucí, pravidly užívání a smluvními pokutami. Online generátor vás provede formulářem a vydá hotové PDF."
        lawyerSuitable="Komerční pronájem nebytových prostor, složité podmínky (opční právo, investice nájemce do nemovitosti), probíhající spory nebo velmi vysoká hodnota nájmu."
      />
      <ArticleInlineCta
        title="Vytvořte nájemní smlouvu online"
        body="Formulář vás provede každou částí smlouvy. Hotovo za méně než 5 minut, PDF ke stažení ihned po zaplacení."
        buttonLabel="Vytvořit nájemní smlouvu"
        href="/najem"
        articleSlug="najemni-smlouva-vzor-2026"
      />
      <ContextualProductOffer
        {...getContextualOffer('lease')}
        articleSlug="najemni-smlouva-vzor-2026"
      />
      {/* ── RELATED ARTICLES ────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/najem', label: 'Vytvořit nájemní smlouvu online' },
          { href: '/blog/proc-smlouvahned-misto-vzoru-2026', label: 'Proč SmlouvaHned místo vzoru z webu' },
          { href: '/podnajem', label: 'Podnájemní smlouva' },
          { href: '/kupni-smlouva', label: 'Kupní smlouva' },
          { href: '/pracovni', label: 'Pracovní smlouva' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/najemni-smlouva-vzor-2026" cluster="bydleni" />
      <RelatedArticles currentSlug="najemni-smlouva-vzor-2026" />
    </article>
  );
}
