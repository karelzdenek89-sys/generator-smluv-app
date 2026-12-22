import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ArticlePageLayout from '@/app/components/blog/ArticlePageLayout';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import Link from 'next/link';
import { faqPageSchema, jsonLdScript } from '@/lib/schemas';

const PAGE_TITLE = 'Smlouva o dílo: cena, záloha a platby 2026 | Praktický návod';
const PAGE_DESCRIPTION =
  'Jak správně nastavit cenu, zálohu, splatnost a vícepráce ve smlouvě o dílo. Praktický přehled pro rok 2026 a odkaz na vytvoření smlouvy online.';

const faq = [
  {
    q: 'Musí být cena ve smlouvě o dílo vždy pevná?',
    a: 'Ne. Strany si mohou zvolit pevnou cenu, cenu podle rozpočtu nebo jiný způsob určení dle občanského zákoníku. Pro běžné zakázky bývá přehlednější pevná cena nebo jasně definované milníky.',
  },
  {
    q: 'Jak vysoká může být záloha u smlouvy o dílo?',
    a: 'Zákon neukládá konkrétní limit. V praxi se často pohybuje mezi 20 a 50 % ceny díla. Důležité je ve smlouvě uvést výši, splatnost a co se stane při odstoupení nebo nezaplacení.',
  },
  {
    q: 'Co když objednatel nezaplatí po dokončení fáze díla?',
    a: 'Smlouva by měla obsahovat splatnost faktur a postup při prodlení — zákonný úrok z prodlení nebo smluvní pokutu, pokud ji strany sjednají. Bez písemného ujednání se řeší podle obecných pravidel o prodlení s peněžitým dluhem.',
  },
  {
    q: 'Jak ve smlouvě ošetřit vícepráce?',
    a: 'Doporučuje se písemně sjednat, že vícepráce musí být předem odsouhlaseny s cenou nebo způsobem ocenění. Ústní domluva bývá při sporu obtížně prokazatelná.',
  },
  {
    q: 'Nahrazuje online generátor právní poradenství?',
    a: 'Ne. Generátor připraví standardizovaný dokument podle vámi zadaných údajů. U složitých platebních režimů nebo vysokohodnotných zakázek je vhodné obrátit se na advokáta.',
  },
];

const faqSchema = faqPageSchema(faq.map((item) => ({ question: item.q, answer: item.a })));

export const metadata = blogArticlePageMetadata('smlouva-o-dilo-cena-a-platby', {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
});

export default function SmlouvaODiloCenaAPlatbyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faqSchema) }}
      />
      <ArticlePageLayout
        category="Podnikání a zakázky"
        readTime="8 min"
        dateTime="2026-04-15"
        dateLabel="15. dubna 2026"
        breadcrumbLabel="Smlouva o dílo: cena, záloha a platby 2026"
        slug="smlouva-o-dilo-cena-a-platby"
        title="Smlouva o dílo: cena, záloha a platby 2026"
        intro="Cena je ve smlouvě o dílo jedním z nejdůležitějších a zároveň nejčastěji nepřesně sjednaných bodů. Zákon nabízí několik způsobů, jak cenu určit — a způsob, který si strany zvolí, výrazně ovlivňuje to, co se stane při zdražení, změně rozsahu nebo překročení odhadovaných nákladů."
        toc={[
          { href: '#pevna-cena-vs-rozpocet', label: 'Pevná cena nebo položkový rozpočet' },
          { href: '#zalohy', label: 'Zálohy a jejich splatnost' },
          { href: '#platebni-milniky', label: 'Platební milníky a průběžné platby' },
          { href: '#viceprace', label: 'Vícepráce a změny zakázky' },
          { href: '#priklad-plateb', label: 'Praktický příklad platebního nastavení' },
          { href: '#co-zapsat', label: 'Co do smlouvy vždy zapsat' },
          { href: '#faq', label: 'Časté otázky' },
        ]}
        primaryAction={{
          title: 'Přeneste dohodnutou cenu a zálohu do smlouvy',
          body: 'Připravte si údaje obou stran, popis díla, cenu, zálohu a termín dokončení. Vyplnění a náhled jsou bez platby; stažení hotového dokumentu je placené. Standard od 99 Kč · Rozšířená varianta od 199 Kč. Konkrétní doporučení podle zadané situace uvidíte před objednávkou. Bez registrace a předplatného.',
          buttonLabel: 'Vyplnit smlouvu o dílo',
          href: '/smlouva-o-dilo#formular',
        }}
        trustBox={{
          generatorSuitable:
            'Standardní zakázka mezi dvěma stranami, kde jsou předmět díla, cena a termíny jasně dohodnuty a potřebujete je zachytit písemně v přehledném dokumentu.',
          lawyerSuitable:
            'Vysokohodnotová zakázka s komplexními platebními podmínkami, spor o vícepráce nebo situace, kde druhá strana zpochybňuje výši nebo splatnost odměny.',
        }}
        finalAction={{
          title: 'Chcete smlouvu o dílo připravit rovnou?',
          body: 'Vyplňte formulář online — předmět díla, cena, termíny a předávací podmínky. PDF ke stažení od 99 Kč.',
          buttonLabel: 'Vytvořit smlouvu o dílo',
          href: '/smlouva-o-dilo',
        }}
        relatedLinks={[
          { href: '/smlouva-o-dilo-online', label: 'Smlouva o dílo — průvodce' },
          { href: '/smlouva-o-dilo', label: 'Formulář smlouvy o dílo' },
          { href: '/blog/smlouva-o-dilo-2026', label: 'Smlouva o dílo: předmět díla a termíny' },
          { href: '/blog/viceprace-smlouva-o-dilo-2026', label: 'Vícepráce ve smlouvě o dílo' },
          { href: '/smlouva-o-sluzbach', label: 'Smlouva o poskytování služeb' },
        ]}
      >
        <section id="pevna-cena-vs-rozpocet">
          <h2>
            1. Pevná cena nebo položkový rozpočet
          </h2>
          <p>
            Občanský zákoník (§ 2620 a násl.) rozlišuje několik způsobů určení ceny díla. Nejjasnější
            je pevná cena — strany se dohodnou na konkrétní částce, která se nemění bez písemného
            souhlasu objednatele. Zhotovitel nese riziko toho, že cenu správně odhadl; pokud se
            ukáže, že dílo bude nákladnější, nemůže jednostranně cenu navýšit.
          </p>
          <p>
            Alternativou je cena určená odkazem na rozpočet. Pokud smlouva uvádí, že rozpočet
            je závazný, zhotovitel nemůže požadovat jeho překročení. Pokud je rozpočet nezávazný
            (orientační), zákon zhotoviteli přiznává právo na navýšení ceny, ale jen za splnění
            zákonných podmínek a povinnosti objednatele neprodleně informovat.
          </p>
          <p>
            Pro většinu standardních zakázek je pevná cena přehlednější — objednatel ví, co zaplatí,
            a zhotovitel ví, na co se připravit. Tam, kde rozsah díla není předem přesně znám,
            bývá lepší cenu navázat na skutečně odvedené práce nebo ji rozdělit na fáze.
          </p>
        </section>
        <section id="zalohy">
          <h2>
            2. Zálohy a jejich splatnost
          </h2>
          <p>
            Zálohu si strany sjednávají ve smlouvě. Není-li sjednána, vzniká nárok na odměnu zpravidla
            až po dokončení a předání díla. Provádí-li se však dílo po částech nebo se značnými náklady,
            může zhotovitel i bez ujednání požadovat během provádění přiměřenou část odměny (§ 2611 OZ).
          </p>
          <p>
            V praxi se zálohy pohybují v rozmezí 20–50 % z celkové ceny díla. Smlouva by měla
            jasně uvádět: výši zálohy, splatnost (nejlépe konkrétní datum nebo odkaz na podpis
            smlouvy) a co se se zálohou stane, pokud dílo nevznikne — zda propadá, nebo se vrací.
          </p>
          <p>
            Pokud záloha plní funkci jistoty nebo smluvní pokuty při odstoupení od smlouvy,
            mělo by to být ve smlouvě výslovně napsáno. Neurčitá ujednání o záloze bývají
            zdrojem sporů při předčasném ukončení zakázky.
          </p>
        </section>
        <ArticleInlineCta
          title="Sestavte smlouvu o dílo s přehledně sjednanými platebními podmínkami"
          body="Formulář pro smlouvu o dílo — pevná cena, zálohy, termíny a předávací podmínky. PDF ke stažení od 99 Kč."
          buttonLabel="Pokračovat ke smlouvě o dílo"
          href="/smlouva-o-dilo"
          articleSlug="smlouva-o-dilo-cena-a-platby"
          variant="subtle"
        />
        <section id="platebni-milniky">
          <h2>
            3. Platební milníky a průběžné platby
          </h2>
          <p>
            U rozsáhlejších zakázek se cena díla rozděluje do platebních milníků — každá platba
            je vázána na dokončení konkrétní části díla nebo splnění definované podmínky.
            Tento způsob chrání obě strany: objednatel platí jen za reálně odvedenou práci,
            zhotovitel průběžně dostává odměnu a nefinancuje celou zakázku ze svého.
          </p>
          <p>
            Platební milníky je vhodné ve smlouvě popsat konkrétně: co přesně musí být splněno,
            do kdy má objednatel potvrdit dokončení dané fáze a jaký je termín splatnosti fakturace.
            Vágní formulace jako „po dokončení druhé etapy" bez bližší definice mohou vést ke sporům
            o tom, kdy k dokončení skutečně došlo.
          </p>
          <p>
            Dobrá praxe je u každého milníku sjednat akceptaci — krátký písemný nebo e-mailový
            souhlas objednatele s tím, že daná část díla byla splněna. Tento záznam pak slouží
            jako doklad při fakturaci i v případě pozdějšího sporu.
          </p>
        </section>
        <section id="viceprace">
          <h2>
            4. Vícepráce a změny zakázky
          </h2>
          <p>
            Vícepráce jsou jednou z nejčastějších příčin sporů u smlouvy o dílo. Objednatel
            přidá požadavky v průběhu zakázky, zhotovitel je splní — a pak se strany nemohou
            dohodnout, zda a za kolik mají být zaplaceny. Podrobněji k tomuto tématu píšeme v{' '}
            <Link href="/blog/viceprace-smlouva-o-dilo-2026">
              článku o vícepracích ve smlouvě o dílo
            </Link>
            .
          </p>
          <p>
            Smlouva by měla jasně definovat, co se za vícepráce považuje a jak se s nimi nakládá.
            Doporučený postup: vícepráce musí být písemně odsouhlaseny před jejich provedením,
            s dohodnutou cenou nebo způsobem ocenění. Ústní souhlas je obtížně prokazatelný —
            zpravidla nestačí.
          </p>
          <p>
            Pokud smlouva postup pro vícepráce neřeší, může zhotovitel nárok na odměnu za
            neobjednané práce uplatnit — zákon tuto možnost za určitých okolností připouští.
            Spory o rozsah a cenu víceprací jsou ale časté a zpravidla se jim dá předejít
            jasným smluvním ujednáním.
          </p>
        </section>
        <section id="priklad-plateb">
          <h2>
            5. Praktický příklad platebního nastavení
          </h2>
          <p>
            Představte si zakázku na rekonstrukci bytu za pevnou cenu 240 000 Kč. Ve smlouvě o dílo
            můžete platební podmínky nastavit takto:
          </p>
            <ul>
              <li>záloha 30 % (72 000 Kč) splatná do 5 dnů od podpisu smlouvy</li>
              <li>40 % (96 000 Kč) po dokončení hrubých stavebních prací a písemném odsouhlasení objednatelem</li>
              <li>30 % (72 000 Kč) po předání díla a podpisu předávacího protokolu</li>
              <li>splatnost každé faktury 14 dnů od doručení</li>
              <li>vícepráce jen po předchozím písemném souhlasu s cenou</li>
            </ul>
          <p>
            Takové nastavení dává objednateli kontrolu nad průběhem plateb a zhotoviteli jistotu,
            že nebude financovat celou zakázku bez průběžné úhrady. U menších zakázek stačí často
            záloha a doplatek po předání — u větších projektů dává smysl více milníků.
          </p>
        </section>
        <section id="co-zapsat">
          <h2>
            6. Co do smlouvy vždy zapsat
          </h2>
          <p>
            Platební ujednání ve smlouvě o dílo by mělo být vždy konkrétní. Základní body,
            které se vyplatí mít písemně zachyceny: celková cena díla nebo způsob jejího
            určení, výše a splatnost zálohy (pokud je sjednána), platební milníky s vazbou
            na konkrétní výstupy, splatnost faktur a postup pro schvalování víceprací.
          </p>
          <p>
            Smlouva by také měla říct, co se stane při prodlení s platbou — zda vzniká
            nárok na smluvní pokutu nebo zákonný úrok z prodlení. U rozšířeného dokumentu
            jsou tyto klauzule součástí standardního rozsahu; základní dokument pokrývá
            povinné náležitosti bez rozšířených sankcí.
          </p>
        </section>
        <section id="faq">
          <h2>Časté otázky</h2>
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
      </ArticlePageLayout>
    </>
  );
}
