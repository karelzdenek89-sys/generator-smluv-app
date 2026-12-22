import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE } from '@/lib/seo/site';
import DocumentLandingPage from '@/app/components/landing/DocumentLandingPage';
import ContextualProductOffer from '@/app/components/marketing/ContextualProductOffer';
import { getContextualOffer } from '@/lib/marketing/contextual-offers';

export const metadata: Metadata = {
  title: 'Smlouva o dílo 2026: cena, termíny a předání',
  description:
    'Průvodce smlouvou o dílo pro rok 2026. Jak upravit cenu, termíny, předání výsledku, odpovědnost za vady a změny zakázky.',
  keywords: [
    'smlouva o dílo', 'smlouva o dílo vzor', 'smlouva o dílo online', 'smlouva o dílo 2026',
    'smlouva o dílo PDF', 'smlouva o dílo ke stažení', 'smlouva o dílo freelancer',
  ],
  alternates: { canonical: 'https://www.smlouvahned.cz/smlouva-o-dilo-online' },
  openGraph: {
    title: 'Smlouva o dílo 2026: cena, termíny a předání',
    description: 'Co řešit ve smlouvě o dílo: cenu, termíny, předání, vady a změny zakázky.',
    url: 'https://www.smlouvahned.cz/smlouva-o-dilo-online',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Smlouva o dílo 2026: cena, termíny a předání',
    description: 'Co řešit ve smlouvě o dílo: cenu, termíny, předání, vady a změny zakázky.',
    images: ['/og-image.png'],
  },
};

const faq = [
  {
    q: 'Pro koho je smlouva o dílo vhodná?',
    a: 'Pro každý vztah, kde jedna strana objednává a druhá provádí konkrétní dílo — stavební práce, webové stránky, grafiku, rekonstrukci, řemeslné práce nebo software. Na rozdíl od pracovní smlouvy se sjednává výsledek, ne práce samotná.',
  },
  {
    q: 'Jaký je rozdíl mezi smlouvou o dílo a smlouvou o poskytování služeb?',
    a: 'Smlouva o dílo se uzavírá, když je předmětem konkrétní výsledek (hotový web, vymalovaný byt, zpracovaný projekt). Smlouva o poskytování služeb se hodí pro průběžnou spolupráci bez vázanosti na konkrétní výstup.',
  },
  {
    q: 'Musím v smlouvě uvést cenu?',
    a: 'Ano. Cenu lze sjednat pevnou částkou, hodinovou sazbou nebo odkazem na ceník. Pokud cena není určena, platí cena obvyklá — to je riziková situace pro obě strany.',
  },
  {
    q: 'Co jsou záruky a reklamace u smlouvy o dílo?',
    a: 'Zhotovitel odpovídá za vady díla po záruční dobu. U stavebních prací platí zákonná záruční doba 5 let. V smlouvě lze záruční dobu sjednat i delší.',
  },
  {
    q: 'Co když objednatel nezaplatí?',
    a: 'Smlouva může obsahovat klauzuli o smluvní pokutě za prodlení s platbou, zákonném úroku z prodlení a podmínkách zadržení díla do zaplacení.',
  },
];

export default function SmlouvaODiloOnlinePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'SmlouvaHned', item: 'https://www.smlouvahned.cz' },
            { '@type': 'ListItem', position: 2, name: 'Smlouva o dílo online 2026', item: 'https://www.smlouvahned.cz/smlouva-o-dilo-online' },
          ],
        }).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: "{\"@context\": \"https://schema.org\", \"@type\": \"FAQPage\", \"mainEntity\": [{\"@type\": \"Question\", \"name\": \"Co mus\u00ed smlouva o d\u00edlo obsahovat?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Smlouva o d\u00edlo (\u00a7 2586 OZ) mus\u00ed p\u0159esn\u011b vymezit d\u00edlo (co m\u00e1 b\u00fdt zhotoveno), cenu nebo zp\u016fsob jej\u00edho ur\u010den\u00ed a term\u00edn dokon\u010den\u00ed. \u010c\u00edm p\u0159esn\u011bj\u0161\u00ed popis d\u00edla, t\u00edm snaz\u0161\u00ed je \u0159e\u0161it spory o kvalitu nebo rozsah.\"}}, {\"@type\": \"Question\", \"name\": \"Kdy pou\u017e\u00edt smlouvu o d\u00edlo m\u00edsto smlouvy o slu\u017eb\u00e1ch?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Smlouvu o d\u00edlo pou\u017eijte tehdy, kdy\u017e v\u00fdsledkem je konkr\u00e9tn\u00ed d\u00edlo \u2014 v\u00fdrobek, stavba, software, design. Smlouvu o slu\u017eb\u00e1ch pou\u017eijte, pokud se sjedn\u00e1v\u00e1 pr\u016fb\u011b\u017en\u00e1 \u010dinnost (poradenstv\u00ed, spr\u00e1va, maintenance).\"}}, {\"@type\": \"Question\", \"name\": \"Jak zakotvit smluvn\u00ed pokutu?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Smluvn\u00ed pokuta za prodlen\u00ed se sjedn\u00e1v\u00e1 jako % z ceny d\u00edla za ka\u017ed\u00fd den prodlen\u00ed, nebo jako pevn\u00e1 \u010d\u00e1stka. Bez smluvn\u00ed pokuty m\u00e1te n\u00e1rok pouze na n\u00e1hradu \u0161kody, kterou mus\u00edte prok\u00e1zat.\"}}, {\"@type\": \"Question\", \"name\": \"Kdo vlastn\u00ed v\u00fdsledek d\u00edla?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"V\u00fdsledek d\u00edla p\u0159ech\u00e1z\u00ed na objednatele p\u0159ed\u00e1n\u00edm a zaplacen\u00edm ceny. Pokud d\u00edlo vzniklo autorskou tvorbou (software, grafika), je vhodn\u00e9 v\u00fdslovn\u011b sjednat licenci nebo p\u0159evod autorsk\u00fdch pr\u00e1v ve smlouv\u011b.\"}}]}".replace(/</g, '\\u003c') }}
      />
      <DocumentLandingPage
        path="/smlouva-o-dilo-online"
        cluster="prace"
        breadcrumbLabel="Smlouva o dílo"
        title="Smlouva o dílo online"
        accent="vzor 2026"
        lead="Řemeslníci, freelanceři, stavební firmy i objednatelé. Smlouva o dílo s jasnými termíny, cenou, sankcemi a zárukami — pro standardní zakázky od webů po rekonstrukce."
        price="Od 99 Kč · PDF ihned · § 2586 a násl. občanského zákoníku"
        cta={{ href: '/smlouva-o-dilo', label: 'Sestavit smlouvu o dílo' }}
        uses={{
          title: 'Pro koho je smlouva o dílo',
          items: [
            { title: 'Řemeslníci a živnostníci', text: 'Stavební práce, malování, rekonstrukce, montáže. Jasná cena, termín předání a záruky.' },
            { title: 'Freelanceři a agentury', text: 'Weby, grafika, software, marketing. IP práva, milníky, podmínky revizí a předání.' },
            { title: 'Stavební firmy', text: '5letá zákonná záruka na stavební práce. Podmínky předání, vícepráce, kolaudace.' },
            { title: 'Objednatelé', text: 'Chráníte se před nedodáním, zpožděním nebo nekvalitním výstupem — sankce v smlouvě fungují.' },
          ],
        }}
        contents={{
          title: 'Co smlouva o dílo obsahuje',
          list: [
            'Přesný popis předmětu díla a specifikace výstupu',
            'Cena díla — pevná, hodinová nebo dle ceníku',
            'Termín zahájení a dokončení, případné milníky',
            'Platební podmínky — záloha, splátky, doplatek po předání',
            'Podmínky předání a akceptace díla',
            'Záruční doba a odpovědnost za vady',
            'Smluvní pokuty za prodlení s předáním nebo platbou',
            'Podmínky pro vícepráce a změny rozsahu',
            'Vlastnictví IP práv po zaplacení',
            'Podmínky odstoupení od smlouvy',
          ],
        }}
        afterContents={<div className="pt-10"><ContextualProductOffer {...getContextualOffer('work_contract')} /></div>}
        faq={{ title: 'Časté otázky ke smlouvě o dílo', items: faq }}
        final={{
          title: 'Sestavte smlouvu o dílo',
          text: 'Formulář vás provede každou důležitou částí — vyplnění zabere méně než 5 minut.',
          price: 'Od 99 Kč · § 2586 OZ · PDF ihned',
        }}
        links={[
          { href: '/sluzby', label: 'Smlouva o poskytování služeb' },
          { href: '/nda', label: 'Smlouva o mlčenlivosti' },
          { href: '/pracovni', label: 'Pracovní smlouva' },
        ]}
      />
    </>
  );
}
