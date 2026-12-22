import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ArticlePageLayout from '@/app/components/blog/ArticlePageLayout';

export const metadata = blogArticlePageMetadata('energeticky-stitek-najemne-2026', {
  title: 'Energetický štítek PENB a nájemné 2026: co vědět',
  description:
    'Průkaz energetické náročnosti budovy, jeho povinné předložení nájemci, dopad na výši nájemného a vyúčtování energií. Praktický průvodce pro pronajímatele i nájemce.',
});

export default function EnergetickyStitekNajemne2026Page() {
  return (
    <ArticlePageLayout
      category="Bydlení"
      readTime="9 min"
      dateTime="2026-05-29"
      dateLabel="29. května 2026"
      dateModified="2026-05-29"
      dateModifiedLabel="29. května 2026"
      breadcrumbLabel="Energetický štítek a nájemné 2026"
      slug="energeticky-stitek-najemne-2026"
      title="Energetický štítek PENB a nájemné 2026: co vědět"
      intro="Průkaz energetické náročnosti budovy (PENB) — laicky energetický štítek — se stal v posledních letech standardní součástí inzerce i nájemních smluv. Pro rok 2026 platí jeho povinné zveřejnění v inzerátu a předání nájemci. Tento průvodce shrnuje, kdy je PENB povinný, co znamenají jednotlivé třídy A–G, a jak energetický štítek souvisí s vyúčtováním energií a férovou cenou nájmu."
      toc={[
        { href: '#co-je-penb', label: 'Co je PENB a kdy je povinný' },
        { href: '#tridy-a-g', label: 'Třídy A–G a co znamenají' },
        { href: '#inzerce', label: 'Povinnost v inzerci a v nájemní smlouvě' },
        { href: '#vliv-na-najem', label: 'Vliv energetické náročnosti na nájem' },
        { href: '#vyuctovani', label: 'Vyúčtování energií u nájmu bytu' },
        { href: '#caste-otazky', label: 'Časté otázky' },
      ]}
      primaryAction={{
        title: 'Připravujete nájemní smlouvu?',
        body: 'Šablona nájemní smlouvy SmlouvaHned obsahuje místo pro uvedení energetické třídy a způsobu vyúčtování energií.',
        buttonLabel: 'Vytvořit nájemní smlouvu',
        href: '/najem',
      }}
      finalAction={{
        title: 'Nájemní smlouva pro rok 2026',
        body: 'Vyplníte strany, parametry bytu, nájemné, kauci, vyúčtování. PDF získáte ihned.',
        buttonLabel: 'Vytvořit dokument',
        href: '/najem',
      }}
      trustBox={{
        generatorSuitable:
          'Standardní pronájem bytu, kde má pronajímatel k dispozici PENB nebo platnou alternativu dle zákona (např. vyúčtování energií za poslední tři roky u jednotky, pokud PENB od SVJ nebyl včas poskytnut).',
        lawyerSuitable:
          'Spor o platnost smlouvy z důvodu chybějícího PENB, pokuty od Státní energetické inspekce, komplexní revitalizace s dopadem na klasifikaci, kombinace s podporami a dotacemi.',
      }}
      relatedLinks={[
        { href: '/najem', label: 'Nájemní smlouva — formulář' },
        { href: '/blog/expat/energy-certificate-rental-czechia-2026-guide-en', label: 'English guide (expats)' },
        { href: '/blog/expat/energy-certificate-rental-czechia-2026-guide-ua', label: 'Український гід' },
        { href: '/blog/kratkodoby-pronajem-airbnb-2026', label: 'Krátkodobý pronájem a Airbnb' },
        { href: '/blog/najemni-smlouva-vzor-2026', label: 'Nájemní smlouva — průvodce' },
        { href: '/blog/valorizace-najemneho-2026', label: 'Valorizace nájemného' },
        { href: '/slovnik#najemni-smlouva', label: 'Slovník: Nájemní smlouva' },
      ]}
    >
      <section id="co-je-penb">
        <h2>
          1. Co je PENB a kdy je povinný
        </h2>
        <p>
          Průkaz energetické náročnosti budovy (PENB) je dokument, který informuje o
          energetické náročnosti budovy nebo její samostatné části (typicky bytu). Vychází
          ze zákona o hospodaření energií č. 406/2000 Sb. a navazující vyhlášky. Vystavuje
          ho energetický specialista zapsaný v seznamu Ministerstva průmyslu a obchodu.
          Platnost PENB je obvykle 10 let — pokud nedojde k zásadní rekonstrukci, která by
          klasifikaci změnila.
        </p>
        <p>
          PENB je v praxi povinný zejména při:
        </p>
        <ul>
          <li>
            Výstavbě nové budovy a jejím dokončení.
          </li>
          <li>
            Větší změně dokončené budovy (typicky stavební úpravy nad určitou intenzitu).
          </li>
          <li>
            Prodeji budovy nebo její ucelené části.
          </li>
          <li>
            Pronájmu budovy nebo její ucelené části (typicky byt).
          </li>
        </ul>
        <p className="post-note">
          <strong>Pozn.:</strong> U bytové jednotky může vlastník
          v určitých situacích splnit informační povinnost předložením vyúčtování energií za
          poslední tři roky — zejména pokud si PENB od SVJ nebo společenství vlastníků písemně
          vyžádal a nedostal jej v zákonem stanovené lhůtě. MPO uvádí také výjimku pro budovy
          postavené před rokem 1947, pokud se na tom pronajímatel a nájemce písemně dohodnou.
          Není to obecná náhrada PENB pro „starší budovy" — vždy záleží na typu nemovitosti,
          jednotky vs. celé budovy a na konkrétních podmínkách zákona.
        </p>
      </section>
      <section id="tridy-a-g">
        <h2>
          2. Třídy A–G a co znamenají
        </h2>
        <p>
          Klasifikace probíhá v sedmi třídách od A do G — analogicky s energetickými štítky
          spotřebičů. Třída se vztahuje k roční měrné spotřebě energie na celkovou
          podlahovou plochu (kWh/m² · rok). Konkrétní hranice se v čase upravují vyhláškou.
        </p>
        <div className="rows">
          {[
            { c: 'A', l: 'Mimořádně úsporná', d: 'Pasivní a nízkoenergetické budovy s rekuperací, kvalitní izolací.' },
            { c: 'B', l: 'Velmi úsporná', d: 'Nové domy s vysokým standardem zateplení a moderním vytápěním.' },
            { c: 'C', l: 'Úsporná', d: 'Úsporná třída, často u novějších nebo dobře rekonstruovaných budov; konkrétní zařazení vždy závisí na výpočtu podle aktuální vyhlášky.' },
            { c: 'D', l: 'Méně úsporná', d: 'Starší domy po částečné rekonstrukci, panelové domy po revitalizaci.' },
            { c: 'E', l: 'Nehospodárná', d: 'Starší nezateplené domy, panelové domy v původním stavu.' },
            { c: 'F', l: 'Velmi nehospodárná', d: 'Starší cihlové domy s minimální izolací, nemoderní vytápění.' },
            { c: 'G', l: 'Mimořádně nehospodárná', d: 'Historické budovy bez izolace, lokální topení na pevná paliva.' },
          ].map((t) => (
            <div
              key={t.c}
            >
              <p>
                <strong>
                  {t.c} – {t.l}
                </strong>
              </p>
              <p>{t.d}</p>
            </div>
          ))}
        </div>
        <p>
          Pro nájemce má třída zásadní praktický význam — určuje, kolik bude pravděpodobně
          platit za energie. U větších bytů nebo domů může být rozdíl v ročních nákladech na
          vytápění významný, někdy i v řádu desítek tisíc korun — záleží na velikosti bytu,
          typu vytápění a cenách energií.
        </p>
      </section>
      <section id="inzerce">
        <h2>
          3. Povinnost v inzerci a v nájemní smlouvě
        </h2>
        <p>
          V inzerátu prodeje nebo pronájmu musí být uvedena klasifikační třída energetické
          náročnosti — typicky písmenem A–G a slovním označením. Pokud pronajímatel třídu
          neuvede, vystavuje se riziku pokuty od Státní energetické inspekce.
        </p>
        <p>
          V okamžiku uzavření nájemní smlouvy je pronajímatel povinen předat nájemci PENB —
          buď v listinné, nebo elektronické podobě. V praxi se PENB stává přílohou nájemní
          smlouvy a jeho předání se v textu smlouvy potvrzuje.
        </p>
        <p className="post-note">
          <strong>V praxi se osvědčilo:</strong> V nájemní
          smlouvě uvést větu typu 'Pronajímatel předal nájemci průkaz energetické náročnosti
          budovy (PENB) ze dne …, třída …, který tvoří přílohu č. … této smlouvy." Tím je
          splněna informační i důkazní rovina.
        </p>
      </section>
      <section id="vliv-na-najem">
        <h2>
          4. Vliv energetické náročnosti na nájem
        </h2>
        <p>
          Zákon přímo neříká, že nájem v bytě třídy F musí být nižší než v bytě třídy B.
          Cenu určuje trh a dohoda smluvních stran. V praxi ale třída zásadně ovlivňuje:
        </p>
        <ul>
          <li>
            <strong>Celkové měsíční náklady nájemce</strong> —
            součet nájmu a energií. Pro nájemce je relevantní celá tato částka, ne jen
            čisté nájemné.
          </li>
          <li>
            <strong>Atraktivitu nabídky</strong> — pronajímatel
            bytu třídy E nebo F obvykle naráží na delší dobu obsazení a vyšší fluktuaci.
          </li>
          <li>
            <strong>Vyjednávací pozici</strong> — nájemce má
            při třídě F větší argument pro nižší nájemné nebo pro vyšší zápočet záloh.
          </li>
          <li>
            <strong>Možnost dotace</strong> — programy Nová
            zelená úsporám pro pronajímatele (revitalizace, výměna oken, fotovoltaika)
            mohou energetickou náročnost vylepšit s podporou státu.
          </li>
        </ul>
      </section>
      <section id="vyuctovani">
        <h2>
          5. Vyúčtování energií u nájmu bytu
        </h2>
        <p>
          Vedle PENB má nájem druhou energetickou stránku — vyúčtování záloh za služby
          (teplo, teplá voda, studená voda, společné prostory). Postup vyúčtování upravuje
          zákon č. 67/2013 Sb. a navazující vyhlášky.
        </p>
        <p>Klíčová pravidla:</p>
        <ul>
          <li>
            Vyúčtování se zpracovává za zúčtovací období (typicky kalendářní rok) a
            musí být doručeno do 4 měsíců od jeho konce.
          </li>
          <li>
            Nájemce má lhůtu pro vznesení námitek (zpravidla 30 dnů od doručení).
          </li>
          <li>
            Přeplatek i nedoplatek se vyrovnají v dohodnuté lhůtě, nejpozději do 4 měsíců
            od doručení vyúčtování (§ 7 odst. 3 zákona č. 67/2013 Sb.).
          </li>
          <li>
            Rozúčtování tepla mezi nájemce v domě se řídí samostatnou vyhláškou — část
            spotřeby se rozpočítává podle podlahové plochy, část podle náměrů
            individuálních měřidel.
          </li>
        </ul>
        <p>
          U bytů, kde má nájemce vlastní samostatné odběry (elektřina, plyn), si nájemce
          obvykle uzavírá smlouvu přímo s dodavatelem a vyúčtování řeší mimo nájemní vztah.
          V nájemní smlouvě je pak vhodné uvést, kdo odběry 'přepíše" a kdy.
        </p>
      </section>
      <section id="caste-otazky">
        <h2>
          6. Časté otázky
        </h2>
        <div className="rows">
          {[
            {
              q: 'Musím mít PENB i u pronájmu jednoho pokoje?',
              a: 'Povinnost se týká pronájmu ucelené části budovy. U pronájmu pokoje v rámci sdíleného bydlení (typicky nájem jednotlivé místnosti) se v praxi vykládá různě — vyplatí se mít alespoň základní informaci o energetické třídě domu.',
            },
            {
              q: 'Stačí mi starý PENB z roku 2018?',
              a: 'PENB platí typicky 10 let, takže PENB z roku 2018 obvykle ještě platí. Pokud ale mezitím proběhla větší rekonstrukce, je vhodné nechat zpracovat nový — jinak dokument neodpovídá aktuálnímu stavu.',
            },
            {
              q: 'Co když pronajímatel PENB nemá a já jako nájemce už podepsal smlouvu?',
              a: 'Smlouva tím obvykle neztrácí platnost, ale pronajímatel poruší informační povinnost. Nájemce může písemně PENB vyžadovat; v případě neposkytnutí lze nahlásit Státní energetické inspekci. V praxi je vhodnější zkusit nejprve dohodu.',
            },
            {
              q: 'Kde najdu seznam energetických specialistů?',
              a: 'Seznam vede Ministerstvo průmyslu a obchodu. Zpracování PENB pro byt v bytovém domě stojí v praxi řádově nižší tisíce korun, pro rodinný dům vyšší.',
            },
          ].map((c) => (
            <div key={c.q}>
              <p><strong>{c.q}</strong></p>
              <p>{c.a}</p>
            </div>
          ))}
        </div>
      </section>
    </ArticlePageLayout>
  );
}
