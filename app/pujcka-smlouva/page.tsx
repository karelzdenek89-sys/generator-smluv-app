import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE } from '@/lib/seo/site';
import DocumentLandingPage from '@/app/components/landing/DocumentLandingPage';

export const metadata: Metadata = {
  title: 'Smlouva o zápůjčce vzor 2026 | Průvodce půjčkou',
  description:
    'Co má obsahovat smlouva o zápůjčce podle § 2390 OZ, jak nastavit splatnost, úrok a vrácení peněz a na co si dát pozor před podpisem.',
  keywords: [
    'smlouva o zápůjčce',
    'půjčka smlouva vzor 2026',
    'smlouva o půjčce peněz',
    'zápůjčka smlouva online',
    'smlouva o půjčce vzor',
    'půjčka mezi přáteli smlouva',
  ],
  alternates: { canonical: 'https://www.smlouvahned.cz/pujcka-smlouva' },
  openGraph: {
    title: 'Smlouva o zápůjčce vzor 2026 | Průvodce půjčkou',
    description:
      'Co má obsahovat smlouva o zápůjčce podle § 2390 OZ, jak nastavit splatnost, úrok a vrácení peněz a na co si dát pozor před podpisem.',
    url: 'https://www.smlouvahned.cz/pujcka-smlouva',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Smlouva o zápůjčce vzor 2026 | Průvodce půjčkou',
    description: 'Co má obsahovat smlouva o zápůjčce, jak upravit splatnost, úrok a vrácení peněz.',
    images: ['/og-image.png'],
  },
};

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
        dangerouslySetInnerHTML={{ __html: "{\"@context\": \"https://schema.org\", \"@type\": \"FAQPage\", \"mainEntity\": [{\"@type\": \"Question\", \"name\": \"Co mus\u00ed smlouva o z\u00e1p\u016fj\u010dce obsahovat?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Smlouva o z\u00e1p\u016fj\u010dce (\u00a7 2390 OZ) mus\u00ed identifikovat v\u011b\u0159itele a dlu\u017en\u00edka, stanovit v\u00fd\u0161i z\u00e1p\u016fj\u010dky, datum poskytnut\u00ed, splatnost a p\u0159\u00edpadnou \u00farokovou sazbu. Bez p\u00edsemn\u00e9 smlouvy je v p\u0159\u00edpad\u011b sporu obt\u00ed\u017en\u00e9 prok\u00e1zat podm\u00ednky.\"}}, {\"@type\": \"Question\", \"name\": \"Lze sjednat \u00farok u p\u016fj\u010dky mezi fyzick\u00fdmi osobami?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Ano. Z\u00e1kon pevnou hranici nestanov\u00ed, ale \u00farok v\u00fdrazn\u011b p\u0159evy\u0161uj\u00edc\u00ed obvyklou bankovn\u00ed sazbu m\u016f\u017ee b\u00fdt neplatn\u00fd pro rozpor s dobr\u00fdmi mravy.\"}}, {\"@type\": \"Question\", \"name\": \"Co se stane, kdy\u017e dlu\u017en\u00edk nezaplat\u00ed?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"V\u011b\u0159itel m\u016f\u017ee po splatnosti pohled\u00e1vku vym\u00e1hat soudn\u011b. Bez p\u00edsemn\u00e9 smlouvy mus\u00ed existenci a v\u00fd\u0161i dluhu prok\u00e1zat jinak (SMS, e-mail, sv\u011bdci). Smlouva s uzn\u00e1n\u00edm z\u00e1vazku a smluvn\u00ed pokutou v\u00fdrazn\u011b zjednodu\u0161uje vym\u00e1h\u00e1n\u00ed.\"}}, {\"@type\": \"Question\", \"name\": \"Je p\u016fj\u010dka p\u0159\u00edbuzn\u00fdm bez\u00faro\u010dn\u00e1 osvobozena od dan\u011b?\", \"acceptedAnswer\": {\"@type\": \"Answer\", \"text\": \"Bez\u00faro\u010dn\u00e1 z\u00e1p\u016fj\u010dka p\u0159\u00edbuzn\u00e9mu nen\u00ed automaticky p\u0159\u00edjmem z darov\u00e1n\u00ed \u2014 jde o z\u00e1p\u016fj\u010dku, ne dar. Pokud ale v\u011b\u0159itel od za\u010d\u00e1tku v\u00ed, \u017ee ji nebude cht\u00edt zp\u011bt, m\u016f\u017ee finan\u010dn\u00ed \u00fa\u0159ad situaci posuzovat jako dar. Prosp\u011bch z neplacen\u00fdch \u00farok\u016f je u p\u0159\u00edbuzn\u00fdch uveden\u00fdch v \u00a7 4a p\u00edsm. m) z\u00e1kona o dan\u00edch z p\u0159\u00edjm\u016f osvobozen, u ostatn\u00edch do 100 000 K\u010d ro\u010dn\u011b od t\u00e9ho\u017e poplatn\u00edka.\"}}]}".replace(/</g, '\\u003c') }}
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
