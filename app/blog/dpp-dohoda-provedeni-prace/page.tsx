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
import {
  DPP_MONTHLY_THRESHOLD_2026_CZK,
  MIN_WAGE_HOURLY_2026_CZK,
} from '@/lib/legal-constants-2026';

const dppThreshold2026 = DPP_MONTHLY_THRESHOLD_2026_CZK.toLocaleString('cs-CZ');
const minimumHourlyWage2026 = MIN_WAGE_HOURLY_2026_CZK.toLocaleString('cs-CZ', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const metadata = blogArticlePageMetadata("dpp-dohoda-provedeni-prace", {
  title: "DPP 2026: limit 300 hodin, odvody a povinnosti",
  description: "DPP 2026: limit 300 hodin a účast na pojištění při hrubém měsíčním příjmu 12 000 Kč ze všech DPP u jednoho zaměstnavatele. Přehled a formulář online.",
  keywords: ['DPP dohoda o provedení práce',
    'dohoda o provedení práce vzor 2026',
    'DPP limit hodin',
    'DPP odvody',
    'DPP srážková daň',
    'dohoda o provedení práce chyby',],
});

export default function DppPage() {
  const dppOffer = getContextualOffer('dpp');

  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="dpp-dohoda-provedeni-prace" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="DPP dohoda o provedení práce 2026" />
      {/* Article header */}
      <header>
        <h1>
          DPP 2026: limit 300 hodin, odvody a povinnosti
        </h1>
        <p className="post-lead">
          Dohoda o provedení práce je oblíbená pro brigády a krátkodobý přivýdělek. Pro rok 2026 si
          pohlídejte limit 300 hodin, hranici odvodů, dovolenou, rozvrh směn i oznamovací povinnosti.
          Níže najdete praktický přehled toho, co má správně sepsaná DPP obsahovat.
        </p>
        <ArticleMeta
          category="Práce a zaměstnání"
          readTime="9 min čtení"
          dateTime="2026-03-18"
          dateLabel="18. března 2026"
        />
        <ArticleCta title="Potřebujete DPP hned?">
          <p>Vytvořte dohodu o provedení práce online — s výpočtem hodinové odměny, správným vymezením práce a všemi povinnostmi zaměstnavatele. PDF ihned.</p>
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
            { href: '#odvody-dane', label: 'Odvody a daně v roce 2026' },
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
          Dohoda o provedení práce (DPP) je pracovněprávní vztah upravený § 75 zákoníku práce. Na rozdíl
          od pracovní smlouvy nebo dohody o pracovní činnosti (DPČ) je administrativně nejlehčí — ale
          platí pro ni přísný limit hodin a specifická pravidla pro odvody.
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
          v průměru přesáhnout polovinu stanovené týdenní pracovní doby (§ 76 ZP) a odvody jsou povinné od nižšího výdělku. DPP je výhodnější pro kratší spolupráci s výdělkem pod rozhodnou hranicí.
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
            { label: 'Do limitu se počítají', text: 'Všechny hodiny odpracované u daného zaměstnavatele v kalendářním roce, bez ohledu na počet uzavřených DPP.' },
            { label: 'Překročení limitu', text: 'Pokud zaměstnanec překročí 300 hodin, musí zaměstnavatel přejít na DPČ nebo pracovní smlouvu — případně hrozí sankce z kontroly inspektorátu práce.' },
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
        <h2>3. Odvody a daně v roce 2026</h2>
        <p>
          Daňový a odvodový režim DPP závisí na výši měsíční odměny. Klíčová hranice pro rok 2026:
        </p>
        <div className="post-table" role="region" aria-label="Odvody a daně v roce 2026" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Měsíční odměna</th>
                <th scope="col">Daň</th>
                <th scope="col">SP + ZP</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Do 11 999 Kč</td>
                <td>Srážková 15 % (bez podpisu prohlášení)</td>
                <td>Bez odvodů</td>
              </tr>
              <tr>
                <td>Do 11 999 Kč (s prohlášením)</td>
                <td>Zálohová 15 % — sleva na poplatníka</td>
                <td>Bez odvodů</td>
              </tr>
              <tr>
                <td>Od 12 000 Kč</td>
                <td>Zálohová 15–23 %</td>
                <td>SP + ZP povinné</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="post-note">
          <strong>Upozornění:</strong> Tabulka platí pro rok 2026. Od 1. 1. 2027 je hranice 12 500 Kč a u odměn, které
          jí nedosáhnou, se bez podepsaného prohlášení místo srážkové daně sráží záloha na daň ze samostatného
          základu (§ 6 odst. 4 zákona o daních z příjmů). Hranice se každoročně může měnit, aktuální hodnotu
          ověřte na webu MPSV.
        </p>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>4. Co musí DPP obsahovat</h2>
        <p>
          Zákoník práce (§ 75) stanoví minimální náležitosti DPP. Smlouva musí být uzavřena písemně
          a obsahovat:
        </p>
        <div className="rows">
          {[
            { t: 'Identifikace stran', d: 'Jméno, příjmení, datum narození, adresa zaměstnance. Název, sídlo, IČO, zastoupení zaměstnavatele.' },
            { t: 'Vymezení práce', d: 'Co přesně zaměstnanec dělá — druh práce, výstup nebo rozsah. Čím konkrétnější, tím lépe pro obě strany.' },
            { t: 'Rozsah práce (hodiny)', d: 'Sjednaný nebo odhadovaný rozsah hodin. Nutné sledovat, aby nebyl překročen limit 300 hodin.' },
            { t: 'Doba, na kterou se uzavírá', d: 'DPP lze uzavřít na dobu určitou (konkrétní projekt) nebo neurčitou s možností výpovědi.' },
            { t: 'Odměna za práci', d: `Minimálně ve výši minimální mzdy za hodinu (pro 2026: ${minimumHourlyWage2026} Kč/hod.). Způsob výplaty.` },
            { t: 'BOZP prohlášení', d: 'Poučení o bezpečnosti a ochraně zdraví při práci — nutné před zahájením práce.' },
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
              registrován už před nástupem. Povinnost platí i pro DPP pod hranicí {dppThreshold2026} Kč.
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
            { n: '3', title: 'Příliš vágní vymezení práce', body: 'DPP říká pouze „pomocné práce" nebo „administrativa". Inspektorát může takovou smlouvu považovat za zastřený pracovní poměr (tzv. švarcsystém), pokud zaměstnanec fakticky vykonává práci jako zaměstnanec.' },
            { n: '4', title: 'Odměna pod minimální mzdou', body: `Hodinová odměna na DPP musí odpovídat alespoň minimální mzdě (pro 2026: ${minimumHourlyWage2026} Kč/hod.). Nižší odměna je protiprávní a zakládá nárok na doplatek.` },
            { n: '5', title: 'Ústní DPP', body: 'Zákoník práce vyžaduje písemnou formu. Ústní dohoda je neplatná — v případě sporu neexistuje důkaz o podmínkách práce ani o výši odměny.' },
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
            'Od 1. července 2026: registrace nebo předregistrace na ČSSZ před zahájením práce, úplná registrace do 8 dnů',
            `Pojistné: pro rok 2026 sledujte rozhodný příjem ${dppThreshold2026} Kč/měsíc u jednoho zaměstnavatele`,
            'Smlouva musí být písemná a obsahovat vymezení práce, rozsah hodin a odměnu',
            `Hodinová odměna nesmí klesnout pod minimální mzdu (2026: ${minimumHourlyWage2026} Kč/hod.)`,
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
        generatorSuitable="DPP pro brigádníky, studenty, přivýdělek nebo jednorázové práce. Pokrývá vymezení práce, hodinový rozsah, odměnu a BOZP prohlášení dle zákoníku práce 2026."
        lawyerSuitable="Opakovaná spolupráce se stejným člověkem, kde hrozí posouzení jako zastřený pracovní poměr (švarcsystém). Situace s převzetím zahraničního zaměstnance nebo práce vyžadující zvláštní oprávnění."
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
        <p className="post-small">{dppOffer.price} · Dle ZP · Platné pro 2026</p>
      </ArticleCta>
      {/* ── RELATED ─────────────────────────────── */}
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
