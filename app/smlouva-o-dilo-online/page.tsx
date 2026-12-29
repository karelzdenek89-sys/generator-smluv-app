import { faqPageSchema, jsonLdScript } from '@/lib/schemas';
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
    a: 'Nemusíte, ale doporučujeme to. Chtěly-li strany uzavřít smlouvu bez určení ceny, platí cena obvyklá v době uzavření smlouvy (§ 2586 odst. 2 OZ), a o její výši se pak snadno vede spor.',
  },
  {
    q: 'Co jsou záruky a reklamace u smlouvy o dílo?',
    a: 'Zhotovitel odpovídá za vady, které má dílo při předání. Vady oznamte bez zbytečného odkladu, nejpozději do 2 let od předání (§ 2618 OZ), skryté vady stavby do 5 let od převzetí (§ 2629 OZ). Záruka za jakost je navíc a vzniká, jen když ji zhotovitel poskytne, například ve smlouvě.',
  },
  {
    q: 'Co když objednatel nezaplatí?',
    a: 'Při prodlení s platbou náleží zhotoviteli úrok z prodlení ze zákona (§ 1970 OZ). Ve smlouvě lze sjednat i smluvní pokutu za prodlení.',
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
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(faqPageSchema(faq.map(({ q, a }) => ({ question: q, answer: a })))),
        }}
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
            { title: 'Stavební firmy', text: 'Podmínky předání, vícepráce, záruka a lhůty pro oznámení skrytých vad stavby.' },
            { title: 'Objednatelé', text: 'Chráníte se před nedodáním, zpožděním nebo nekvalitním výstupem — sankce v smlouvě fungují.' },
          ],
        }}
        contents={{
          title: 'Co smlouva o dílo obsahuje',
          list: [
            'Přesný popis předmětu díla a specifikace výstupu',
            'Cena díla a údaj o DPH',
            'Termín zahájení a dokončení, případné milníky',
            'Platební podmínky — záloha, splátky, doplatek po předání',
            'Podmínky předání a akceptace díla',
            'Záruční doba a odpovědnost za vady',
            'Smluvní pokuty za prodlení s předáním nebo platbou',
            'Podmínky pro vícepráce a změny rozsahu',
            'Licence k výsledku po zaplacení ceny',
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
