import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE } from '@/lib/seo/site';
import Link from 'next/link';
import PortalShell, { PortalSection, PortalStack } from '@/app/components/portal/PortalShell';
import { O_PROJEKTU_COMPARISON_ROWS } from '@/lib/marketing/differentiation';
import { jsonLdScript } from '@/lib/schemas';

export const metadata: Metadata = {
  title: 'O projektu — Jak nástroj vznikl a jak funguje',
  description:
    'SmlouvaHned.cz je softwarový nástroj pro tvorbu standardizovaných smluvních dokumentů. Jak šablony vznikají a proč nejde o advokátní kancelář.',
  openGraph: {
    title: 'O projektu',
    description:
      'Jak vznikly šablony, kdo provozuje nástroj a proč SmlouvaHned.cz neposkytuje právní poradenství.',
    url: 'https://www.smlouvahned.cz/o-projektu',
    images: [DEFAULT_OG_IMAGE],
  },
  alternates: { canonical: 'https://www.smlouvahned.cz/o-projektu' },
  twitter: {
    card: 'summary_large_image',
    title: 'O projektu SmlouvaHned',
    description: 'Jak vznikly šablony, kdo provozuje nástroj a proč SmlouvaHned neposkytuje právní poradenství.',
    images: ['/og-image.png'],
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'O projektu SmlouvaHned.cz',
  url: 'https://www.smlouvahned.cz/o-projektu',
  inLanguage: 'cs',
  description:
    'Informace o provozovateli, metodice tvorby šablon a povaze softwarového nástroje SmlouvaHned.cz.',
  datePublished: '2024-01-01T08:00:00+01:00',
  dateModified: '2026-12-30',
  mainEntity: {
    '@type': 'Organization',
    name: 'SmlouvaHned',
    legalName: 'Karel Zdeněk',
    url: 'https://www.smlouvahned.cz',
    identifier: { '@type': 'PropertyValue', propertyID: 'ICO', value: '23660295' },
  },
};

const OPERATOR = [
  { label: 'Provozovatel', value: 'Karel Zdeněk' },
  { label: 'IČO', value: '23660295' },
  { label: 'Web', value: 'smlouvahned.cz' },
  { label: 'Kontaktní e-mail', value: 'info@smlouvahned.cz' },
  { label: 'Povaha subjektu', value: 'Fyzická osoba — podnikatel (OSVČ)' },
  { label: 'Povaha nástroje', value: 'SaaS — document automation software' },
] as const;

const NOT_ITEMS = [
  {
    title: 'Není advokátní kanceláří',
    desc: 'SmlouvaHned.cz neposkytuje právní služby ve smyslu zákona č. 85/1996 Sb., o advokacii. Provozovatel není advokát ani jiný právní profesionál zapsaný v komoře.',
  },
  {
    title: 'Neposkytuje individuální právní poradenství',
    desc: 'Nástroj nevyhodnocuje vhodnost dokumentu pro konkrétní situaci uživatele. Neřekne vám, zda je konkrétní ujednání pro vás výhodné nebo nevýhodné.',
  },
  {
    title: 'Negarantuje výsledek sporu',
    desc: 'Žádná smlouva nevylučuje budoucí spor. Kvalitně sestavený dokument spor znesnadňuje a usnadňuje vymáhání — nezaručuje vítězství.',
  },
] as const;

const LAWYER_CASES = [
  'Vyšší finanční hodnota transakce (jednotky milionů Kč a více)',
  'Mezinárodní prvek (zahraniční strana, jiné rozhodné právo)',
  'Probíhající nebo hrozící spor mezi stranami',
  'Nestandardní podmínky, které formulář neumožňuje zachytit',
  'Potřeba notářského zápisu nebo úřední ověření',
] as const;

const proseClass = 'max-w-[65ch] space-y-4 text-base leading-relaxed text-sand';

export default function OProjektuPage() {
  return (
    <PortalShell
      crumbs={[{ label: 'SmlouvaHned', href: '/' }, { label: 'O projektu', href: '/o-projektu' }]}
      crumbSchema={false}
      title="Proč SmlouvaHned.cz vzniklo a jak funguje"
      lead="Tato stránka říká přesně, co SmlouvaHned.cz je a co není."
      width="narrow"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationSchema) }}
      />

      <PortalStack>
        <PortalSection id="co-to-je" title="Co SmlouvaHned.cz je">
          <div className={proseClass}>
            <p>
              SmlouvaHned.cz je <strong className="font-semibold text-cream">softwarový nástroj kategorie „document automation“</strong> — interaktivní generátor smluvních dokumentů. Funguje tak, že uživatel vyplní formulář s konkrétními podmínkami a systém na základě těchto vstupů sestaví strukturovaný PDF dokument.
            </p>
            <p>
              Šablony jsou postaveny na analýze textu příslušných zákonů — zejména zákona č. 89/2012 Sb. (občanský zákoník) a dalších relevantních předpisů. Jsou sestaveny tak, aby zachytily standardní náležitosti pro daný typ dokumentu. Nepovinná nebo volitelná ujednání jsou ve formuláři odlišena.
            </p>
          </div>
        </PortalSection>

        <PortalSection id="co-neni" title="Co SmlouvaHned.cz není">
          <ul className="rows">
            {NOT_ITEMS.map((item) => (
              <li key={item.title} className="py-5">
                <h3 className="text-[1.0625rem] leading-snug">{item.title}</h3>
                <p className="mt-1.5 max-w-[65ch] text-base leading-relaxed text-sand">{item.desc}</p>
              </li>
            ))}
          </ul>
        </PortalSection>

        <PortalSection id="srovnani" title="Kde je rozdíl oproti běžným alternativám">
          <div className={proseClass}>
            <p>
              Lidé často začínají u souboru z internetu nebo u generátoru, který jen vypíše text.
              SmlouvaHned stojí mezi tím a cestou k advokátovi — pokrývá typické případy, kde
              strany chtějí podmínky zachytit písemně sami.
            </p>
          </div>
          <ul className="rows mt-7">
            {O_PROJEKTU_COMPARISON_ROWS.map((row) => (
              <li key={row.source} className="py-5">
                <h3 className="text-[1.0625rem] leading-snug">{row.source}</h3>
                <p className="mt-1.5 max-w-[65ch] text-base leading-relaxed text-sand">{row.problem}</p>
                <p className="mt-1.5 max-w-[65ch] text-base leading-relaxed text-cream">SmlouvaHned: {row.ours}</p>
              </li>
            ))}
          </ul>
        </PortalSection>

        <PortalSection id="sablony" title="Jak šablony vznikají">
          <div className={proseClass}>
            <p>
              Každý typ dokumentu prošel při tvorbě strukturální analýzou: jaké náležitosti zákon pro daný typ smlouvy vyžaduje, jaká ujednání jsou obvyklá v praxi a kde jsou nejčastější mezery v ručně přepisovaných vzorech. Výsledkem je modulární šablona — algoritmus sestavuje konkrétní dokument na základě toho, co uživatel do formuláře zadá.
            </p>
            <p>
              Šablony průběžně upravujeme podle změn českých předpisů. U DPP například rozlišujeme minimální odměnu a hranici pojistného pro roky 2026 a 2027. Změny se do již stažených dokumentů nepromítnou.
            </p>
          </div>
        </PortalSection>

        <div>
          <details className="fold">
            <summary><span className="fold__title">Kdy doporučujeme advokáta</span></summary>
            <div className={`fold__body ${proseClass}`}>
              <p>
                Generátor je vhodný pro standardní situace, kde se strany shodly na podmínkách a potřebují je správně zachytit písemně. Pokud vaše situace zahrnuje tyto faktory, doporučujeme konzultaci s advokátem:
              </p>
              <ul className="list-disc space-y-1.5 pl-5 marker:text-gold">
                {LAWYER_CASES.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p>
                Seznam advokátů ve vašem regionu najdete na webu České advokátní komory:{' '}
                <a href="https://www.cak.cz" target="_blank" rel="noopener noreferrer" className="link-gold-elegant">cak.cz</a>.
              </p>
            </div>
          </details>
          <details className="fold">
            <summary><span className="fold__title">Zodpovědnost za obsah dokumentu</span></summary>
            <div className={`fold__body ${proseClass}`}>
              <p>
                Obsah každého vygenerovaného dokumentu je dán vstupy uživatele. Provozovatel odpovídá za funkčnost nástroje a správnost struktury šablony — nikoliv za obsahovou správnost konkrétního dokumentu, který závisí na tom, co uživatel do formuláře zadal.
              </p>
              <p>
                Doporučujeme každý dokument před podpisem zkontrolovat — zejména identifikační údaje stran, předmět smlouvy, ceny a termíny.
              </p>
            </div>
          </details>
        </div>

        <PortalSection id="provozovatel" title="Provozovatel">
          <dl className="rows text-base">
            {OPERATOR.map((item) => (
              <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 py-3.5">
                <dt className="text-sand-dim">{item.label}</dt>
                <dd className="tabular-nums text-cream">{item.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link href="/" className="site-button-primary">Vybrat typ smlouvy</Link>
            <Link href="/kontakt" className="link-gold-elegant inline-flex min-h-11 items-center">Kontakt</Link>
          </div>
        </PortalSection>

        <div className="border-t border-gold/15 pt-6">
          <p className="max-w-[75ch] text-sm leading-relaxed text-sand-dim">
            SmlouvaHned.cz je softwarový nástroj pro tvorbu standardizovaných dokumentů. Neposkytuje právní poradenství a není advokátní kanceláří ve smyslu zákona č. 85/1996 Sb.
          </p>
        </div>
      </PortalStack>
    </PortalShell>
  );
}
