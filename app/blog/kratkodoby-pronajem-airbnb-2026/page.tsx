import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ArticlePageLayout from '@/app/components/blog/ArticlePageLayout';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';

export const metadata = blogArticlePageMetadata('kratkodoby-pronajem-airbnb-2026', {
  title: 'Krátkodobý pronájem a Airbnb 2026: co sjednat ve smlouvě',
  description:
    'Krátkodobé ubytování přes Airbnb nebo Booking — podnájem, ubytovací služba nebo porušení účelu nájmu. Co ve smlouvě výslovně upravit a proč nestačí ústní dohoda.',
});

export default function KratkodobyPronajemAirbnb2026Page() {
  return (
    <ArticlePageLayout
      category="Bydlení"
      readTime="7 min"
      dateTime="2026-05-29"
      dateLabel="29. května 2026"
      breadcrumbLabel="Krátkodobý pronájem a Airbnb 2026"
      slug="kratkodoby-pronajem-airbnb-2026"
      title="Krátkodobý pronájem a Airbnb 2026: co sjednat ve smlouvě"
      intro="Krátkodobé přenechávání bytu hostům přes Airbnb, Booking nebo podobné platformy může být z pohledu vztahu nájemce a pronajímatele posuzováno jako přenechání bytu třetím osobám, podnájem nebo porušení účelu nájmu. Vztah mezi provozovatelem a hostem ale nemusí být klasický nájem — často se blíží ubytovací službě. Judikatura upozorňuje, že krátkodobé ubytování nemusí naplňovat účel bydlení, ale spíše ubytovací potřebu. Tento průvodce shrnuje, co je vhodné mít ve smlouvě sepsané, jaká rizika hrozí a proč nestačí ústní domluva."
      toc={[
        { href: '#co-je-kratkodoby', label: 'Airbnb není vždy jen podnájem' },
        { href: '#proc-smlouva', label: 'Proč nestačí ústní dohoda' },
        { href: '#co-upravit', label: 'Co ve smlouvě výslovně upravit' },
        { href: '#povinnosti-provozovatele', label: 'Provozní a registrační povinnosti' },
        { href: '#rizika', label: 'Rizika pro pronajímatele i nájemce' },
        { href: '#caste-chyby', label: 'Nejčastější chyby' },
      ]}
      primaryAction={{
        title: 'Připravujete nájemní smlouvu?',
        body: 'Formulář SmlouvaHned umožní výslovně povolit nebo zakázat krátkodobý podnájem (Airbnb) a doplnit pravidla užívání bytu.',
        buttonLabel: 'Vytvořit nájemní smlouvu',
        href: '/najem',
      }}
      trustBox={{
        generatorSuitable:
          'Standardní pronájem bytu, kde chcete jasně upravit podnájem, krátkodobé ubytování, kauci, pravidla pro hosty a odpovědnost za škody.',
        lawyerSuitable:
          'Spory o neoprávněný podnájem, pokuty od správce domu nebo obce, kombinace s podnájemní smlouvou třetí úrovně, komerční pronájmy nebo bytové jednotky v památkových zónách s omezením.',
      }}
      finalAction={{
        title: 'Provozujete krátkodobý podnájem?',
        body: 'Podnájemní smlouva s pravidly pro hosty, odpovědností za škody a podmínkami ukončení — PDF k podpisu.',
        buttonLabel: 'Vytvořit podnájemní smlouvu',
        href: '/podnajem',
      }}
      relatedLinks={[
        { href: '/najem', label: 'Nájemní smlouva — formulář' },
        { href: '/podnajem', label: 'Podnájemní smlouva — formulář' },
        { href: '/blog/expat/short-term-rental-airbnb-czechia-2026-guide-en', label: 'English guide (expats)' },
        { href: '/blog/expat/short-term-rental-airbnb-czechia-2026-guide-ua', label: 'Український гід' },
        { href: '/blog/najemni-smlouva-vzor-2026', label: 'Nájemní smlouva 2026 — průvodce' },
        { href: '/blog/podnajemni-smlouva-2026', label: 'Podnájemní smlouva — průvodce' },
        { href: '/blog/chyby-pri-pronajmu-bytu-2026', label: 'Chyby při pronájmu bytu' },
      ]}
    >
      <section id="co-je-kratkodoby">
        <h2>
          1. Airbnb není vždy jen podnájem
        </h2>
        <p>
          Krátkodobé přenechávání bytu přes platformy typu Airbnb může být z pohledu vztahu
          nájemce–pronajímatel posuzováno jako přenechání bytu třetím osobám nebo porušení
          účelu nájmu. Záleží na tom, kdo byt nabízí, komu, v jakém rozsahu a za jakým
          účelem. Vztah mezi provozovatelem a hostem ale nemusí být klasický nájem; často se
          blíží ubytovací službě.
        </p>
        <p>
          Pokud nájemce byt pronajímá dál, může jít o podnájem. Část bytu může
          nájemce podnajmout bez souhlasu, jen pokud v bytě sám trvale bydlí (§ 2274 občanského
          zákoníku); jinak potřebuje písemný souhlas pronajímatele (§ 2275). Pokud nájemce sám provozuje krátkodobé ubytování hostů, může být posuzován
          jinak: jako porušení smluveného účelu nájmu (bydlení vs. ubytovací provoz) nebo
          jako provoz, který podléhá dalším pravidlům pro ubytovací služby.
        </p>
        <p>
          Soudní praxe upozorňuje, že krátkodobé ubytování přes platformy nemusí naplňovat
          účel bydlení, ale spíše ubytovací potřebu. Nejvyšší soud se v minulosti zabýval i
          výpovědí nájemci, který byt využíval ke krátkodobému ubytování přes Airbnb nebo
          Booking — výsledek závisí na konkrétních okolnostech a znění smlouvy.
        </p>
        <p className="post-note">
          <strong>Pozn.:</strong> Tento článek nerozhoduje, zda
          konkrétní případ je podnájem, ubytovací služba nebo porušení nájmu. U sporných
          situací nebo opakovaného provozu více bytů je vhodná konzultace s advokátem.
        </p>
      </section>
      <section id="proc-smlouva">
        <h2>
          2. Proč nestačí ústní dohoda
        </h2>
        <p>
          U nájmu bytu zákon vyžaduje písemnou formu. V praxi je písemná smlouva zásadní
          hlavně kvůli důkazům o tom, co bylo sjednáno — nájemné, doba nájmu, zákaz nebo
          povolení podnájmu a pravidla užívání bytu. I u kratších nájmů je písemná smlouva
          praktickým standardem, protože bez ní je těžké prokázat, co strany sjednaly.
        </p>
        <ul>
          <li>
            Ústní zákaz podnájmu se v sporu obtížně dokazuje — stačí, že nájemce popře,
            že souhlasil s omezením.
          </li>
          <li>
            Platforma (Airbnb apod.) není smluvní strana nájmu — vztah mezi pronajímatelem
            a nájemcem řeší jen nájemní smlouva.
          </li>
          <li>
            Správce domu nebo SVJ často vychází z nájemní smlouvy a domovního řádu; bez
            jasné úpravy hrozí stížnosti sousedů a sankce vůči vlastníkovi.
          </li>
        </ul>
      </section>
      <section id="co-upravit">
        <h2>
          3. Co ve smlouvě výslovně upravit
        </h2>
        <p>
          Pro pronajímatele bývá nejbezpečnější varianta výslovný zákaz přenechávání bytu
          třetím osobám za úplatu, včetně krátkodobého ubytování přes online platformy,
          pokud to nechce povolit. Pokud podnájem nebo krátkodobé ubytování povolujete,
          smlouva by měla obsahovat alespoň:
        </p>
        <ul>
          <li>
            rozsah povoleného podnájmu (celý byt / jen pokoj, max. počet hostů),
          </li>
          <li>
            odpovědnost nájemce za škody, hluk a chování hostů,
          </li>
          <li>
            povinnost dodržet domovní řád a pravidla SVJ,
          </li>
          <li>
            možnost ukončení nájmu při opakovaném porušení (smluvní pokuta nebo výpovědní důvod),
          </li>
          <li>
            informaci, že nájemce odpovídá za plnění povinností provozovatele ubytování, pokud je v dané lokalitě vyžaduje.
          </li>
        </ul>
        <ArticleInlineCta
          title="Nájemní smlouva s úpravou Airbnb"
          body="Ve formuláři lze jedním přepínačem povolit nebo zakázat krátkodobý podnájem a doplnit pravidla užívání — kauci, zvířata, maximální počet osob."
          buttonLabel="Vytvořit nájemní smlouvu"
          href="/najem"
          articleSlug="kratkodoby-pronajem-airbnb-2026"
        />
      </section>
      <section id="povinnosti-provozovatele">
        <h2>
          4. Provozní a registrační povinnosti
        </h2>
        <p>
          Krátkodobé ubytování hostů může v konkrétní lokalitě podléhat dalším pravidlům —
          například ohlašovací povinnosti hostů u obce, místním poplatkům z pobytu nebo
          požadavkům na evidenční knihu ubytovaných. Rozsah povinností se liší podle typu
          objektu, délky pobytu a vyhlášek obce.
        </p>
        <p className="post-note">
          <strong>Pozn.:</strong> Tento článek nerozlišuje konkrétní
          režimy ubytovacích služeb ani hotelového typu provozu. U opakovaného krátkodobého
          pronájmu více bytů nebo celých domů bývá v praxi vhodná konzultace s účetním,
          místním úřadem a advokátem — jde často o podnikatelskou činnost, ne jen o běžný nájem.
        </p>
      </section>
      <section id="rizika">
        <h2>
          5. Rizika pro pronajímatele i nájemce
        </h2>
        <div className="rows">
          {[
            {
              t: 'Pro pronajímatele',
              d: 'Vyšší opotřebení bytu, stížnosti sousedů, poškození vybavení, problémy se pojištěním nemovitosti, pokud pojistka krátkodobé podnájmy nepokrývá.',
            },
            {
              t: 'Pro nájemce',
              d: 'Odpovědnost za škody hostů, možnost výpovědi při porušení smlouvy, spory o kauci, sankce od pronajímatele i správce domu.',
            },
            {
              t: 'Pro vlastníka v družstevním nebo SVJ bytě',
              d: 'Stanovy nebo nájem družstevního bytu mohou podnájem omezovat ještě přísněji než občanský zákoník — bez jejich kontroly hrozí porušení vnitřních pravidel.',
            },
          ].map((item) => (
            <div key={item.t}>
              <p><strong>{item.t}</strong></p>
              <p>{item.d}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="caste-chyby">
        <h2>
          6. Nejčastější chyby
        </h2>
        <ol>
          <li>
            <strong>Mlčení smlouvy o krátkodobém ubytování</strong>{' '}
            — vzniká prostor pro spor, zda šlo o dovolené užívání bytu, podnájem, přenechání
            třetím osobám nebo porušení účelu nájmu.
          </li>
          <li>
            <strong>Povolení „pro přátele"</strong> bez vymezení —
            v praxi se snadno rozšíří na komerční pronájem.
          </li>
          <li>
            <strong>Chybějící pravidla pro hosty</strong> — počet
            osob, noční klid, klíče, úklid po odjezdu.
          </li>
          <li>
            <strong>Podnájem bez souhlasu vlastníka</strong> — nájemce
            pronajímá dál byt, který sám nemá v nájmu s povolením podnájmu.
          </li>
        </ol>
      </section>
    </ArticlePageLayout>
  );
}
