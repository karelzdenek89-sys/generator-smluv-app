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

export const metadata = blogArticlePageMetadata("smlouva-o-dilo-2026", {
  title: "Smlouva o dílo 2026: vzor, náležitosti a chyby",
  description: "Smlouva o dílo 2026: co musí obsahovat, jak vymezit dílo, cenu a předání a kterým chybám se vyhnout. Vzor smlouvy vytvoříte online v PDF.",
  keywords: ['smlouva o dílo 2026',
    'co musí obsahovat smlouva o dílo',
    'smlouva o dílo vzor',
    'smlouva o dílo stavební práce',
    'smlouva o dílo rekonstrukce',
    'smlouva o dílo chyby',
    'smlouva o dílo náležitosti',
    'smlouva o dílo § 2586',],
});

export default function SmlouvaODiloPage() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="smlouva-o-dilo-2026" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Smlouva o dílo 2026" />
      {/* Article header */}
      <header>
        <h1>
          Smlouva o dílo 2026: vzor, náležitosti a chyby
        </h1>
        <p className="post-lead">
          Stavíte, renovujete nebo zadáváte vývoj softwaru? Bez správně sepsané smlouvy o dílo
          riskujete spory o cenu, termín nebo kvalitu výsledku. Zjistěte, co zákon vyžaduje
          a jak se chránit jako objednatel i zhotovitel.
        </p>
        <ArticleMeta
          category="Podnikání"
          readTime="10 min čtení"
          dateTime="2026-03-20"
          dateLabel="20. března 2026"
        />
        <ArticleInlineCta
          title="Chcete přeskočit teorii?"
          body="Vytvořte si smlouvu o dílo online — formulář pokryje dílo, cenu, termín, akceptaci i záruky. Hotovo za 5 minut."
          buttonLabel="Vytvořit smlouvu o dílo"
          href="/smlouva-o-dilo"
          articleSlug="smlouva-o-dilo-2026"
        />
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-je-smlouva-o-dilo', label: 'Co je smlouva o dílo a kdy ji použít' },
            { href: '#co-musi-obsahovat', label: 'Co musí smlouva o dílo obsahovat' },
            { href: '#cena-a-zmenove-pozadavky', label: 'Cena díla a změnové požadavky — základ každého sporu' },
            { href: '#predani-a-akceptace', label: 'Předání díla a akceptační postup' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby objednatelů i zhotovitelů' },
            { href: '#smlouva-o-dilo-vs-sluzby', label: 'Smlouva o dílo vs. smlouva o poskytování služeb' },
            { href: '#zaver', label: 'Shrnutí a doporučení' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-je-smlouva-o-dilo">
        <h2>1. Co je smlouva o dílo a kdy ji použít</h2>
        <p>
          Smlouva o dílo je smlouva, při níž se zhotovitel zavazuje provést na svůj náklad a nebezpečí
          pro objednatele určité dílo a objednatel se zavazuje dílo převzít a zaplatit cenu.
          Řídí se <strong>§ 2586 a násl. zákona č. 89/2012 Sb. (občanský zákoník)</strong>.
        </p>
        <p>
          Klíčovým znakem smlouvy o dílo je <strong>výsledek</strong> —
          zhotovitel se nezavazuje pouze pracovat, ale dodat konkrétní dílo v konkrétní kvalitě.
          To ji odlišuje od smlouvy o poskytování služeb, kde jde o samotnou činnost (viz kapitola 6).
        </p>
        <h3>Kdy smlouvu o dílo použít</h3>
        <ul>
          <li>Stavební práce — rekonstrukce, přístavba, novostavba</li>
          <li>Řemeslné práce — elektroinstalace, instalatérství, malování, podlahy</li>
          <li>Vývoj softwaru, webových stránek nebo aplikací</li>
          <li>Grafické práce, tisk, výroba reklamních materiálů</li>
          <li>Výroba nábytku, strojů nebo jiných hmotných věcí na zakázku</li>
        </ul>
        <p className="post-note">
          <strong>Praktická poznámka:</strong> Zákon nevyžaduje, aby smlouva o dílo
          měla písemnou formu. V praxi je však písemná smlouva <strong>naprosto nezbytná</strong> —
          při ceně nad desítky tisíc korun je spor bez písemné smlouvy prakticky neřešitelný.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>2. Co musí smlouva o dílo obsahovat</h2>
        <p>
          Zákon vyžaduje jen minimum — ale tím minimem jsou věci, bez nichž smlouva vůbec nemůže fungovat.
          Praktická zkušenost ukazuje, že spory vznikají téměř výhradně tam,
          kde smlouva tyto body neošetřuje dostatečně konkrétně.
        </p>
        <h3>Základní obsah</h3>
        <div className="rows">
          {[
            { t: 'Identifikace stran', d: 'Objednatel a zhotovitel — jméno/název, adresa, IČO (u podnikatelů). U fyzické osoby datum narození.' },
            { t: 'Vymezení díla', d: 'Co přesně má být provedeno — co nejkonkrétnější popis. Vágní popis je zárodkem každého sporu.' },
            { t: 'Cena díla', d: 'Buď pevná cena, nebo způsob jejího určení (rozpočet, hodinová sazba, nákladová základna + zisk). Bez určení ceny platí cena obvyklá (§ 2586 odst. 2 OZ) a hrozí spor o její výši.' },
            { t: 'Čas provedení', d: 'Termín dokončení nebo dílčí milníky. Bez termínu nelze uplatnit sankce za prodlení.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <h3>Klíčová doporučená ujednání</h3>
        <ul>
          <li>
            <strong>Platební milníky a zálohová platba</strong> — záloha chrání zhotovitele,
            platba po akceptaci chrání objednatele. Ideálně: záloha 30–50 % při podpisu,
            doplatek po akceptaci díla.
          </li>
          <li>
            <strong>Akceptační postup</strong> — jak probíhá předání díla, co se stane při zjištění vad
            při akceptaci, lhůta pro akceptaci nebo odmítnutí, co se považuje za mlčky přijaté dílo.
          </li>
          <li>
            <strong>Smluvní pokuty</strong> — za prodlení zhotovitele s termínem, za prodlení objednatele
            s platbou. Bez smluvní pokuty máte pouze zákonné nároky, které se obtížně vymáhají.
          </li>
          <li>
            <strong>Záruční podmínky</strong> — délka záruky, způsob uplatnění reklamace,
            lhůta pro odstranění vady. Bez sjednané záruky platí zákonná odpovědnost za vady: vady je nutné oznámit
            bez zbytečného odkladu, nejpozději do 2 let od předání, skryté vady stavby do 5 let od převzetí.
          </li>
          <li>
            <strong>Postup při vícepracích</strong> — jak se zachází se změnami rozsahu (change request),
            kdo schvaluje vícepráce a v jaké formě. Bez tohoto ujednání se vícepráce stávají nejčastějším
            zdrojem sporů o cenu.
          </li>
        </ul>
        <ArticleInlineCta
          title="Smlouva o dílo online"
          body="Smlouva o dílo na SmlouvaHned pokrývá vymezení díla, platební milníky, akceptační postup, smluvní pokuty i záruční podmínky."
          buttonLabel="Vytvořit smlouvu o dílo"
          href="/smlouva-o-dilo"
          variant="subtle"
          articleSlug="smlouva-o-dilo-2026"
        />
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="cena-a-zmenove-pozadavky">
        <h2>3. Cena díla a změnové požadavky — základ každého sporu</h2>
        <p>
          Cena díla a způsob zacházení se změnami rozsahu jsou v praxi nejčastější příčinou sporů mezi
          objednateli a zhotoviteli. Každá ze stran má tendenci vykládat neurčitě formulované podmínky ve svůj prospěch.
        </p>
        <h3>Typy ujednání o ceně</h3>
        <div className="rows">
          {[
            {
              type: 'Pevná (paušální) cena',
              pros: 'Jistota pro objednatele — ví přesně, kolik zaplatí.',
              cons: 'Riziko pro zhotovitele při podhodnoceném rozsahu. Vícepráce musí být sjednány písemně a výslovně.',
            },
            {
              type: 'Cena dle rozpočtu',
              pros: 'Flexibilita při nejasném rozsahu na začátku projektu.',
              cons: 'Bez jasné metodiky může cena nekontrolovaně narůstat. Vyžaduje průběžné schvalování.',
            },
            {
              type: 'Hodinová sazba (time & material)',
              pros: 'Vhodné pro iterativní práce nebo vývoj softwaru.',
              cons: 'Objednatel nemá předem jistotu celkové ceny. Vyžaduje přesné výkaznictví odpracovaných hodin.',
            },
          ].map(c => (
            <div key={c.type}>
              <p><strong>{c.type}</strong></p>
              <p>Výhoda: {c.pros}</p>
              <p>Nevýhoda: {c.cons}</p>
            </div>
          ))}
        </div>
        <h3>Vícepráce a změnové požadavky</h3>
        <p>
          Vícepráce jsou práce nad rámec původně sjednaného díla. Bez explicitního ujednání platí,
          že zhotovitel je provádí na vlastní riziko — objednatel nemusí vícepráce zaplatit,
          pokud je předem neodsouhlasil.
        </p>
        <p className="post-note">
          <strong>Doporučení:</strong> Sjednejte ve smlouvě, že každá změna rozsahu
          musí být odsouhlasena <strong>písemně (e-mailem nebo podpisem change requestu)</strong> před zahájením prací.
          Ústní pokyny k víceprácím se špatně dokazují a jsou zdrojem sporů číslo jedna.
        </p>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="predani-a-akceptace">
        <h2>4. Předání díla a akceptační postup</h2>
        <p>
          Akceptační postup definuje, jak proběhne formální předání a převzetí díla, a je klíčový
          z hlediska platebních podmínek, záruky i případné odpovědnosti za vady.
        </p>
        <h3>Jak by měl akceptační proces vypadat</h3>
        <ol>
          <li>
            <strong>Oznámení dokončení</strong> — zhotovitel písemně (e-mailem) oznámí objednateli,
            že dílo je dokončeno a připraveno k akceptaci.
          </li>
          <li>
            <strong>Akceptační lhůta</strong> — objednatel má sjednanou lhůtu (typicky 5–10 pracovních dní)
            na provedení akceptační prohlídky.
          </li>
          <li>
            <strong>Akceptace nebo odmítnutí</strong> — objednatel buď dílo akceptuje (podpisem
            nebo e-mailem), nebo písemně uvede konkrétní vady, pro které odmítá přijmout.
            Vágní odmítnutí bez specifikace vad není relevantní.
          </li>
          <li>
            <strong>Mlčky přijaté dílo</strong> — ve smlouvě lze sjednat, že pokud objednatel v akceptační
            lhůtě nereaguje ani dílo neodmítne, považuje se dílo za akceptované. Tato klauzule chrání zhotovitele.
          </li>
        </ol>
        <p className="post-note">
          <strong>Dobré vědět:</strong> Smlouva o dílo ze SmlouvaHned obsahuje
          akceptační postup včetně lhůt, způsobu odmítnutí a následků bezdůvodného odmítnutí —
          nemusíte ho složitě formulovat sami.
        </p>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>5. Nejčastější chyby objednatelů i zhotovitelů</h2>
        <div className="rows">
          {[
            {
              n: '1',
              title: 'Příliš vágní popis díla',
              body: 'Největší zdroj sporů. "Rekonstrukce koupelny" nebo "vývoj webu" nestačí — smlouva musí obsahovat konkrétní specifikaci: co je součástí, jaké materiály, jaký standard provedení, jaké funkce. Čím konkrétnější popis, tím méně prostoru pro spory.',
            },
            {
              n: '2',
              title: 'Chybí termín nebo jsou milníky neurčité',
              body: 'Bez konkrétního termínu dokončení (nebo dílčích milníků) nelze uplatnit smluvní pokutu za prodlení. Formulace "v přiměřené době" nebo "jakmile to bude možné" jsou z hlediska vymahatelnosti bezcenné.',
            },
            {
              n: '3',
              title: 'Žádná smluvní pokuta za prodlení',
              body: 'Bez smluvní pokuty za prodlení s termínem nebo platbou máte jen zákonný nárok na náhradu škody — tedy musíte prokázat, jakou škodu vám prodlení způsobilo. To je v praxi složité a nákladné. Smluvní pokuta je jednodušší a jistější.',
            },
            {
              n: '4',
              title: 'Vícepráce bez písemného souhlasu',
              body: 'Klasická situace: řemeslník udělá víc, než bylo sjednáno, objednatel to ústně odsouhlasí, ale při faktuře odmítá zaplatit. Bez písemného souhlasu (byť e-mailem) jsou vícepráce obtížně vymahatelné.',
            },
            {
              n: '5',
              title: 'Chybí ujednání o vlastnictví výsledku',
              body: 'Zejména u duševního vlastnictví (software, design, grafika) je klíčové sjednat, jakou licenci objednatel získá a za jakých podmínek. Bez tohoto ujednání má objednatel zpravidla jen licenci k účelu smlouvy (§ 61 autorského zákona).',
            },
            {
              n: '6',
              title: 'Záloha bez zajištění vrácení',
              body: 'Objednatel vyplatí zálohu, zhotovitel nezačne nebo projekt opustí. Bez smluvního ujednání o vrácení zálohy při nesplnění díla se peníze obtížně vracejí. Sjednejte explicitně podmínky vrácení zálohy.',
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
        title="Chcete se těmto chybám vyhnout od začátku?"
        body="Smlouva o dílo na SmlouvaHned obsahuje specifikaci díla, platební milníky, akceptační postup, smluvní pokuty i záruky — ve strukturovaném formuláři, který vás provede každým krokem."
        buttonLabel="Vytvořit smlouvu o dílo"
        href="/smlouva-o-dilo"
        articleSlug="smlouva-o-dilo-2026"
      />
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="smlouva-o-dilo-vs-sluzby">
        <h2>6. Smlouva o dílo vs. smlouva o poskytování služeb</h2>
        <p>
          Rozlišení je prakticky důležité, protože se liší právní režim — zejména nároky z vad,
          záruční lhůty a způsob ukončení.
        </p>
        <div className="rows">
          <div>
            <p><strong>Smlouva o dílo (§ 2586 OZ)</strong></p>
            <ul>
              <li>Závazek k výsledku — konkrétní dílo</li>
              <li>Oznámení vad do 2 let od předání, skryté vady stavby do 5 let</li>
              <li>Právo objednatele na slevu nebo odstoupení při vadách</li>
              <li>Cena splatná při převzetí díla</li>
              <li>Příklady: rekonstrukce, vývoj webu, zakázková výroba</li>
            </ul>
          </div>
          <div>
            <p><strong>Smlouva o poskytování služeb (§ 1746 OZ)</strong></p>
            <ul>
              <li>Závazek k činnosti — ne nutně k výsledku</li>
              <li>Odpovědnost za odborný postup, ne za výsledek</li>
              <li>Cena zpravidla průběžná (měsíčně, hodinově)</li>
              <li>Snazší ukončení ze strany objednatele</li>
              <li>Příklady: účetnictví, marketing, konzultace, správa</li>
            </ul>
          </div>
        </div>
        <p>
          V praxi není vždy snadné typ smlouvy jednoznačně zařadit — záleží na konkrétním obsahu
          závazku. Pokud je výsledek jasně definován (funkční web, hotový byt), jde zpravidla o dílo.
          Pokud jde o průběžné zajišťování určité agendy (správa sociálních sítí, vedení účetnictví), jde zpravidla o služby.
        </p>
      </section>
      {/* ── SECTION 7: ZÁVĚR ────────────────────── */}
      <section id="zaver">
        <h2>7. Shrnutí a doporučení</h2>
        <p>
          Smlouva o dílo je základ každé zakázky — ať jde o rekonstrukci koupelny, vývoj aplikace
          nebo výrobu nábytku. Správně sepsaná chrání obě strany; vágní nebo chybějící je zárodkem sporu.
        </p>
        <ul>
          {[
            'Popište dílo co nejkonkrétněji — obecné formulace nestačí',
            'Sjednejte termín nebo dílčí milníky s konkrétními daty',
            'Zahrňte smluvní pokuty za prodlení na obou stranách',
            'Vícepráce schvalujte vždy písemně — e-mail stačí',
            'Definujte akceptační postup a co se považuje za přijaté dílo',
            'U díla s autorskými právy sjednejte převod nebo licenci k výsledku',
            'Pro nestandardní zakázky nebo sporné situace konzultujte advokáta',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Typické zakázky s jasně definovaným dílem — rekonstrukce, webový projekt, grafické práce, řemeslné práce. Generátor pokryje specifikaci, cenu, termín, akceptaci i záruky."
        lawyerSuitable="Velké stavební zakázky (statisíce až miliony Kč), zákazkový vývoj s komplexními autorskými právy, subdodavatelské řetězce nebo situace kde jedna strana odmítá standardní podmínky."
      />
      <ContextualProductOffer
        {...getContextualOffer('work_contract')}
        articleSlug="smlouva-o-dilo-2026"
      />
      {/* ── RELATED ARTICLES ────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/smlouva-o-dilo', label: 'Vytvořit smlouvu o dílo' },
          { href: '/sluzby', label: 'Smlouva o poskytování služeb' },
          { href: '/spoluprace', label: 'Smlouva o spolupráci' },
          { href: '/blog/kupni-smlouva-na-auto-2026', label: 'Kupní smlouva na auto — průvodce' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/smlouva-o-dilo-2026" cluster="prace" />
      <RelatedArticles currentSlug="smlouva-o-dilo-2026" />
    </article>
  );
}
