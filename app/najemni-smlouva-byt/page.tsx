import DocumentLandingPage from '@/app/components/landing/DocumentLandingPage';
import { landingPageMetadata } from '@/lib/seo/landing-page-metadata';

export const metadata = landingPageMetadata({
  path: '/najemni-smlouva-byt',
  title: 'Nájem bytu 2026: kauce, zvířata a předávací protokol',
  description:
    'Průvodce nájmem bytu pro rok 2026. Pravidla pro kauci, chov zvířat, předávací protokol a další ujednání, která je dobré před podpisem promyslet.',
  keywords: [
    'nájemní smlouva byt 2026',
    'nájemní smlouva byt formulář',
    'smlouva o nájmu bytu',
    'nájemní smlouva pronajímatel',
    'nájemní smlouva nájemce',
  ],
  openGraphTitle: 'Nájem bytu 2026: kauce a předání',
  openGraphDescription:
    'Co řešit před podpisem nájmu bytu: kauci, zvířata, předávací protokol a pravidla užívání.',
});

const faq = [
  {
    q: 'Jak vysoká může být kauce u nájmu bytu?',
    a: 'Podle § 2254 OZ nesmí jistota a případné právo na smluvní pokutu v souhrnu přesáhnout trojnásobek měsíčního nájemného. Po skončení nájmu má pronajímatel jistotu vrátit, případně započíst řádně specifikované dluhy nájemce. Lhůtu a způsob vyúčtování je vhodné sjednat přímo ve smlouvě.',
  },
  {
    q: 'Může pronajímatel zakázat nájemci chovat zvířata?',
    a: 'U nájmu bytu nejde o jednoduchý absolutní zákaz. Podle § 2258 OZ může nájemce chovat zvíře, pokud tím nepůsobí pronajímateli nebo ostatním obyvatelům domu obtíže nepřiměřené poměrům. Smlouva má hlavně nastavit odpovědnost za škody, zvýšené náklady a hygienická pravidla.',
  },
  {
    q: 'Jak dlouhá je výpovědní doba u nájmu bytu?',
    a: 'U nájmu na dobu neurčitou může nájemce zpravidla vypovědět nájem s tříměsíční výpovědní dobou. Pronajímatel musí mít zákonný důvod. U nájmu na dobu určitou platí odlišná pravidla a je potřeba vycházet z konkrétního sjednání.',
  },
  {
    q: 'Je nájemní smlouva na dobu neurčitou výhodná pro nájemce nebo pronajímatele?',
    a: 'Nájemce má u doby neurčité silnější ochranu — pronajímatel může vypovědět jen ze zákonných důvodů. Pronajímatel má naopak větší flexibilitu u smlouvy na dobu určitou s jasně sjednanou dobou. Volba závisí na záměru obou stran.',
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
};

export default function NajemniSmlouvaBytPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'SmlouvaHned', item: 'https://www.smlouvahned.cz' },
            { '@type': 'ListItem', position: 2, name: 'Nájemní smlouva na byt 2026', item: 'https://www.smlouvahned.cz/najemni-smlouva-byt' },
          ],
        }).replace(/</g, '\\u003c') }}
      />
      <DocumentLandingPage
        path="/najemni-smlouva-byt"
        cluster="bydleni"
        breadcrumbLabel="Nájemní smlouva na byt"
        title="Nájem bytu 2026"
        accent="kauce, zvířata a předání"
        lead="Pronajímáte nebo si pronajímáte byt nebo dům? Nájemní smlouva pomůže přehledně zachytit kauci, pravidla, předání bytu a podmínky ukončení."
        price="Od 99 Kč · PDF ke stažení · § 2235 a násl. občanského zákoníku"
        cta={{ href: '/najem', label: 'Vytvořit nájemní smlouvu' }}
        tracked
        uses={{
          title: 'Pro co nájemní smlouva slouží',
          items: [
            { title: 'Pronájem bytu', text: 'Jasné zachycení kauce, pravidel užívání a předání bytu.' },
            { title: 'Pronájem rodinného domu', text: 'Větší rozsah, zahrada, parkování — jasné vymezení užívání pozemku.' },
            { title: 'Přechodný nájem', text: 'Krátkodobý pronájem s jasnou dobou trvání — dohodou obou stran.' },
            { title: 'Nájem s opcí na koupi', text: 'Možnost případného odkoupení — opce v samostatné dohodě.' },
          ],
        }}
        contents={{
          title: 'Co nájemní smlouva obsahuje',
          list: [
            'Identifikace pronajímatele a nájemce',
            'Adresa a popis bytu nebo domu (dispozice, vybavení)',
            'Výše nájemného a způsob a termín platby',
            'Kauce — výše, podmínky vrácení a souhrnný limit s pokutami',
            'Pravidla pro zvířata, škody a zvýšené náklady',
            'Pravidla podnájmu a Airbnb',
            'Povinnosti ohledně oprav a údržby',
            'Podmínky výpovědi a zákonné výpovědní doby',
            'Stavy měřidel, klíče a vybavení při předání (samostatný předávací protokol jako doplněk nebo v balíčku)',
            'Závěrečná ustanovení a podpisy',
          ],
        }}
        faq={{ title: 'Časté otázky k nájemní smlouvě', items: faq }}
        final={{
          title: 'Sestavte nájemní smlouvu',
          text: 'Formulář pro pronájem bytu či domu — kauce, zvířata, pravidla, PDF ke stažení.',
          price: 'Od 99 Kč · § 2235 OZ · PDF ke stažení',
        }}
        links={[
          { href: '/podnajemni-smlouva', label: 'Podnájemní smlouva' },
          { href: '/blog/najemni-smlouva-vzor-2026', label: 'Průvodce nájemní smlouvou' },
        ]}
      />
    </>
  );
}
