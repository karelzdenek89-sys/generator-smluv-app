import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ContextualProductOffer from '@/app/components/marketing/ContextualProductOffer';
import { getContextualOffer } from '@/lib/marketing/contextual-offers';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleCta, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';
import PartnerEditorialOffer from '@/app/components/partners/PartnerEditorialOffer';
import { getEditorialPartnerOffer } from '@/lib/partners/catalog';
import TrackedLink from '@/app/components/analytics/TrackedLink';

export const metadata = blogArticlePageMetadata("kupni-smlouva-na-auto-2026", {
  title: "Kupní smlouva na auto 2026: co musí obsahovat",
  description: "Co má obsahovat kupní smlouva na auto v roce 2026? Zkontrolujte VIN, stav tachometru, známé vady, předání vozu i přepis na úřadě.",
  keywords: ['kupní smlouva na auto 2026',
    'co musí obsahovat kupní smlouva na auto',
    'kupní smlouva vozidlo vzor',
    'kupní smlouva auto ojetý vůz',
    'jak prodat auto smlouva',
    'kupní smlouva auto vin',
    'kupní smlouva auto náležitosti',],
});

export default function KupniSmlouvaAutoPage() {
  const cebiaOffer = getEditorialPartnerOffer('cebia_vehicle_history', 'cs');

  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="kupni-smlouva-na-auto-2026" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Kupní smlouva na auto 2026" />
      {/* Article header */}
      <header>
        <h1>
          Kupní smlouva na auto 2026: co musí obsahovat
        </h1>
        <p className="post-lead">
          Prodáváte nebo kupujete ojetý vůz? Správně sepsaná kupní smlouva na auto vás ochrání před
          spory o stav vozidla, skryté vady i manipulovaný tachometr. Zjistěte, co nesmí chybět.
        </p>
        <ArticleMeta
          category="Vozidla"
          readTime="9 min čtení"
          dateTime="2026-03-15"
          dateLabel="15. března 2026"
        />
        {/* Inline CTA */}
        <ArticleCta title="Chcete přeskočit teorii?">
          <p>Vytvořte si kupní smlouvu na auto online — formulář pokryje VIN, STK, emise i předání. Hotovo za 5 minut.</p>
          <p className="post-cta__action">
            <TrackedLink
              href="/auto"
              eventName="blog_cta_click"
              eventParams={{ surface: 'blog_article', cta_type: 'hero_primary', destination: '/auto' }}
              className="site-button-primary w-full sm:w-auto"
            >
              Vytvořit kupní smlouvu na auto
            </TrackedLink>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#proc-pisemna-smlouva', label: 'Proč nestačí jen ústní dohoda nebo rukou psaný lístek' },
            { href: '#co-musi-obsahovat', label: 'Co musí kupní smlouva na auto obsahovat' },
            { href: '#vin-stkemise', label: 'VIN, STK a emise — proč jsou klíčové' },
            { href: '#jak-overit-vozidlo', label: 'Jak ověřit vozidlo před podpisem smlouvy' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby při prodeji ojetého vozu' },
            { href: '#predani-a-registrace', label: 'Předání vozidla a přepis na úřadu' },
            { href: '#zaver', label: 'Shrnutí a doporučení' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="proc-pisemna-smlouva">
        <h2>1. Proč nestačí jen ústní dohoda nebo rukou psaný lístek</h2>
        <p>
          Prodej automobilu upravuje <strong>§ 2079 a násl. zákona č. 89/2012 Sb. (občanský zákoník)</strong>.
          Zákon písemnou formu kupní smlouvy výslovně nevyžaduje — ale v případě sporu je písemná smlouva
          <strong> jediným přesvědčivým důkazem</strong> o tom, na čem jste se dohodli.
        </p>
        <p>
          Prodej ojetého vozu je jednou z nejčastějších příčin soukromoprávních sporů v ČR. Nejčastěji jde o:
        </p>
        <ul>
          <li>Spory o stav vozu — kupující tvrdí, že vůz nebyl v deklarovaném stavu</li>
          <li>Manipulovaný tachometr — bez smlouvy nelze dokázat, jaký stav km byl při prodeji</li>
          <li>Skryté vady — motor, převodovka, karoserie — o nichž prodávající věděl, ale nesdělil je</li>
          <li>Spory o kupní cenu nebo způsob platby</li>
        </ul>
        <p className="post-note">
          <strong>Praktická poznámka:</strong> Rukou psaná smlouva sepsaná na parkovišti
          je sice lepší než nic — ale zpravidla postrádá klíčové náležitosti (VIN, přesný popis stavu,
          prohlášení o vadách), bez nichž může být obtížně vymahatelná.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>2. Co musí kupní smlouva na auto obsahovat</h2>
        <p>
          Dobře sestavená kupní smlouva na vozidlo musí zachytit všechny okolnosti, které mohou být
          předmětem sporu. Pokud se prodávající a kupující neshodnou na podmínkách,
          rozhodne text smlouvy — <strong>nebo její absence</strong>.
        </p>
        <h3>Povinné a zásadní náležitosti</h3>
        <div className="rows">
          {[
            { t: 'Identifikace stran', d: 'Celé jméno, adresa, datum narození nebo rodné číslo prodávajícího i kupujícího. U firem IČO a sídlo.' },
            { t: 'Přesná identifikace vozidla', d: 'Značka, model, rok výroby, VIN (17místný kód), SPZ, barva, typ karoserie, objem a výkon motoru.' },
            { t: 'Stav tachometru', d: 'Konkrétní počet kilometrů ke dni podpisu smlouvy. Základ pro případ sporu o manipulaci.' },
            { t: 'Kupní cena a způsob platby', d: 'Přesná částka v Kč nebo EUR, způsob úhrady (hotovost, bankovní převod), datum splatnosti.' },
            { t: 'Prohlášení o stavu vozidla', d: 'Popis technického stavu, kosmetických vad, stav STK a emisní kontroly, případné nehody v historii.' },
            { t: 'Datum a místo předání', d: 'Kdy a kde proběhne fyzické předání vozidla a klíčů a dokladů k vozidlu.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <h3>Doporučená ujednání, která smlouvu posilují</h3>
        <ul>
          <li>
            <strong>Prohlášení o vadách a zástavním právu</strong> — prodávající výslovně prohlásí,
            že vozidlo není zastaveno, není předmětem leasingu a že sdělil všechny mu známé vady.
          </li>
          <li>
            <strong>Smluvní pokuta za nepravdivé prohlášení</strong> — motivuje prodávajícího k pravdivosti
            a dává kupujícímu nárok v případě, že zamlčí vadu.
          </li>
          <li>
            <strong>Stav dokladů a příslušenství</strong> — kolik klíčů je předáváno, zda je servisní knížka,
            zimní pneumatiky, nabíječka (u elektromobilů), dálniční známka.
          </li>
          <li>
            <strong>Odpovědnost za vady</strong> — prodej jak stojí a leží (as is) u ojetých vozů
            je legitimitní, ale musí být výslovně sjednán a nesmí zakrývat úmyslně zamlčené vady.
          </li>
        </ul>
        <div className="post-note">
          <p>
            Kupní smlouva na auto od SmlouvaHned pokrývá VIN, STK, stav tachometru, prohlášení o vadách i zástavní právo — vše ve strukturovaném formuláři.
          </p>
          <p><TrackedLink
            href="/auto"
            eventName="blog_cta_click"
            eventParams={{ surface: 'blog_article', cta_type: 'inline_text', destination: '/auto' }}
            className="link-gold-elegant post-cta__link"
          >
            Vytvořit kupní smlouvu na auto online
          </TrackedLink></p>
        </div>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="vin-stkemise">
        <h2>3. VIN, STK a emise — proč jsou klíčové</h2>
        <h3>VIN — jednoznačná identifikace vozidla</h3>
        <p>
          VIN (Vehicle Identification Number) je 17místný alfanumerický kód, který jednoznačně identifikuje
          každé vozidlo na světě. Najdete ho na štítku pod čelním sklem, v osvědčení o registraci vozidla a
          vyraženém na karoserii (zpravidla v oblasti prahu dveří nebo podlahy).
        </p>
        <p>
          VIN je v smlouvě klíčový z několika důvodů: umožňuje ověřit historii vozu ve veřejných
          databázích (CarVertical, Cebia), odhalit přepsaná čísla nebo kradená vozidla a jednoznačně
          prokázat, o kterém vozu smlouva hovoří.
        </p>
        <h3>STK a emisní kontrola</h3>
        <p>
          Stav STK (Státní technické kontroly) a emisní kontroly má přímý dopad na použitelnost vozidla
          po koupi. Pokud STK brzy vyprší, kupující musí okamžitě investovat do kontroly.
          Ve smlouvě uvádějte:
        </p>
        <ul>
          <li>Datum platnosti STK (s razítkem a příslušnou přilepenou nálepkou)</li>
          <li>Datum poslední emisní kontroly (pro vozy podléhající emisní kontrole)</li>
          <li>Případné závady zjištěné při poslední STK (včetně tzv. doporučení)</li>
        </ul>
        <p className="post-note">
          <strong>Pozor:</strong> Pokud prodávající uvede platnou STK, ale v době prodeje
          je STK ve skutečnosti propadlá nebo vozidlo STK neprošlo, jde o podstatnou vadu věci.
          Kupující má právo na slevu z kupní ceny nebo odstoupení od smlouvy.
        </p>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="jak-overit-vozidlo">
        <h2>4. Jak ověřit vozidlo před podpisem smlouvy</h2>
        <p>
          Před podpisem kupní smlouvy doporučujeme projít následující checklist. Každý bod, který
          vynecháte, může být zdrojem pozdějšího sporu nebo finanční ztráty.
        </p>
        <div className="rows">
          {[
            {
              title: 'Prověřte historii VINem',
              body: 'Zadejte VIN do databází jako Cebia, CarVertical nebo bezplatně do Carjetu. Zjistíte historii servisů, záznamy o nehodách, počty kilometrů v různých zemích a případná zástavní práva.',
            },
            {
              title: 'Ověřte zástavní právo',
              body: 'Vozidlo může být předmětem leasingu nebo zajišťovacího převodu vlastnictví — formálně je pak stále v majetku leasingové společnosti, i když je ve fyzické držbě prodávajícího. Tuto informaci lze ověřit v CEZ (Centrální evidence závazků) nebo přes Cebia.',
            },
            {
              title: 'Nechte prohlédnout mechanikem',
              body: 'Nezávislá technická prohlídka u důvěryhodného servisu stojí zpravidla 1 000–2 500 Kč a může odhalit závady v hodnotě desetitisíců. Rozumný prodávající prohlídku neodmítne.',
            },
            {
              title: 'Zkontrolujte servisní historii',
              body: 'Servisní knížka (fyzická nebo elektronická) dokládá pravidelnou údržbu a opravy. Chybějící záznamy nebo velké časové mezery jsou varovným signálem.',
            },
            {
              title: 'Ověřte totožnost prodávajícího',
              body: 'Prodávající musí být buď vlastník vozu, nebo musí mít plnou moc vlastníka. Požadujte platný občanský průkaz nebo pas a porovnejte jméno s osvědčením o registraci vozidla.',
            },
          ].map(c => (
            <div key={c.title}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>5. Nejčastější chyby při prodeji ojetého vozu</h2>
        <div className="rows">
          {[
            {
              n: '1',
              title: 'Chybí popis závad a stavu vozidla',
              body: 'Nejčastější příčina sporů. Pokud smlouva neobsahuje prohlášení o stavu, kupující může po prodeji tvrdit, že vada existovala již při koupi. Uveďte konkrétně: škrábanec na zadním nárazníku, opravená nehoda vpravo, opotřebená přední sada brzd.',
            },
            {
              n: '2',
              title: 'Není uveden stav tachometru',
              body: 'Stav tachometru do smlouvy vždy uveďte. Bez něj se obtížně prokazuje, jaký nájezd prodávající deklaroval. Neoprávněná změna údaje je přestupek s pokutou do 500 000 Kč a podle okolností může jít i o podvod.',
            },
            {
              n: '3',
              title: 'Prodej vozu zatíženého leasingem',
              body: 'Prodávající, který prodá vozidlo ve vlastnictví leasingové společnosti bez jejího souhlasu, se dopouští trestného činu podvodu. Kupující pak může přijít o vozidlo i o peníze. Vždy vyžadujte prohlášení, že vozidlo není předmětem leasingu nebo zástavy.',
            },
            {
              n: '4',
              title: 'Nepísemná dohoda o ceně',
              body: 'Prodej "za jinou cenu" pro daňové účely (například fakturovaných jen 50 000 Kč místo skutečných 200 000 Kč) je daňovým únikem s právními důsledky pro obě strany. Vždy uvádějte skutečnou kupní cenu.',
            },
            {
              n: '5',
              title: 'Chybí přepis na úřadě',
              body: 'Bez zápisu změny vlastníka v registru zůstáváte v systému stále vedení u vozidla — může to komplikovat přestupky, pojistné události i dálniční poplatky. Žádost o zápis změny vlastníka podejte nejpozději do 10 pracovních dnů od přechodu vlastnického práva (§ 8 odst. 2 zák. č. 56/2001 Sb.).',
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
      <ContextualProductOffer
        {...getContextualOffer('car_sale')}
        articleSlug="kupni-smlouva-na-auto-2026"
      />
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="predani-a-registrace">
        <h2>6. Předání vozidla a přepis na úřadu</h2>
        <p>
          Samotné podepsání smlouvy nestačí — klíčové jsou také praktické kroky po podpisu.
        </p>
        <h3>Co si předat při fyzickém předání vozu</h3>
        <ul>
          <li>Klíče (všechny sady) a případně kód imobilizéru nebo radiopřijímače</li>
          <li>Osvědčení o registraci vozidla a technický průkaz, byl-li vydán</li>
          <li>Servisní knížka (pokud existuje)</li>
          <li>Veškeré příslušenství zmíněné ve smlouvě</li>
        </ul>
        <h3>Přepis na úřadě</h3>
        <p>
          Přepis vozidla na nového majitele se provádí na příslušném obecním úřadě s rozšířenou působností.
          Společnou žádost dosavadního a nového vlastníka je třeba podat <strong>do 10 pracovních dnů</strong> od přechodu vlastnického práva (§ 8 odst. 2 zák. č. 56/2001 Sb.).
          K přepisu si připravte:
        </p>
        <ul>
          <li>Osvědčení o registraci vozidla (k žádosti se přikládá podle § 8 odst. 4)</li>
          <li>Technický průkaz, byl-li vydán, a kupní smlouvu jako doklad o převodu</li>
          <li>Doklady totožnosti obou žadatelů, případně plnou moc s úředně ověřeným podpisem</li>
          <li>Povinné ručení kupujícího a platnou technickou prohlídku včetně evidenční kontroly</li>
        </ul>
        <p className="post-note">
          <strong>Dobré vědět:</strong> Kupní smlouva na auto ze SmlouvaHned identifikuje strany,
          vozidlo i převod vlastnictví a slouží jako doklad o převodu. O zápisu změny vlastníka rozhoduje úřad
          podle společné žádosti a jejích příloh.
        </p>
      </section>
      {/* ── SECTION 7: ZÁVĚR ────────────────────── */}
      <section id="zaver">
        <h2>7. Shrnutí a doporučení</h2>
        <p>
          Kupní smlouva na auto je při prodeji ojetého vozidla naprosto zásadní. Chrání obě strany —
          prodávajícího před neoprávněnými reklamacemi, kupujícího před skrytými vadami.
        </p>
        <ul>
          {[
            'Vždy uzavírejte písemnou smlouvu — i při prodeji přátelům nebo rodině',
            'Uveďte VIN, přesný stav tachometru, stav STK a emisí',
            'Popište konkrétní vady a stav vozidla — neurčité formulace vás nechrání',
            'Ověřte zástavní právo nebo leasing na vozidle před podpisem',
            'Prověřte historii vozidla přes VIN databáze (Cebia, CarVertical)',
            'Podejte žádost o zápis změny vlastníka do 10 pracovních dnů (§ 8 odst. 2 zák. č. 56/2001 Sb.)',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Standardní soukromý prodej osobního automobilu, motocyklu nebo jiného vozidla mezi fyzickými osobami. Generátor pokryje VIN, STK, stav tachometru, prohlášení o vadách i podmínky předání."
        lawyerSuitable="Prodej vozidla zatíženého zástavním právem, spory o stav nebo cenu vozidla, fleetový nebo komerční prodej, nebo situace kde existuje riziko podvodu (podezřelá historie, nejasný vlastník)."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte kupní smlouvu na auto online">
        <p>
          Formulář pokryje VIN, STK, stav tachometru i prohlášení o vadách.
          Hotovo za méně než 5 minut, PDF ke stažení ihned po zaplacení.
        </p>
        <p className="post-cta__action">
          <TrackedLink
            href="/auto"
            eventName="blog_cta_click"
            eventParams={{ surface: 'blog_article', cta_type: 'final_primary', destination: '/auto' }}
            className="site-button-primary w-full sm:w-auto"
          >
            Vytvořit kupní smlouvu na auto
          </TrackedLink>
        </p>
        <p className="post-small">Od 99 Kč · Dle § 2079 OZ · Platné pro 2026</p>
      </ArticleCta>
      {cebiaOffer ? (
        <PartnerEditorialOffer
          offer={cebiaOffer}
          sourcePage="/blog/kupni-smlouva-na-auto-2026"
        />
      ) : null}

      {/* ── RELATED ARTICLES ────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/auto', label: 'Vytvořit kupní smlouvu na auto' },
          { href: '/kupni', label: 'Kupní smlouva na movitou věc' },
          { href: '/blog/najemni-smlouva-vzor-2026', label: 'Nájemní smlouva — průvodce' },
          { href: '/plna-moc', label: 'Plná moc' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/kupni-smlouva-na-auto-2026" cluster="auto" />
      <RelatedArticles currentSlug="kupni-smlouva-na-auto-2026" />
    </article>
  );
}
