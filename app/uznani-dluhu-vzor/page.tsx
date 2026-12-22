import DocumentLandingPage from '@/app/components/landing/DocumentLandingPage';
import { landingPageMetadata } from '@/lib/seo/landing-page-metadata';

export const metadata = landingPageMetadata({
  path: '/uznani-dluhu-vzor',
  title: 'Uznání dluhu 2026: promlčení, splátky a náležitosti',
  description:
    'Průvodce uznáním dluhu pro rok 2026. Jak ovlivní promlčecí dobu, co uvést o důvodu a výši dluhu a jak nastavit splátkový kalendář.',
  keywords: [
    'uznání dluhu vzor 2026',
    'uznání dluhu online',
    'uznání závazku',
    'uznání dluhu formulář',
    'promlčení dluhu',
    'uznání dluhu promlčení',
  ],
  openGraphTitle: 'Uznání dluhu 2026: promlčení a splátky',
  openGraphDescription:
    'Jak uznání dluhu ovlivní promlčení, splátky a důkazní situaci.',
});

const faq = [
  {
    q: 'Jak dlouhá je promlčecí lhůta po uznání dluhu?',
    a: 'Po platném uznání dluhu běží nová desetiletá promlčecí lhůta od okamžiku uznání. To je zásadní rozdíl oproti obecné tříleté lhůtě. Věřitel tak získá výrazně delší čas na vymáhání pohledávky.',
  },
  {
    q: 'Co musí uznání dluhu obsahovat?',
    a: 'Podle § 2053 OZ musí dlužník uznat dluh co do důvodu a výše. To znamená, že musí být jasné, z čeho dluh vznikl a kolik přesně dlužník dluží. Vágní uznání bez uvedení výše nemá zákonem předvídané účinky.',
  },
  {
    q: 'Jaký je rozdíl oproti smlouvě o zápůjčce?',
    a: 'Smlouva o zápůjčce se uzavírá při poskytnutí peněz. Uznání dluhu se podepisuje zpětně, když dluh již existuje — buď proto, že nebyl splněn, nebo proto, že blíží splatnosti a věřitel chce obnovit promlčecí lhůtu.',
  },
  {
    q: 'Lze uznání dluhu napadnout?',
    a: 'Dlužník může namítat, že ho podepsal pod nátlakem nebo v omylu, nebo že dluh fakticky neexistuje. Uznání dluhu sice přenáší důkazní břemeno — ale dlužník může závazkový vztah zpochybnit. Čím přesnější a konkrétnější uznání je, tím lépe obstojí.',
  },
];

export default function UznaniDluhuVzorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'SmlouvaHned', item: 'https://www.smlouvahned.cz' },
            { '@type': 'ListItem', position: 2, name: 'Uznání dluhu vzor 2026', item: 'https://www.smlouvahned.cz/uznani-dluhu-vzor' },
          ],
        }).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faq.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          }).replace(/</g, '\\u003c'),
        }}
      />
      <DocumentLandingPage
        path="/uznani-dluhu-vzor"
        cluster="finance"
        breadcrumbLabel="Uznání dluhu"
        title="Uznání dluhu"
        accent="vzor 2026"
        lead="Dlužník písemně uznává svůj závazek. Promlčecí lhůta se obnovuje na 10 let a věřitel získává silnější nástroj pro případ vymáhání."
        price="Od 99 Kč · PDF ihned · § 2053 občanského zákoníku"
        cta={{ href: '/uznani-dluhu', label: 'Vytvořit uznání dluhu' }}
        uses={{
          title: 'Pro co uznání dluhu slouží',
          items: [
            { title: 'Nová promlčecí lhůta', text: 'Pohledávka se blíží ke konci 3leté lhůty — uznáním začne běžet nová desetiletá lhůta.' },
            { title: 'Dohoda o splátkách', text: 'Dluh rozložen na měsíční platby — jasné podmínky a smluvní pokuta za prodlení.' },
            { title: 'Zajištění starší pohledávky', text: 'Zpevnění pozice věřitele — přenáší důkazní břemeno na dlužníka.' },
            { title: 'Notářský zápis', text: 'Uznání lze následně sepsat u notáře jako zápis se svolením k vykonatelnosti.' },
          ],
        }}
        contents={{
          title: 'Co uznání dluhu obsahuje',
          list: [
            'Identifikace věřitele a dlužníka',
            'Přesná výše dluhu a měna',
            'Původ dluhu (z čeho dluh vznikl)',
            'Uznání dluhu dlužníkem výslovným prohlášením',
            'Splátkový kalendář nebo termín jednorázového splacení',
            'Smluvní pokuta za prodlení se splácením',
            'Úrok z prodlení',
            'Prohlášení o dobrovolnosti uznání',
            'Ujednání o součinnosti k notářskému zápisu (v rozšířené variantě)',
            'Závěrečná ustanovení a podpisy',
          ],
        }}
        faq={{ title: 'Časté otázky k uznání dluhu', items: faq }}
        final={{
          title: 'Sestavte uznání dluhu',
          text: 'Formulář pro uznání dluhu — nová promlčecí lhůta, splátky, PDF ihned.',
          price: 'Od 99 Kč · § 2053 OZ · PDF ihned',
        }}
        links={[
          { href: '/blog/uznani-dluhu-2026', label: 'Průvodce uznáním dluhu' },
          { href: '/pujcka-smlouva', label: 'Smlouva o zápůjčce' },
          { href: '/kupni-smlouva', label: 'Kupní smlouva' },
        ]}
      />
    </>
  );
}
