import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ContextualProductOffer from '@/app/components/marketing/ContextualProductOffer';
import { getContextualOffer } from '@/lib/marketing/contextual-offers';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleCta, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import OfficialSources from '@/app/components/blog/OfficialSources';
import { DPP_SOURCES, dppThreshold2026, dppThreshold2027, hourlyMinimums } from '@/lib/legal/dpp-guide';

export const metadata = blogArticlePageMetadata("dpp-dohoda-provedeni-prace", {
  title: "DPP 2026 a 2027: limit 300 hodin, odvody a daně",
  description: "Dohoda o provedení práce v letech 2026 a 2027. Jak sčítat 300 hodin, kdy platíte pojistné a jak se od ledna mění daň bez prohlášení poplatníka.",
  keywords: ['DPP dohoda o provedení práce',
    'dohoda o provedení práce 2027',
    'DPP limit hodin',
    'DPP odvody',
    'DPP zdanění',
    'dohoda o provedení práce chyby',],
});

export default function DppPage() {
  const dppOffer = getContextualOffer('dpp');

  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="dpp-dohoda-provedeni-prace" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Dohoda o provedení práce" />
      {/* Article header */}
      <header>
        <h1>
          DPP 2026 a 2027: limit 300 hodin, odvody a daně
        </h1>
        <p className="post-lead">
          Dohoda o provedení práce je oblíbená pro brigády a krátkodobý přivýdělek. V obou letech platí
          limit 300 hodin u jednoho zaměstnavatele. Od ledna 2027 se mění hranice pojistného,
          minimální odměna i zdanění dohod bez prohlášení poplatníka.
        </p>
        <ArticleMeta
          category="Práce a zaměstnání"
          readTime="9 min čtení"
          dateTime="2026-03-18"
          dateLabel="18. března 2026"
          dateModified="2026-12-30"
          dateModifiedLabel="30. prosince 2026"
        />
        <ArticleCta title="Potřebujete DPP hned?">
          <p>Vytvořte dohodu o provedení práce online — s kontrolou minimální odměny a rozsahu práce. PDF ihned.</p>
          <p className="post-cta__action">
            <TrackedLink
              href="/dpp"
              eventName="blog_cta_click"
              eventParams={{ surface: 'blog_article', cta_type: 'hero_primary', destination: '/dpp' }}
              className="site-button-primary w-full sm:w-auto"
            >
              {dppOffer.cta}
            </TrackedLink>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-je-dpp', label: 'Co je DPP a kdy ji použít' },
            { href: '#limit-hodin', label: 'Limit 300 hodin ročně — jak se počítá' },
            { href: '#odvody-dane', label: 'Odvody a daně v letech 2026 a 2027' },
            { href: '#co-musi-obsahovat', label: 'Co musí DPP obsahovat' },
            { href: '#povinnosti-zamestnavatele', label: 'Povinnosti zaměstnavatele' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby' },
            { href: '#zaver', label: 'Shrnutí' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-je-dpp">
        <h2>1. Co je DPP a kdy ji použít</h2>
        <p>
          Dohoda o provedení práce (DPP) je pracovněprávní vztah upravený § 75 zákoníku práce. Můžete ji uzavřít
          i na pravidelnou práci, pokud dodržíte roční rozsah a další povinnosti.
        </p>
        <div className="rows">
          {[
            { t: 'Brigádník', d: 'Student nebo důchodce na pravidelné brigádě do 300 hodin ročně u jednoho zaměstnavatele.' },
            { t: 'Jednorázová práce', d: 'Překlad dokumentu, grafický návrh, oprava webu — konkrétní výstup za sjednanou odměnu.' },
            { t: 'Sezónní výpomoc', d: 'Výpomoc v sezóně, na akci nebo projektu bez nutnosti zakládat živnost nebo s.r.o.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <p className="post-note">
          <strong>DPP vs. DPČ:</strong> Dohoda o pracovní činnosti (DPČ) nemá roční limit 300 hodin. Práce ale nesmí
          v průměru přesáhnout polovinu stanovené týdenní pracovní doby (§ 76 ZP). Průměr se posuzuje za dobu dohody, nejdéle za 52 týdnů.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="limit-hodin">
        <h2>2. Limit 300 hodin ročně — jak se počítá</h2>
        <p>
          Zákoník práce stanovuje, že u jednoho zaměstnavatele lze na DPP odpracovat nejvýše
          <strong> 300 hodin ročně</strong> (v rámci kalendářního roku 1. 1. — 31. 12.).
          Limit se počítá za každého zaměstnavatele zvlášť — u dvou zaměstnavatelů tak lze mít celkem 600 hodin.
        </p>
        <div className="rows">
          {[
            { label: 'Do limitu se počítají', text: 'Hodiny skutečně odpracované na všech DPP u stejného zaměstnavatele v kalendářním roce. Dovolená se do limitu nezapočítává.' },
            { label: 'Překročení limitu', text: 'Po vyčerpání 300 hodin už nelze v daném roce u stejného zaměstnavatele na DPP pracovat. Pro další práci zvažte předem DPČ nebo pracovní smlouvu.' },
            { label: 'Více DPP u jednoho zaměstnavatele', text: 'Nelze obejít limit uzavřením více DPP na různé práce u téhož zaměstnavatele — hodiny se sčítají.' },
          ].map(i => (
            <div key={i.label}>
              <p><strong>{i.label}</strong></p>
              <p>{i.text}</p>
            </div>
          ))}
        </div>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="odvody-dane">
        <h2>3. Odvody a daně v letech 2026 a 2027</h2>
        <p>
          Sečtěte započitatelné hrubé příjmy ze všech DPP zúčtované za kalendářní měsíc
          u stejného zaměstnavatele. Při dosažení hranice se z DPP odvádí sociální i zdravotní
          pojištění. Příjmy od různých zaměstnavatelů se nesčítají.
        </p>
        <div className="post-table" role="region" aria-label="Pojistné a daň u DPP" tabIndex={0}>
          <table className="min-w-0">
            <thead>
              <tr>
                <th scope="col">Rok</th>
                <th scope="col">Pojistné od</th>
                <th scope="col">Daň pod hranicí bez prohlášení</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">2026</th>
                <td className="whitespace-nowrap">{dppThreshold2026} Kč</td>
                <td>15% srážková daň</td>
              </tr>
              <tr>
                <th scope="row">2027</th>
                <td className="whitespace-nowrap">{dppThreshold2027} Kč</td>
                <td>15% záloha ze samostatného základu daně bez měsíčních slev</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          Při dosažení hranice nebo při podepsaném prohlášení poplatníka se uplatní běžná záloha
          na daň. Pod hranicí se z DPP pojistné neodvádí. Pokud nemáte zdravotní pojištění
          vyřešené jinak, ověřte u své pojišťovny, zda si ho musíte platit sami.
        </p>
        <p className="post-note">
          <strong>Příklad přechodu mezi roky.</strong> U odměny zúčtované za prosinec 2026
          a vyplacené v běžném lednovém termínu může ještě platit srážková daň.
          Nový režim podle § 6 odst. 4 zákona o daních z příjmů platí pro příjmy roku 2027.
        </p>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>4. Co musí DPP obsahovat</h2>
        <p>
          DPP uzavřete písemně a jedno vyhotovení předejte zaměstnanci. Uveďte sjednané práce,
          dobu trvání, výši odměny a podmínky jejího poskytování (§ 75, § 77 a § 138 zákoníku práce).
          Před nástupem zkontrolujte i další praktické kroky.
        </p>
        <div className="rows">
          {[
            { t: 'Identifikace stran', d: 'Jméno, příjmení, datum narození, adresa zaměstnance. Název, sídlo, IČO, zastoupení zaměstnavatele.' },
            { t: 'Vymezení práce', d: 'Co přesně zaměstnanec dělá — druh práce, výstup nebo rozsah. Čím konkrétnější, tím lépe pro obě strany.' },
            { t: 'Rozsah práce (hodiny)', d: 'Sjednaný nebo odhadovaný rozsah hodin. Nutné sledovat, aby nebyl překročen limit 300 hodin.' },
            { t: 'Doba, na kterou se uzavírá', d: 'DPP lze uzavřít na dobu určitou (konkrétní projekt) nebo neurčitou s možností výpovědi.' },
            { t: 'Odměna za práci', d: `Při stanovené týdenní pracovní době 40 hodin je hodinové minimum ${hourlyMinimums}.` },
            { t: 'Školení BOZP', d: 'Poučení o bezpečnosti a ochraně zdraví při práci — nutné před zahájením práce.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <p>
          <TrackedLink
            href="/dpp"
            eventName="blog_cta_click"
            eventParams={{ surface: 'blog_article', cta_type: 'inline_text', destination: '/dpp' }}
            className="link-gold-elegant post-cta__link"
          >
            Vytvořit DPP se všemi náležitostmi dle zákoníku práce
          </TrackedLink>
        </p>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="povinnosti-zamestnavatele">
        <h2>5. Povinnosti zaměstnavatele</h2>
        <p>
          Uzavření DPP s sebou nese administrativní povinnosti, které mnozí zaměstnavatelé podceňují:
        </p>
        <div className="rows">
          <div>
            <p><strong>Oznámení na ČSSZ</strong></p>
            <p>
              Od 1. července 2026 musí zaměstnavatel každého zaměstnance včetně DPP přihlásit ještě
              před zahájením práce. U českého zaměstnance lze použít předregistraci na ePortálu ČSSZ
              a úplnou registraci dokončit do 8 dnů od nástupu; zahraniční zaměstnanec musí být plně
              registrován už před nástupem. Povinnost platí i pro DPP bez účasti na pojištění.
            </p>
          </div>
          <div>
            <p><strong>Rozvrh směn a dovolená</strong></p>
            <p>
              S písemným rozvrhem nebo změnou seznamte zaměstnance nejpozději 3 dny před začátkem
              směny nebo rozvrženého období, pokud si nedohodnete jinou lhůtu. Pro nárok na dovolenou
              musí v daném kalendářním roce vztah trvat nepřetržitě alespoň 28 dní a zaměstnanec
              musí pro účely dovolené odpracovat alespoň 80 hodin.
            </p>
          </div>
          <div>
            <p><strong>Evidence pracovní doby</strong></p>
            <p>
              Zaměstnavatel musí vést evidenci odpracovaných hodin u každého zaměstnance na DPP.
              Slouží k doložení dodržení limitu 300 hodin a ke správnému výpočtu odměny.
            </p>
          </div>
          <div>
            <p><strong>Výplatní páska a zúčtovací list</strong></p>
            <p>
              Zaměstnavatel je povinen vydat zaměstnanci písemný doklad o výplatě (zúčtovací list)
              za každý kalendářní měsíc, ve kterém byla odměna vyplacena.
            </p>
          </div>
          <div>
            <p><strong>Potvrzení o zaměstnání (Zápočtový list)</strong></p>
            <p>
              Při skončení DPP vydává zaměstnavatel potvrzení o zaměstnání (§ 313 ZP), pokud DPP
              založila účast na nemocenském pojištění nebo pokud byly z odměny prováděny srážky
              při výkonu rozhodnutí či exekuci. Nejde tedy o automatickou povinnost u každé DPP.
            </p>
          </div>
        </div>
      </section>
      {/* ── MID CTA ─────────────────────────────── */}
      <ContextualProductOffer
        {...dppOffer}
        articleSlug="dpp-dohoda-provedeni-prace"
      />
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>6. Nejčastější chyby</h2>
        <div className="rows">
          {[
            { n: '1', title: 'Chybějící registrace před nástupem', body: 'Od 1. července 2026 musí být každý zaměstnanec na DPP před zahájením práce plně registrován nebo u českého zaměstnance alespoň předregistrován na ČSSZ. Úplná registrace se následně dokončí do 8 dnů od nástupu.' },
            { n: '2', title: 'Překročení limitu 300 hodin', body: 'Zaměstnavatel nevede evidenci hodin a zjistí překročení limitu až při kontrole z inspektorátu práce. Řešení: pravidelně sledovat hodiny a v případě delší spolupráce přejít včas na DPČ.' },
            { n: '3', title: 'Příliš vágní vymezení práce', body: 'U obecného popisu „pomocné práce“ může vzniknout spor o rozsah úkolů. Uveďte konkrétní činnosti.' },
            { n: '4', title: 'Odměna pod minimální mzdou', body: `Pokud odměna přepočtená na hodinu nedosáhne příslušného minima, zaměstnavatel musí rozdíl doplatit. Při stanovených 40 hodinách týdně je minimum ${hourlyMinimums}.` },
            { n: '5', title: 'Ústní DPP', body: 'Zákoník práce vyžaduje písemnou formu. Po zahájení plnění už se nelze dovolávat neplatnosti kvůli chybějící písemné formě (§ 20 zákoníku práce). Podmínky se ale obtížně dokazují.' },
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
            'DPP lze uzavřít na max. 300 hodin ročně u jednoho zaměstnavatele — sledujte evidenci',
            'Registrace na ČSSZ před začátkem práce, u občanů ČR lze využít předregistraci a údaje doplnit do 8 dnů od nástupu',
            `Pojistné se odvádí ze součtu DPP u jednoho zaměstnavatele za měsíc od ${dppThreshold2026} Kč v roce 2026 a od ${dppThreshold2027} Kč v roce 2027`,
            'Smlouva musí být písemná a obsahovat vymezení práce, dobu trvání, odměnu a podmínky jejího poskytování',
            `Hodinové minimum při stanovené týdenní pracovní době 40 hodin činí ${hourlyMinimums}`,
            'Potvrzení o zaměstnání se u DPP vydává jen při účasti na nemocenském pojištění nebo exekučních srážkách',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="DPP pro brigádníky, studenty, přivýdělek nebo jednorázové práce. Pokrývá vymezení práce, hodinový rozsah, odměnu a základní údaje o BOZP."
        lawyerSuitable="Spory o odměnu, souběh více vztahů, zaměstnávání cizinců nebo práce vyžadující zvláštní oprávnění."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte DPP online za 5 minut">
        <p>
          Formulář vás provede každou částí dohody — od vymezení práce po odměnu a BOZP. PDF ke stažení ihned.
        </p>
        <p className="post-cta__action">
          <TrackedLink
            href="/dpp"
            eventName="blog_cta_click"
            eventParams={{ surface: 'blog_article', cta_type: 'final_primary', destination: '/dpp' }}
            className="site-button-primary w-full sm:w-auto"
          >
            {dppOffer.cta}
          </TrackedLink>
        </p>
        <p className="post-small">{dppOffer.price} · Dle ZP · Limity pro roky 2026 a 2027</p>
      </ArticleCta>
      {/* ── RELATED ─────────────────────────────── */}
      <OfficialSources sources={DPP_SOURCES} />
      <ArticleLinks
        links={[
          { href: '/dpp', label: 'Vytvořit DPP online' },
          { href: '/blog/pracovni-smlouva-2026', label: 'Pracovní smlouva' },
          { href: '/pracovni', label: 'Vytvořit pracovní smlouvu' },
          { href: '/blog/smlouva-o-dilo-2026', label: 'Smlouva o dílo' },
          { href: '/blog/smlouva-o-dilo-vs-dpp-2026', label: 'DPP, nebo smlouva o dílo?' },
          { href: '/blog/limit-dpp-2027', label: 'Limit DPP a odvody od ledna 2027' },
          { href: '/blog/zkusebni-doba-2026', label: 'Délka a prodloužení zkušební doby' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/dpp-dohoda-provedeni-prace" cluster="prace" />
      <RelatedArticles currentSlug="dpp-dohoda-provedeni-prace" />
    </article>
  );
}
