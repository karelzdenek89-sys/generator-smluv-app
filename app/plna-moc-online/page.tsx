import DocumentLandingPage from '@/app/components/landing/DocumentLandingPage';
import { landingPageMetadata } from '@/lib/seo/landing-page-metadata';

export const metadata = landingPageMetadata({
  path: '/plna-moc-online',
  expatContractKey: 'power_of_attorney',
  title: 'Plná moc 2026: kdy stačí jednoduchá a kdy ověřená',
  description:
    'Průvodce plnou mocí pro rok 2026. Kdy je vhodná obecná nebo jednorázová plná moc a kdy může úřad, banka či katastr vyžadovat ověřený podpis.',
  keywords: [
    'plná moc online',
    'plná moc vzor 2026',
    'plná moc formulář',
    'plná moc ke stažení',
    'plná moc ověřená',
    'plná moc úřad',
  ],
  openGraphTitle: 'Plná moc 2026: jednoduchá nebo ověřená',
  openGraphDescription:
    'Kdy použít obecnou nebo jednorázovou plnou moc a kdy ověřit podpis.',
});

const faq = [
  {
    q: 'Musí být plná moc úředně ověřena?',
    a: 'Záleží na účelu. Pro většinu soukromých záležitostí stačí prostá písemná forma. Pro zastoupení při prodeji nemovitosti, na katastru nebo u notáře bývá vyžadováno úřední ověření podpisu zmocnitele (Czech POINT, notář). Požadavky konkrétního úřadu doporučujeme ověřit předem.',
  },
  {
    q: 'Jak dlouho platí plná moc?',
    a: 'Pokud není v plné moci uvedena doba platnosti, platí do odvolání nebo do splnění úkonu. Lze ji kdykoli odvolat písemným prohlášením zmocnitele. Pro jednorázové úkoly je vhodné uvést konkrétní datum nebo podmínku zániku.',
  },
  {
    q: 'Může zmocněnec jednat i sám za sebe?',
    a: 'Zastoupit nemůže ten, jehož zájmy jsou v rozporu se zájmy zmocnitele, ledaže o tom zmocnitel věděl nebo musel vědět. Věděla-li o rozporu i třetí osoba, se kterou zmocněnec jednal, nebo musela-li o něm vědět, může se toho zmocnitel dovolat (§ 437 OZ). Rozpor zájmů se předpokládá, jedná-li zmocněnec i za tuto třetí osobu nebo ve vlastní záležitosti.',
  },
  {
    q: 'Je rozdíl mezi plnou mocí a substitucí?',
    a: 'Plná moc je přímé zmocnění od zmocnitele zmocněnci. Substituce je situace, kdy zmocněnec přenese svá oprávnění na třetí osobu — to je přípustné jen pokud to plná moc výslovně dovoluje nebo vyžaduje-li to nutná potřeba (§ 438 OZ).',
  },
];

export default function PlnaMocOnlinePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'SmlouvaHned', item: 'https://www.smlouvahned.cz' },
            { '@type': 'ListItem', position: 2, name: 'Plná moc online 2026', item: 'https://www.smlouvahned.cz/plna-moc-online' },
          ],
        }).replace(/</g, '\\u003c') }}
      />
      <DocumentLandingPage
        path="/plna-moc-online"
        cluster="zastoupeni"
        breadcrumbLabel="Plná moc"
        title="Plná moc online"
        accent="vzor 2026"
        lead="Potřebujete pověřit jinou osobu jednáním za vás? Plná moc vymezí rozsah oprávnění — co zmocněnec může udělat a co nikoli."
        price="Od 99 Kč · PDF ihned · § 441 a násl. občanského zákoníku"
        cta={{ href: '/plna-moc', label: 'Vytvořit plnou moc' }}
        uses={{
          title: 'Pro co plná moc slouží',
          items: [
            { title: 'Zastoupení na úřadě', text: 'Stavební úřad, katastr, živnostenský úřad — zmocněnec jedná za zmocnitele.' },
            { title: 'Zastoupení v bance', text: 'Výběr, převody, správa účtu — omezená či neomezená moc na bankovní účet.' },
            { title: 'Obchodní jednání', text: 'Podepisování smluv za firmu — přesně vymezený rozsah oprávnění.' },
            { title: 'Jednorázová záležitost', text: 'Vyzvednutí zásilky, podpis konkrétní smlouvy — časově či věcně omezená moc.' },
          ],
        }}
        contents={{
          title: 'Co plná moc obsahuje',
          list: [
            'Identifikace zmocnitele a zmocněnce',
            'Přesné vymezení rozsahu zmocnění',
            'Jednorázová nebo opakovaná plná moc',
            'Datum vystavení a případná doba platnosti',
            'Možnost dalšího zmocnění (substituce)',
            'Podmínky odvolání plné moci',
            'Ověření podpisu zmocnitele (pro úřední záležitosti)',
            'Odkaz na konkrétní úkon nebo předmět',
            'Potvrzení o přijetí zmocnění',
            'Závěrečná ustanovení a podpisy',
          ],
        }}
        faq={{ title: 'Časté otázky k plné moci', items: faq }}
        final={{
          title: 'Sestavte plnou moc',
          text: 'Formulář pro zmocnění — obecná, jednorázová nebo ověřená verze, PDF ihned.',
          price: 'Od 99 Kč · § 441 OZ · PDF ihned',
        }}
        links={[
          { href: '/najem', label: 'Nájemní smlouva' },
          { href: '/kupni-smlouva', label: 'Kupní smlouva' },
        ]}
      />
    </>
  );
}
