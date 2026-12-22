import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE } from '@/lib/seo/site';
import DocumentLandingPage from '@/app/components/landing/DocumentLandingPage';

export const metadata: Metadata = {
  title: 'Smlouva o poskytování služeb vzor 2026 | Co má obsahovat',
  description:
    'Praktický průvodce smlouvou o poskytování služeb: rozsah služby, cena, odpovědnost, termíny, ukončení spolupráce a nejčastější chyby.',
  keywords: [
    'smlouva o poskytování služeb',
    'smlouva o službách vzor 2026',
    'freelancer smlouva',
    'smlouva o dílo freelancer',
    'smlouva IT služby',
    'smlouva o konzultačních službách',
  ],
  alternates: { canonical: 'https://www.smlouvahned.cz/smlouva-o-sluzbach' },
  openGraph: {
    title: 'Smlouva o poskytování služeb vzor 2026 | Co má obsahovat',
    description:
      'Praktický průvodce smlouvou o poskytování služeb: rozsah služby, cena, odpovědnost, termíny, ukončení spolupráce a nejčastější chyby.',
    url: 'https://www.smlouvahned.cz/smlouva-o-sluzbach',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Smlouva o poskytování služeb vzor 2026 | Co má obsahovat',
    description: 'Praktický průvodce smlouvou o poskytování služeb: rozsah, cena, odpovědnost, termíny a ukončení.',
    images: ['/og-image.png'],
  },
};

const faq = [
  {
    q: 'Jaký je rozdíl mezi smlouvou o dílo a smlouvou o službách?',
    a: 'Smlouva o dílo se uzavírá na zhotovení konkrétního výsledku (webová stránka, stavba, projekt). Smlouva o poskytování služeb pokrývá opakované nebo průběžné plnění (správa systémů, marketing, poradenství). Volba ovlivňuje odpovědnost, způsob fakturace a ukončení.',
  },
  {
    q: 'Kdo vlastní výstupy vytvořené freelancerem?',
    a: 'Bez výslovné dohody platí, že autorská práva zůstávají autorovi (freelancerovi). Majetková autorská práva převést nelze. Pokud chcete výstupy užívat naplno a výlučně, sjednejte výhradní licenci včetně práva výstupy upravovat a poskytnout podlicenci. To je jedna z nejčastěji opomíjených klauzulí.',
  },
  {
    q: 'Co by mělo SLA obsahovat?',
    a: 'Service Level Agreement (SLA) definuje dostupnost služby (99,5 % uptime), reakční dobu při výpadku, způsob reportování incidentů a sankce při nedodržení. U IT služeb je SLA součástí každé profesionální smlouvy.',
  },
  {
    q: 'Jak ošetřit ukončení smlouvy?',
    a: 'Smlouva by měla obsahovat výpovědní dobu (typicky 1–3 měsíce), podmínky pro okamžité ukončení (hrubé porušení), postup při předání projektů a dat, a co se stane s nedokončenými úkoly nebo zaplacenými zálohami.',
  },
];

export default function SmlouvaOSluzbach() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'SmlouvaHned', item: 'https://www.smlouvahned.cz' },
            { '@type': 'ListItem', position: 2, name: 'Smlouva o poskytování služeb', item: 'https://www.smlouvahned.cz/smlouva-o-sluzbach' },
          ],
        }).replace(/</g, '\\u003c') }}
      />
      <DocumentLandingPage
        path="/smlouva-o-sluzbach"
        cluster="prace"
        breadcrumbLabel="Smlouva o službách"
        title="Smlouva o poskytování služeb"
        accent="vzor 2026"
        lead="Freelancer, konzultant nebo agentura poskytuje opakované nebo projektové služby. Jasná smlouva zachytí cenu, SLA, IP práva a ochrání obě strany."
        price="Od 99 Kč · PDF ihned · § 1746 odst. 2 občanského zákoníku"
        cta={{ href: '/sluzby', label: 'Vytvořit smlouvu' }}
        uses={{
          title: 'Pro co smlouva o službách slouží',
          items: [
            { title: 'IT a webové služby', text: 'Vývoj, správa webu, SLA — jasné podmínky a odpovědnost poskytovatele.' },
            { title: 'Marketing a PR', text: 'Kampaně, obsah, reporty — opakované služby s měřitelnými výsledky.' },
            { title: 'Konzultace a poradenství', text: 'Hodinová nebo paušální sazba — flexibilní rozsah a podmínky.' },
            { title: 'Grafika a kreativní práce', text: 'Autorská práva, licencování výstupů — jasné rozdělení IP práv.' },
          ],
        }}
        contents={{
          title: 'Co smlouva o poskytování služeb obsahuje',
          list: [
            'Identifikace poskytovatele a objednatele',
            'Popis poskytovaných služeb a rozsah',
            'Cena — paušál, hodinová sazba nebo pevná částka',
            'SLA — dostupnost, reakční doba, podmínky plnění',
            'Fakturace a platební podmínky',
            'Ochrana autorských a duševních práv (IP)',
            'Mlčenlivost a ochrana obchodního tajemství',
            'Sankce za prodlení nebo nesplnění SLA',
            'Podmínky ukončení smlouvy a výpovědi',
            'Závěrečná ustanovení a rozhodné právo',
          ],
        }}
        faq={{ title: 'Časté otázky ke smlouvě o službách', items: faq }}
        final={{
          title: 'Sestavte smlouvu o službách',
          text: 'Formulář pro freelancery a agentury — SLA, IP práva, mlčenlivost, PDF ihned.',
          price: 'Od 99 Kč · § 1746 OZ · PDF ihned',
        }}
        links={[
          { href: '/nda-smlouva', label: 'NDA smlouva' },
          { href: '/smlouva-o-dilo-online', label: 'Smlouva o dílo' },
        ]}
      />
    </>
  );
}
