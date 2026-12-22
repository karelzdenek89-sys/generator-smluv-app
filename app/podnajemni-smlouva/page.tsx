import DocumentLandingPage from '@/app/components/landing/DocumentLandingPage';
import { landingPageMetadata } from '@/lib/seo/landing-page-metadata';

export const metadata = landingPageMetadata({
  path: '/podnajemni-smlouva',
  expatContractKey: 'sublease',
  title: 'Podnájem 2026: souhlas pronajímatele, kauce a pravidla',
  description:
    'Průvodce podnájmem pro rok 2026: kdy je nutný souhlas pronajímatele, jak nastavit kauci a na jaká pravidla myslet před podpisem.',
  keywords: [
    'podnájemní smlouva',
    'podnájemní smlouva vzor 2026',
    'podnájem byt smlouva',
    'podnájemní smlouva formulář',
    'podnájemní smlouva online',
    'podnájem souhlasem',
  ],
  openGraphTitle: 'Podnájem 2026: souhlas pronajímatele a pravidla',
  openGraphDescription:
    'Co řešit u podnájmu: souhlas pronajímatele, kauci, pravidla a předání bytu.',
});

const faq = [
  {
    q: 'Je souhlas pronajímatele s podnájmem povinný?',
    a: 'Ano, pokud nájemce v bytě sám trvale nebydlí (§ 2275 OZ). Žádost i souhlas musí být písemné; nevyjádří-li se pronajímatel do jednoho měsíce, považuje se souhlas za daný, ledaže byl ujednán zákaz podnájmu. Podnájem v rozporu s těmito pravidly je hrubým porušením povinnosti (§ 2276 OZ) a může vést k výpovědi. Bydlí-li nájemce v bytě sám trvale, může část bytu podnajmout i bez souhlasu (§ 2274 OZ); zvýšení počtu osob v bytě ale pronajímateli oznámí.',
  },
  {
    q: 'Jak vysoká může být kauce u podnájmu?',
    a: 'Zákon pro podnájem žádný strop nestanoví — kauce je věcí dohody. U nájmu bytu je zákonný limit 3 měsíční nájemné. Pro podnájem platí smluvní volnost, ale příliš vysoká kauce může být považována za nepřiměřenou — doporučujeme 1–3 měsíce.',
  },
  {
    q: 'Může podnájemník byt dál podnajmout?',
    a: 'Nikoli bez souhlasu podnajímatele. Řetězový podnájem je nutno výslovně zakázat nebo podmínit souhlasem — smlouva by to měla ošetřit.',
  },
  {
    q: 'Co se stane s podnájmem, pokud skončí hlavní nájem?',
    a: 'Podnájemní smlouva nemůže trvat déle než nájemní smlouva, na jejímž základě vznikla. Pokud hlavní nájemce ztratí nájem, podnájem zaniká. Je dobré tuto skutečnost ve smlouvě výslovně uvést.',
  },
];

export default function PodnajemniSmlouvaPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'SmlouvaHned', item: 'https://www.smlouvahned.cz' },
            { '@type': 'ListItem', position: 2, name: 'Podnájemní smlouva vzor 2026', item: 'https://www.smlouvahned.cz/podnajemni-smlouva' },
          ],
        }).replace(/</g, '\\u003c') }}
      />
      <DocumentLandingPage
        path="/podnajemni-smlouva"
        cluster="bydleni"
        breadcrumbLabel="Podnájemní smlouva"
        title="Podnájemní smlouva"
        accent="vzor 2026"
        lead="Podnajímáte část nebo celý byt? Podnájem zpravidla vyžaduje písemný souhlas pronajímatele. Smlouva má jasně upravit kauci, pravidla bydlení a ukončení."
        price="Od 99 Kč · PDF ihned · § 2274 a násl. občanského zákoníku"
        cta={{ href: '/podnajem', label: 'Vytvořit podnájemní smlouvu' }}
        uses={{
          title: 'Pro co podnájemní smlouva slouží',
          items: [
            { title: 'Podnájem celého bytu', text: 'Nájemce odjíždí a podnajímá byt — vyžaduje souhlas pronajímatele a písemný doklad.' },
            { title: 'Podnájem pokoje', text: 'Spolubydlícímu — sdílené bydlení, pravidla společných prostor, jasné hranice.' },
            { title: 'Krátkodobý podnájem', text: 'Dočasné ubytování s jasnou dobou trvání — například pro sezónní práci.' },
            { title: 'Airbnb a pronájmy', text: 'Krátkodobé pronájmy — vyžadují souhlas pronajímatele i písemnou smlouvu.' },
          ],
        }}
        contents={{
          title: 'Co podnájemní smlouva obsahuje',
          list: [
            'Identifikace podnajímatele a podnájemce',
            'Adresa a popis bytu nebo části bytu',
            'Výše podnájemného a způsob platby',
            'Kauce — výše a podmínky vrácení',
            'Souhlas pronajímatele s podnájmem',
            'Pravidla bydlení a užívání společných prostor',
            'Zákaz dalšího podnájmu',
            'Doba trvání podnájmu a výpovědní podmínky',
            'Předávací protokol se stavem bytu',
            'Závěrečná ustanovení a podpisy',
          ],
        }}
        faq={{ title: 'Časté otázky k podnájemní smlouvě', items: faq }}
        final={{
          title: 'Sestavte podnájemní smlouvu',
          text: 'Formulář pro podnájem bytu nebo pokoje — se souhlasem pronajímatele, PDF ihned.',
          price: 'Od 99 Kč · § 2274 OZ · PDF ihned',
        }}
        links={[
          { href: '/najem', label: 'Nájemní smlouva' },
          { href: '/darovaci', label: 'Darovací smlouva' },
        ]}
      />
    </>
  );
}
