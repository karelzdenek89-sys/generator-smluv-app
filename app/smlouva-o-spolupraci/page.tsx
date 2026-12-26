import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE } from '@/lib/seo/site';
import Link from 'next/link';
import DocumentLandingPage from '@/app/components/landing/DocumentLandingPage';
import { LandingList, LandingSection } from '@/app/components/landing/LandingBlocks';
import { faqPageSchema, jsonLdScript } from '@/lib/schemas';

const BASE_URL = 'https://www.smlouvahned.cz';

const PAGE_TITLE = 'Smlouva o spolupráci 2026: podíl, IP práva a ukončení';
const PAGE_DESCRIPTION =
  'Průvodce smlouvou o spolupráci pro rok 2026. Co promyslet u podílu na výnosech, IP práv, mlčenlivosti, odpovědnosti a ukončení vztahu.';

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  keywords: [
    'smlouva o spolupráci vzor 2026',
    'smlouva o spolupráci online',
    'smlouva o obchodní spolupráci',
    'dohoda o spolupráci',
    'smlouva o spolupráci PDF',
    'smlouva o spolupráci Word',
    'smlouva o spolupráci OSVČ',
  ],
  alternates: { canonical: `${BASE_URL}/smlouva-o-spolupraci` },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: `${BASE_URL}/smlouva-o-spolupraci`,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: ['/og-image.png'],
  },
};

const faq = [
  {
    q: 'Je smlouva o spolupráci to samé jako společnost nebo joint venture?',
    a: 'Nová právnická osoba nevzniká. Pokud ale strany sdruží činnost nebo majetek za společným účelem, může jít o společnost podle § 2716 OZ; za společné dluhy pak odpovídají společně a nerozdílně (§ 2736 OZ). Každá strana zůstává samostatným podnikatelským subjektem se svými povinnostmi vůči finančnímu úřadu a pojišťovnám.',
  },
  {
    q: 'Čím se liší od pracovní smlouvy nebo DPP?',
    a: 'Pracovní smlouva a DPP zakládají pracovněprávní vztah se zaměstnancem. Smlouva o spolupráci se uzavírá mezi samostatnými podnikateli nebo firmami, které si rozdělují role a výnosy bez vzniku závislého zaměstnání.',
  },
  {
    q: 'Kdy je lepší smlouva o dílo nebo smlouva o službách?',
    a: 'Smlouva o dílo se hodí, když jedna strana dodá konkrétní výsledek (web, rekonstrukce, design). Smlouva o službách pokrývá spíše opakované nebo průběžné činnosti. Smlouva o spolupráci dává smysl, když obě strany dlouhodobě sdílejí výnosy, zákazníky nebo projekt.',
  },
  {
    q: 'Jak rozdělit výnosy ze spolupráce?',
    a: 'Smlouva by měla přesně definovat, co tvoří základ pro výpočet (hrubé výnosy, čistý zisk, konkrétní faktury) a v jakém poměru se výnosy dělí. Doporučujeme zahrnout i postup při vyúčtování a termíny výplat.',
  },
  {
    q: 'Co je exit klauzule a proč ji mít ve smlouvě?',
    a: 'Exit klauzule definuje, jak spolupráce může skončit — výpověď s výpovědní dobou, okamžité ukončení při hrubém porušení nebo úpravu práv po skončení. Bez ní může ukončení způsobit spory o nevyplacené odměny nebo duševní vlastnictví.',
  },
  {
    q: 'Musím smlouvu o spolupráci registrovat?',
    a: 'Ne. Smlouva o spolupráci nevyžaduje registraci ani notářské ověření. Písemná forma je doporučena zejména při hodnotnějších spolupracích — chrání obě strany v případě sporu.',
  },
  {
    q: 'Nahrazuje vzor právní poradenství?',
    a: 'Ne. Generátor připraví standardizovaný dokument podle vámi zadaných údajů. U složitých B2B struktur, velkých investic nebo sporů je vhodné obrátit se na advokáta.',
  },
];

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'SmlouvaHned', item: BASE_URL },
    { '@type': 'ListItem', position: 2, name: 'Smlouva o spolupráci vzor 2026', item: `${BASE_URL}/smlouva-o-spolupraci` },
  ],
};

const comparisonRows = [
  {
    document: 'Smlouva o spolupráci',
    when: 'Dva samostatní podnikatelé nebo firmy sdílejí projekt, zákazníky nebo výnosy',
    href: '/smlouva-o-spolupraci',
  },
  {
    document: 'Pracovní smlouva',
    when: 'Přijímáte zaměstnance do pracovněprávního poměru',
    href: '/pracovni',
  },
  {
    document: 'Dohoda o provedení práce (DPP)',
    when: 'Krátkodobá práce do 300 hodin ročně se zaměstnancem',
    href: '/dpp',
  },
  {
    document: 'Smlouva o dílo',
    when: 'Objednáváte konkrétní výsledek — stavbu, software, design',
    href: '/smlouva-o-dilo-online',
  },
  {
    document: 'Smlouva o službách',
    when: 'Opakované nebo průběžné služby mezi podnikateli',
    href: '/smlouva-o-sluzbach',
  },
];

export default function SmlouvaOSpolupraci() {
  const faqSchema = faqPageSchema(faq.map((item) => ({ question: item.q, answer: item.a })));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(faqSchema) }}
      />
      <DocumentLandingPage
        path="/smlouva-o-spolupraci"
        cluster="b2b"
        breadcrumbLabel="Smlouva o spolupráci"
        title="Smlouva o spolupráci"
        accent="vzor 2026"
        lead="Spolupracujete s jinou OSVČ nebo firmou na společném projektu, sdílíte zákazníky nebo výnosy? Smlouva o spolupráci pomůže písemně vymezit role, odměnu, mlčenlivost, odpovědnost a podmínky ukončení — bez zakládání nové společnosti."
        price="Od 99 Kč · PDF ihned · Volitelně DOCX · § 1746 odst. 2 občanského zákoníku"
        note="Vyplníte formulář online a stáhnete dokument ve formátu PDF; editovatelný DOCX lze volitelně přidat v checkoutu. Nejde o individuální právní poradenství."
        cta={{ href: '/spoluprace', label: 'Vytvořit smlouvu o spolupráci' }}
        uses={{
          title: 'Kdy se smlouva o spolupráci hodí',
          items: [
            { title: 'Spolupráce dvou OSVČ', text: 'Sdílení zákazníků, dovedností a výnosů — bez zakládání společnosti.' },
            { title: 'Obchodní partnerství', text: 'Společný projekt nebo trh bez nové právní entity — jasné podmínky a exit.' },
            { title: 'Referral a affiliate', text: 'Odměna za přivedené zákazníky — provize z prodeje nebo služeb.' },
            { title: 'Projektová spolupráce', text: 'Sdílené náklady a výnosy na konkrétní zakázce nebo společném projektu.' },
          ],
        }}
        beforeContents={(
          <LandingSection title="Rozdíl oproti jiným smlouvám" lead="Smlouva o spolupráci není náhradou pracovní smlouvy, DPP, smlouvy o dílo ani smlouvy o službách. Každý typ dokumentu řeší jiný vztah — výběr závisí na tom, zda jde o zaměstnání, dodání výsledku, průběžné služby nebo partnerskou spolupráci dvou subjektů.">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="text-sm text-sand-dim">
                  <tr>
                    <th scope="col" className="py-3 pr-6 font-medium">Dokument</th>
                    <th scope="col" className="py-3 font-medium">Typická situace</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row) => (
                    <tr key={row.href} className="border-t border-[var(--line)] align-top last:border-b">
                      <th scope="row" className="w-2/5 py-3 pr-6 font-medium md:w-1/3">
                        <Link href={row.href} className="link-gold-elegant">{row.document}</Link>
                      </th>
                      <td className="py-3 leading-relaxed">{row.when}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </LandingSection>
        )}
        contents={{
          title: 'Co smlouva o spolupráci obsahuje',
          rows: [
            { title: 'Rozsah spolupráce', text: 'Předmět spolupráce, role každé strany, územní nebo oborové vymezení a způsob koordinace.' },
            { title: 'Odměna a výnosy', text: 'Podíl na výnosech, fixní odměna nebo vlastní model — včetně základu pro výpočet a termínů vyúčtování.' },
            { title: 'Mlčenlivost', text: 'Ochrana obchodních a technických informací, případně sankce za porušení mlčenlivosti.' },
            { title: 'Řízení a rozhodování', text: 'Rozhodování po dohodě, koordinátor spolupráce a pravidla, kdy smí jedna strana jednat za obě.' },
            { title: 'Duševní vlastnictví', text: 'Kdo smí užívat výsledky spolupráce a v jakém rozsahu — software, design nebo know-how.' },
            { title: 'Ukončení spolupráce', text: 'Výpovědní doba, důvody pro okamžité ukončení a co se stane s nevyřízenými závazky.' },
          ],
        }}
        afterContents={(
          <LandingSection title="Checklist před podpisem">
            <LandingList
              items={[
                'Identifikace obou spolupracujících stran (IČO, sídlo, kontakt)',
                'Přesný popis předmětu a cíle spolupráce',
                'Rozdělení rolí a odpovědností',
                'Model odměny a periodicita vyúčtování',
                'Náklady — kdo co hradí',
                'Ochrana duševního vlastnictví (IP)',
                'Mlčenlivost a zákaz přetahování zákazníků',
                'Exit klauzule — podmínky ukončení',
                'Závěrečná ustanovení a podpisy',
              ]}
            />
          </LandingSection>
        )}
        faq={{ title: 'Časté otázky ke smlouvě o spolupráci', items: faq }}
        final={{
          title: 'Sestavte smlouvu o spolupráci online',
          text: 'Formulář pokrývá role, výnosy, IP práva, mlčenlivost a ukončení spolupráce. PDF ke stažení ihned po zaplacení.',
          price: 'Od 99 Kč · § 1746 OZ · PDF ihned · Volitelně DOCX',
        }}
        links={[
          { href: '/spoluprace', label: 'Formulář smlouvy o spolupráci' },
          { href: '/smlouva-o-dilo-online', label: 'Smlouva o dílo' },
          { href: '/pracovni', label: 'Pracovní smlouva' },
          { href: '/dpp', label: 'DPP' },
          { href: '/smlouva-o-sluzbach', label: 'Smlouva o službách' },
          { href: '/nda-smlouva', label: 'NDA smlouva' },
        ]}
      />
    </>
  );
}
