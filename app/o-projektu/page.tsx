import type { Metadata } from 'next';
import { DEFAULT_OG_IMAGE } from '@/lib/seo/site';
import Link from 'next/link';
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
  dateModified: '2026-01-01T08:00:00+01:00',
  mainEntity: {
    '@type': 'Organization',
    name: 'SmlouvaHned',
    legalName: 'Karel Zdeněk',
    url: 'https://www.smlouvahned.cz',
    identifier: { '@type': 'PropertyValue', propertyID: 'ICO', value: '23660295' },
  },
};

export default function OProjektuPage() {
  return (
    <main className="relative min-h-screen bg-transparent px-6 py-16 text-slate-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationSchema) }}
      />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_8%,rgba(201,168,82,0.06),transparent_40%)]" />

      <div className="relative z-10 max-w-3xl mx-auto">

        {/* Breadcrumb */}
        <div className="mb-8">
          <Link href="/" className="lg-chip transition hover:border-[#e8d092]/40 hover:text-[#e8d092]">
            ← SmlouvaHned
          </Link>
        </div>

        {/* Heading */}
        <div className="mb-12">
          <div className="site-kicker mb-3">Transparentnost</div>
          <h1 className="mb-4 font-serif text-4xl font-semibold tracking-tight text-[#f4ecd6] [text-wrap:balance] md:text-5xl">
            Proč SmlouvaHned.cz<br />
            <span className="text-[#e8d092]">vzniklo a jak funguje</span>
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-300 [text-wrap:pretty]">
            Věříme, že poctivý digitální produkt se nemusí schovávat za vágní firemní jazyk. Tato stránka říká přesně, co SmlouvaHned.cz je — a co není.
          </p>
        </div>

        {/* Identifikace */}
        <section className="mb-10">
          <div className="lg-card rounded-3xl border border-white/[0.1] p-6 sm:p-7">
            <div className="mb-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e3c57d]">Provozovatel</div>
            <div className="grid gap-2 text-sm sm:grid-cols-2">
              {[
                { label: 'Provozovatel', value: 'Karel Zdeněk' },
                { label: 'IČO', value: '23660295' },
                { label: 'Web', value: 'smlouvahned.cz' },
                { label: 'Kontaktní e-mail', value: 'info@smlouvahned.cz' },
                { label: 'Povaha subjektu', value: 'Fyzická osoba — podnikatel (OSVČ)' },
                { label: 'Povaha nástroje', value: 'SaaS — document automation software' },
              ].map(item => (
                <div key={item.label} className="flex flex-col gap-0.5 rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-3">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">{item.label}</span>
                  <span className="font-semibold tabular-nums text-slate-100">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Srovnání s běžnými alternativami */}
        <section className="mb-10">
          <div className="mb-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e3c57d]">
            Proč ne stažený vzor
          </div>
          <h2 className="mb-4 font-serif text-2xl font-semibold tracking-tight text-[#f4ecd6]">
            Kde je rozdíl oproti běžným alternativám
          </h2>
          <p className="mb-6 max-w-2xl text-sm leading-7 text-slate-300">
            Lidé často začínají u souboru z internetu nebo u generátoru, který jen vypíše text.
            SmlouvaHned stojí mezi tím a cestou k advokátovi — pokrývá typické případy, kde
            strany chtějí podmínky zachytit písemně sami.
          </p>
          <div className="space-y-4">
            {O_PROJEKTU_COMPARISON_ROWS.map((row) => (
              <div
                key={row.source}
                className="rounded-2xl border border-white/[0.1] lg-card p-5 md:p-6"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  {row.source}
                </p>
                <p className="mt-2 text-sm leading-7 text-slate-300">{row.problem}</p>
                <p className="mt-3 border-t border-white/[0.07] pt-3 text-sm leading-7 text-slate-200">
                  <span className="font-semibold text-[#e3c57d]">SmlouvaHned: </span>
                  {row.ours}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Co to je */}
        <section className="mb-10 space-y-8 text-[15px] leading-7 text-slate-300">
          <div>
            <h2 className="mb-3 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">Co SmlouvaHned.cz je</h2>
            <p>
              SmlouvaHned.cz je <strong className="text-white">softwarový nástroj kategorie „document automation“</strong> — interaktivní generátor smluvních dokumentů. Funguje tak, že uživatel vyplní formulář s konkrétními podmínkami a systém na základě těchto vstupů sestaví strukturovaný PDF dokument.
            </p>
            <p className="mt-3">
              Šablony jsou postaveny na analýze textu příslušných zákonů — zejména zákona č. 89/2012 Sb. (občanský zákoník) a dalších relevantních předpisů. Jsou sestaveny tak, aby zachytily standardní náležitosti pro daný typ dokumentu. Nepovinná nebo volitelná ujednání jsou ve formuláři odlišena.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">Jak šablony vznikají</h2>
            <p>
              Každý typ dokumentu prošel při tvorbě strukturální analýzou: jaké náležitosti zákon pro daný typ smlouvy vyžaduje, jaká ujednání jsou obvyklá v praxi a kde jsou nejčastější mezery v ručně přepisovaných vzorech. Výsledkem je modulární šablona — algoritmus sestavuje konkrétní dokument na základě toho, co uživatel do formuláře zadá.
            </p>
            <p className="mt-3">
              Šablony jsou průběžně aktualizovány při legislativních změnách.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">Co SmlouvaHned.cz není</h2>
            <div className="space-y-3 rounded-2xl border border-white/[0.1] lg-card p-6">
              {[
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
              ].map(item => (
                <div key={item.title} className="flex items-start gap-3">
                  <span className="mt-0.5 flex-shrink-0 font-semibold text-slate-400">—</span>
                  <div>
                    <div className="mb-1 text-sm font-semibold text-slate-100">{item.title}</div>
                    <p className="text-xs leading-6 text-slate-400">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">Kdy doporučujeme advokáta</h2>
            <p>
              Generátor je vhodný pro standardní situace, kde se strany shodly na podmínkách a potřebují je správně zachytit písemně. Pokud vaše situace zahrnuje tyto faktory, doporučujeme konzultaci s advokátem:
            </p>
            <ul className="mt-3 space-y-2 pl-4">
              {[
                'Vyšší finanční hodnota transakce (jednotky milionů Kč a více)',
                'Mezinárodní prvek (zahraniční strana, jiné rozhodné právo)',
                'Probíhající nebo hrozící spor mezi stranami',
                'Nestandardní podmínky, které formulář neumožňuje zachytit',
                'Potřeba notářského zápisu nebo úřední ověření',
              ].map(item => (
                <li key={item} className="flex items-start gap-2 text-sm text-slate-300">
                  <span className="mt-0.5 flex-shrink-0 font-semibold text-[#e3c57d]">→</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-slate-300">
              Seznam advokátů ve vašem regionu najdete na webu České advokátní komory:{' '}
              <a
                href="https://www.cak.cz"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]"
              >
                cak.cz
              </a>.
            </p>
          </div>

          <div>
            <h2 className="mb-3 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">Zodpovědnost za obsah dokumentu</h2>
            <p>
              Obsah každého vygenerovaného dokumentu je dán vstupy uživatele. Provozovatel odpovídá za funkčnost nástroje a správnost struktury šablony — nikoliv za obsahovou správnost konkrétního dokumentu, který závisí na tom, co uživatel do formuláře zadal.
            </p>
            <p className="mt-3">
              Doporučujeme každý dokument před podpisem zkontrolovat — zejména identifikační údaje stran, předmět smlouvy, ceny a termíny.
            </p>
          </div>
        </section>

        {/* Aktuálnost */}
        <section className="mb-10">
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.05] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <div className="flex items-start gap-3">
              <span className="text-xl flex-shrink-0">🔄</span>
              <div>
                <div className="mb-2 text-sm font-semibold text-emerald-100">Sledujeme legislativní vývoj</div>
                <p className="text-xs leading-6 text-slate-300">
                  Při relevantní změně zákona aktualizujeme dotčené šablony. Tento nástroj byl připraven pro českou legislativu platnou v roce 2026 a je průběžně udržován.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/"
            className="site-button-primary flex-1 justify-center"
          >
            Vybrat typ smlouvy →
          </Link>
          <Link
            href="/kontakt"
            className="site-button-secondary flex-1 justify-center"
          >
            Kontakt
          </Link>
        </div>

        {/* Legal note */}
        <div className="mt-10 border-t border-white/[0.08] pt-8 text-xs leading-6 text-slate-400">
          <p>Provozovatel: Karel Zdeněk · IČO: 23660295 · smlouvahned.cz</p>
          <p className="mt-1">SmlouvaHned.cz je softwarový nástroj pro tvorbu standardizovaných dokumentů. Neposkytuje právní poradenství a není advokátní kanceláří ve smyslu zákona č. 85/1996 Sb.</p>
        </div>

      </div>
    </main>
  );
}
