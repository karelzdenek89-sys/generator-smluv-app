import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ArticlePageLayout from '@/app/components/blog/ArticlePageLayout';

export const metadata = blogArticlePageMetadata('svarcsystem-osvc-2026', {
  title: 'Švarcsystém 2026: kdy hrozí a jaká jsou rizika',
  description:
    'Co je švarcsystém, jaké znaky závislé práce sleduje inspekce práce a v čem se liší skutečná OSVČ od zastřeného zaměstnance. Praktický průvodce pro OSVČ i odběratele.',
});

export default function SvarcsystemOsvc2026Page() {
  return (
    <ArticlePageLayout
      category="Práce a podnikání"
      readTime="10 min"
      dateTime="2026-05-29"
      dateLabel="29. května 2026"
      dateModified="2026-05-29"
      dateModifiedLabel="29. května 2026"
      breadcrumbLabel="Švarcsystém 2026"
      slug="svarcsystem-osvc-2026"
      title="Švarcsystém 2026: kdy hrozí a jaká jsou rizika"
      intro="Pojem švarcsystém se v posledních letech vrátil do středu pozornosti inspekce práce. Jde o zastírání pracovněprávního vztahu fakturací mezi OSVČ a odběratelem — formálně dva podnikatelé, fakticky zaměstnanec a zaměstnavatel. Tento průvodce shrnuje, jaké znaky kontroly sledují, jaká hrozí sankce a jak v praxi rozlišit zdravou B2B spolupráci od zastřeného zaměstnání."
      toc={[
        { href: '#co-je-svarcsystem', label: 'Co je švarcsystém a kde má kořeny' },
        { href: '#znaky-zavisle-prace', label: 'Znaky závislé práce' },
        { href: '#kdy-osvc-osvc', label: 'Kdy je vztah skutečně B2B' },
        { href: '#rizika', label: 'Rizika pro odběratele i OSVČ' },
        { href: '#jak-postavit-vztah', label: 'Jak postavit spolupráci, aby nebudila pochybnost' },
        { href: '#caste-omyly', label: 'Časté omyly' },
      ]}
      primaryAction={{
        title: 'Sjednáváte spolupráci s OSVČ?',
        body: 'Smlouva o spolupráci nebo smlouva o poskytování služeb od SmlouvaHned obsahuje strukturu, která pomáhá vztah jasně B2B vymezit.',
        buttonLabel: 'Vytvořit smlouvu o spolupráci',
        href: '/spoluprace',
      }}
      finalAction={{
        title: 'B2B smlouva s jasnými hranicemi',
        body: 'Formulář provede vás i protistranu povinnými náležitostmi. PDF získáte ihned.',
        buttonLabel: 'Vytvořit dokument',
        href: '/spoluprace',
      }}
      trustBox={{
        generatorSuitable:
          'Standardní B2B spolupráce — IT služby, marketing, design, konzultace, freelance projekty s konkrétním výstupem. Smlouvy o spolupráci a o poskytování služeb pomáhají vztah jasně vymezit.',
        lawyerSuitable:
          'Probíhající kontrola inspekce práce, hrozící sankce, retrospektivní překvalifikace dlouhodobé spolupráce, řešení dopadů na pojistné a daně. Náročnější otázky kolem řetězení dohod a švarcsystému patří k advokátovi.',
      }}
      relatedLinks={[
        { href: '/spoluprace', label: 'Smlouva o spolupráci — formulář' },
        { href: '/sluzby', label: 'Smlouva o poskytování služeb' },
        { href: '/dpp', label: 'DPP — formulář' },
        { href: '/pracovni', label: 'Pracovní smlouva — formulář' },
        { href: '/blog/expat/dependent-work-b2b-czechia-2026-guide-en', label: 'English guide (expats)' },
        { href: '/blog/expat/dependent-work-b2b-czechia-2026-guide-ua', label: 'Український гід' },
        { href: '/blog/smlouva-o-spolupraci-2026', label: 'Smlouva o spolupráci — průvodce' },
        { href: '/blog/flexinovela-zakoniku-prace-2026', label: 'Flexinovela zákoníku práce' },
        { href: '/blog/dpp-dpc-porovnani-2026', label: 'DPP nebo DPČ — porovnání' },
        { href: '/slovnik#svarcsystem', label: 'Slovník: Švarcsystém' },
      ]}
    >
      <section id="co-je-svarcsystem">
        <h2>
          1. Co je švarcsystém a kde má kořeny
        </h2>
        <p>
          Švarcsystém je hovorové označení pro situaci, kdy zaměstnavatel zaměstnává osoby
          formálně jako podnikatele (OSVČ), ale fakticky s nimi řídí běžný pracovní vztah —
          dává pokyny, určuje pracovní dobu, kontroluje výsledky. Pojem se odvozuje od jména
          podnikatele Miroslava Švarce z 90. let, jehož stavební společnost takový model
          vedla v širokém měřítku.
        </p>
        <p>
          Z hlediska práva jde o porušení zákazu výkonu závislé práce mimo pracovněprávní
          vztah. Zákon o zaměstnanosti i zákoník práce tento zákaz obsahují a sankce za jeho
          porušení patří k nejvyšším v pracovněprávní oblasti.
        </p>
      </section>
      <section id="znaky-zavisle-prace">
        <h2>
          2. Znaky závislé práce
        </h2>
        <p>
          Zákoník práce definuje závislou práci jako práci, která je vykonávána ve vztahu
          nadřízenosti zaměstnavatele a podřízenosti zaměstnance, jménem zaměstnavatele,
          podle jeho pokynů a zaměstnanec ji pro něj vykonává osobně. Inspekce práce při
          kontrole sleduje kombinaci znaků — nejde o to, že by jediný znak rozhodl, ale o
          celkový obraz vztahu.
        </p>
        <div className="rows">
          {[
            {
              t: 'Osobní výkon',
              d: 'Práci vykonává konkrétní fyzická osoba, nezastupitelně — odběratele zajímá, kdo přesně práci provede. U skutečné B2B spolupráce může zhotovitel poslat svého kolegu nebo subdodavatele.',
            },
            {
              t: 'Pokyny a kontrola',
              d: 'Odběratel detailně určuje, jak má být práce vykonána, řídí postup, kontroluje průběh, dává operativní pokyny v reálném čase. Skutečná B2B spolupráce má dohodnutý výstup, ne řízený postup.',
            },
            {
              t: 'Pracovní doba a místo',
              d: 'OSVČ má povinnost být v určitý čas na určitém místě, dochází na pracoviště v pracovní době, používá vybavení odběratele. To se nepodobá vztahu nezávislého dodavatele.',
            },
            {
              t: 'Odměna pravidelná, ne za výstup',
              d: 'Pravidelná měsíční fakturace ve stejné výši nezávisle na výsledku se blíží mzdě. B2B vztah typicky platí za konkrétní výstup, projekt, hodiny dle skutečné aktivity nebo dle smluveného milníku.',
            },
            {
              t: 'Jeden hlavní odběratel',
              d: 'OSVČ pracuje fakticky jen pro jednoho zadavatele a většina příjmu pochází z této spolupráce. Sám o sobě neznamená automaticky švarcsystém, ale patří mezi silné indiciální znaky — inspekce posuzuje vztah v souhrnu, ne podle jediného kritéria.',
            },
            {
              t: 'Zákaz konkurence, výhradní vztah',
              d: 'Smlouva zakazuje OSVČ pracovat pro jiné klienty. To se blíží exkluzivitě, kterou má zaměstnanecký poměr.',
            },
            {
              t: 'Dovolená, nemocenská, benefity',
              d: 'Odběratel platí dovolenou nebo nepřítomnost OSVČ, poskytuje stravenky, multisport. Tyto prvky jsou typické pro zaměstnání, ne pro B2B.',
            },
          ].map((i) => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="kdy-osvc-osvc">
        <h2>
          3. Kdy je vztah skutečně B2B
        </h2>
        <p>
          Skutečnou B2B spolupráci charakterizuje samostatnost dodavatele. V praxi typicky:
        </p>
        <ul>
          <li>
            Dodavatel rozhoduje, jak práci provede — odběratel dostává výsledek.
          </li>
          <li>
            Dodavatel má více klientů a aktivně shání další obchod.
          </li>
          <li>
            Dodavatel nese podnikatelské riziko — pokud výsledek není, nedostane zaplaceno.
          </li>
          <li>
            Dodavatel používá vlastní pracovní prostředky (notebook, software, nářadí).
          </li>
          <li>
            Dodavatel pracuje z vlastního pracoviště, není povinen být na konkrétním místě.
          </li>
          <li>
            Smlouva má jasně vymezený předmět — projekt, výstup, počet hodin, ne neurčité 'bude pomáhat s vývojem".
          </li>
          <li>
            Dodavatel může uzavřít subdodávku nebo poslat zástupce, pokud to dohoda umožňuje.
          </li>
        </ul>
      </section>
      <section id="rizika">
        <h2>
          4. Rizika pro odběratele i OSVČ
        </h2>
        <h3>Pro odběratele (zaměstnavatele)</h3>
        <ul>
          <li>
            Pokuta za umožnění nelegální práce u právnické osoby nebo podnikající fyzické
            osoby může dosáhnout až <strong>10 mil. Kč</strong>,
            s minimem <strong>50 000 Kč</strong>. K tomu hrozí
            doměrek pojistného, penále a úroky z prodlení.
          </li>
          <li>
            Doměrek pojistného (sociální, zdravotní) za zaměstnance i zaměstnavatelskou část.
          </li>
          <li>
            Penále a úroky z prodlení od ČSSZ a zdravotních pojišťoven.
          </li>
          <li>
            Retrospektivní překvalifikace — nárok 'bývalého OSVČ" na dovolenou, odstupné, případně nemocenskou.
          </li>
          <li>
            Reputační riziko (kontroly jsou veřejné, pokuty se objevují v registru).
          </li>
        </ul>
        <h3>Pro OSVČ</h3>
        <ul>
          <li>
            Pokuty od inspekce práce (nižší než u zaměstnavatele, ale citelné).
          </li>
          <li>
            Daňový dopad — překvalifikace na zaměstnance může vést k doměrkům.
          </li>
          <li>
            Ztráta výhod paušální daně, pokud byla čerpána.
          </li>
        </ul>
      </section>
      <section id="jak-postavit-vztah">
        <h2>
          5. Jak postavit spolupráci, aby nebudila pochybnost
        </h2>
        <p>
          Hlavní pravidlo: spolupráce musí mít v textu i v praxi známky podnikatelského
          vztahu. Smlouva sama o sobě neochrání před překvalifikací, pokud denní realita
          vypadá jako zaměstnání. Zároveň ale dobře sepsaná smlouva tvoří první obrannou
          linii a usnadňuje vysvětlování při kontrole.
        </p>
        <ol>
          <li>
            <strong>Jasně definovaný výstup</strong> — smlouva
            popisuje, co má vzniknout (modul softwaru, kampaň, audit), ne 'pomoc s
            běžnými úkoly".
          </li>
          <li>
            <strong>Cena za výstup, ne za čas</strong> — pokud
            se platí hodinově, ať smlouva jasně říká, že jde o expertní práci s konkrétním
            cílem, ne za přítomnost.
          </li>
          <li>
            <strong>Bez zákazu konkurence</strong> — pokud má
            ujednání o exkluzivitě, ať je časově a obsahově úzce vymezené (např. konkrétní
            projekt, ne globálně).
          </li>
          <li>
            <strong>Vlastní vybavení a místo</strong> — OSVČ
            pracuje primárně z vlastního prostředí. Pokud je nutné používat vybavení
            odběratele (např. testovací prostředí), ať to smlouva popisuje jako výjimku.
          </li>
          <li>
            <strong>Žádné benefity zaměstnaneckého typu</strong>{' '}
            — stravenky, multisport, dovolená, nemocenská. Pokud má spolupráce trvat dlouhodobě, ať jsou tyto věci řešeny ve výši odměny, ne jako benefit.
          </li>
          <li>
            <strong>Více klientů</strong> — kde to lze, OSVČ
            ať si udržuje portfolio klientů. Jeden klient tvořící většinu příjmů není sám
            o sobě nelegální, ale v kombinaci s pokyny, pevnou pracovní dobou a začleněním
            do týmu zvyšuje riziko překvalifikace.
          </li>
          <li>
            <strong>Možnost substituce</strong> — pokud to dává
            smysl, smlouva umožňuje OSVČ poslat za sebe kolegu nebo subdodávat část práce.
          </li>
        </ol>
      </section>
      <section id="caste-omyly">
        <h2>
          6. Časté omyly
        </h2>
        <div className="rows">
          {[
            {
              q: 'Máme s OSVČ smlouvu, takže švarc nehrozí.',
              a: 'Inspekce práce posuzuje faktický stav, ne text smlouvy. Smlouva může být psaná dokonale a vztah přesto být závislou prací — a naopak.',
            },
            {
              q: 'Když OSVČ fakturuje, je to B2B.',
              a: 'Fakturace je jen forma platby. Skutečnost rozhoduje, kdo komu dává pokyny, kdo nese riziko, kdo vlastní vybavení a kdo má více klientů.',
            },
            {
              q: 'Pracuje jen pro nás, ale to je v pořádku — má dohodu o exkluzivitě.',
              a: 'Exkluzivita ve spolupráci s jediným odběratelem je jeden z nejsilnějších indikátorů švarcsystému. Pro inspekci to znamená přesný opak ochrany.',
            },
            {
              q: 'OSVČ dochází do kanceláře a má svůj stůl, ale je to jen pohodlí.',
              a: 'Pravidelná docházka na pracoviště v pracovní době a vyhrazené místo má praktický význam, ale zároveň posiluje obraz závislé práce. V kombinaci s dalšími znaky to bývá problém.',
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
