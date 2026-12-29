import { faqPageSchema, jsonLdScript } from '@/lib/schemas';
import { landingPageMetadata } from '@/lib/seo/landing-page-metadata';
import DocumentLandingPage from '@/app/components/landing/DocumentLandingPage';

export const metadata = landingPageMetadata({
  path: '/pujcka-smlouva',
  title: 'Smlouva o půjčce peněz – splátky a úroky',
  description:
    'Půjčujete peníze v rodině nebo mezi přáteli? Zjistěte, jak ve smlouvě o zápůjčce uvést částku, termín vrácení, splátky a případný úrok.',
  keywords: [
    'smlouva o zápůjčce',
    'půjčka smlouva vzor 2026',
    'smlouva o půjčce peněz',
    'zápůjčka smlouva online',
    'smlouva o půjčce vzor',
    'půjčka mezi přáteli smlouva',
  ],
});

const faq = [
  {
    q: 'Musí být smlouva o půjčce písemná?',
    a: 'Zákon písemnou formu nevyžaduje, ale pro sumu vyšší než několik tisíc korun je písemná smlouva zásadní. Bez ní je obtížné prokázat výši půjčky, termín splatnosti nebo sjednaný úrok — zejména v soudním sporu.',
  },
  {
    q: 'Jak vysoký může být úrok?',
    a: 'Zákon nestanoví maximální výši úroku u zápůjček mezi nepodnikajícími fyzickými osobami, ale úrok nesmí být v rozporu s dobrými mravy. U spotřebitelských úvěrů platí přísnější pravidla. Doporučujeme sjednat úrok odpovídající obvyklé tržní hladině.',
  },
  {
    q: 'Co se stane, když dlužník nesplácí?',
    a: 'Věřitel může dlužníka upomenout a následně pohledávku vymáhat soudně. Vymáhání usnadní sjednaná smluvní pokuta nebo notářský zápis se svolením k vykonatelnosti. Uzná-li dlužník dluh písemně, začne běžet nová desetiletá promlčecí lhůta (§ 639 OZ).',
  },
  {
    q: 'Jak dlouhá je promlčecí lhůta?',
    a: 'Obecná promlčecí lhůta u zápůjčky je 3 roky od splatnosti. Pokud dlužník svůj dluh písemně uzná, promlčecí lhůta se obnoví na 10 let od uznání. Proto je uznání dluhu důležitým nástrojem věřitele při vymáhání starších pohledávek.',
  },
];

export default function PujckaSmlouvaPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'SmlouvaHned', item: 'https://www.smlouvahned.cz' },
            { '@type': 'ListItem', position: 2, name: 'Smlouva o půjčce vzor 2026', item: 'https://www.smlouvahned.cz/pujcka-smlouva' },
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
        path="/pujcka-smlouva"
        cluster="finance"
        breadcrumbLabel="Smlouva o zápůjčce"
        title="Smlouva o zápůjčce"
        accent="vzor 2026"
        lead="Půjčujete nebo přijímáte peníze? Písemná smlouva o zápůjčce jasně zachytí výši, termín splatnosti, úroky a podmínky — a ochrání obě strany při sporech."
        price="Od 99 Kč · PDF ihned · § 2390 a násl. občanského zákoníku"
        cta={{ href: '/pujcka', label: 'Vytvořit smlouvu' }}
        uses={{
          title: 'Pro co zápůjčka slouží',
          items: [
            { title: 'Půjčka mezi přáteli', text: 'Jasné podmínky předcházejí sporům. Ochrana věřitele i dlužníka v případě neshod.' },
            { title: 'Podnikatelská zápůjčka', text: 'Mezi firmami nebo OSVČ — splátky, úroky, zajištění. Podklad pro daňové účely.' },
            { title: 'Splátková dohoda', text: 'Rozložení splácení na měsíční částky s přesným splátkovým kalendářem.' },
            { title: 'Úročená zápůjčka', text: 'Sjednaný úrok nad rámec jistiny — kompenzace za poskytnutí peněz.' },
          ],
        }}
        contents={{
          title: 'Co smlouva o zápůjčce obsahuje',
          list: [
            'Identifikace věřitele a dlužníka',
            'Výše zápůjčky a měna',
            'Datum předání peněz',
            'Termín splatnosti nebo splátkový kalendář',
            'Úrok (nebo výslovné ujednání o bezúročnosti)',
            'Smluvní pokuta za prodlení se splácením',
            'Zajištění pohledávky (zástavní právo, ručení) — v rozšířené variantě',
            'Prohlášení o faktickém předání peněz',
            'Podmínky předčasného splacení',
            'Závěrečná ustanovení a podpisy',
          ],
        }}
        faq={{ title: 'Časté otázky ke smlouvě o zápůjčce', items: faq }}
        final={{
          title: 'Sestavte smlouvu o zápůjčce',
          text: 'Formulář pro půjčku peněz — splátky, úroky, zajištění, PDF ihned.',
          price: 'Od 99 Kč · § 2390 OZ · PDF ihned',
        }}
        links={[
          { href: '/uznani-dluhu', label: 'Uznání dluhu' },
          { href: '/kupni-smlouva', label: 'Kupní smlouva' },
        ]}
      />
    </>
  );
}
