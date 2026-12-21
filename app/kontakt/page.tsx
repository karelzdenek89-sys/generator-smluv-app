import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '@/app/components/ContactForm';
import { SITE_URL } from '@/lib/seo/site';

const canonicalUrl = `${SITE_URL}/kontakt`;

export const metadata: Metadata = {
  title: 'Kontakt',
  description:
    'Dotazy k objednávce, fakturaci nebo technickému výstupu dokumentu. SmlouvaHned neposkytuje individuální právní poradenství.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title: 'Kontakt',
    description:
      'Kontakt pro dotazy k objednávce, fakturaci, reklamaci nebo technickému zpřístupnění dokumentu.',
    url: canonicalUrl,
    siteName: 'SmlouvaHned',
    type: 'website',
    locale: 'cs_CZ',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'SmlouvaHned - kontakt' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kontakt | SmlouvaHned',
    description: 'Kontakt pro objednávky, fakturaci, reklamace a technickou podporu.',
    images: ['/og-image.png'],
  },
};

export default function KontaktPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-transparent px-6 py-16 text-slate-200 md:py-20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_15%,rgba(201,168,82,0.07),transparent_45%)]" />

      <div className="relative z-10 w-full max-w-2xl">
        <div className="mb-6">
          <Link
            href="/"
            className="lg-chip transition hover:border-[#e8d092]/40 hover:text-[#e8d092]"
          >
            ← SmlouvaHned
          </Link>
        </div>

        <h1 className="mb-3 font-serif text-4xl font-semibold tracking-tight text-[#f4ecd6] [text-wrap:balance] md:text-5xl">
          Kontakt
        </h1>
        <p className="mb-5 max-w-lg text-[15px] leading-7 text-slate-300 [text-wrap:pretty]">
          Máte dotaz k objednávce, fakturaci, reklamaci nebo technickému zpřístupnění dokumentu? Napište nám, odpovídáme
          zpravidla do 2 pracovních dnů.
        </p>

        <div className="mb-10 max-w-lg rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] px-5 py-4 text-xs leading-6 text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <span className="font-semibold text-amber-300">Upozornění:</span>{' '}
          SmlouvaHned neposkytuje individuální právní poradenství. Nemůžeme proto posuzovat vhodnost dokumentu pro vaši
          konkrétní situaci ani doporučovat právní postup. U složitých nebo sporných případů doporučujeme obrátit se na
          advokáta.
        </div>

        <ContactForm />

        <div className="my-8 flex items-center gap-4">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.1] to-transparent" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">nebo kontaktujte přímo</span>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/[0.1] to-transparent" />
        </div>

        <div className="mb-10 grid gap-4 sm:grid-cols-2">
          <a
            href="mailto:info@smlouvahned.cz"
            className="group lg-card lg-interactive rounded-3xl border border-white/[0.1] p-7"
          >
            <div className="mb-4 text-3xl">✉️</div>
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e3c57d]">E-mail</div>
            <div className="text-sm font-semibold text-[#f4ecd6] transition group-hover:text-[#e8d092]">info@smlouvahned.cz</div>
            <p className="mt-1 text-xs text-slate-400">Objednávky, reklamace, technická podpora</p>
          </a>

          <div className="rounded-3xl border border-white/[0.1] lg-card p-7">
            <div className="mb-4 text-3xl">⏱️</div>
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#e3c57d]">Rychlost odpovědi</div>
            <div className="text-sm font-semibold text-[#f4ecd6]">Obvykle do 2 pracovních dnů</div>
            <p className="mt-1 text-xs text-slate-400">Po–Pá</p>
          </div>
        </div>

        <div className="mb-8 rounded-3xl border border-white/[0.1] lg-card p-6 sm:p-7">
          <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">Nejčastější dotazy</h2>
          <div className="space-y-2">
            {[
              {
                q: 'Nenašel jsem odkaz ke stažení dokumentu.',
                a: 'Zkontrolujte e-mail včetně složky spam. Pokud odkaz nenajdete, pošlete nám identifikaci objednávky nebo potvrzení o platbě na info@smlouvahned.cz.',
              },
              {
                q: 'Potřebuji v dokumentu opravit chybu.',
                a: 'Pošlete nám popis problému a identifikaci objednávky. Pokud jde o technický problém nebo nesoulad se zadanými údaji, navrhneme další postup v rámci reklamace nebo technické podpory.',
              },
              {
                q: 'Nestihl jsem stáhnout dokument v době dostupnosti odkazu.',
                a: 'Kontaktujte nás e-mailem s identifikací objednávky. Prověříme, zda je možné odkaz znovu zpřístupnit.',
              },
              {
                q: 'Potřebuji smlouvu, která není v nabídce.',
                a: 'Můžete nám poslat podnět na e-mail. Nabídku průběžně rozšiřujeme, ale nemůžeme slíbit zařazení každého typu dokumentu.',
              },
            ].map(item => (
              <details key={item.q} className="group rounded-xl border border-white/[0.08] bg-white/[0.025] px-4 py-3.5 transition-colors open:border-white/[0.14] open:bg-white/[0.04]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-100">
                  <span>{item.q}</span>
                  <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-white/[0.12] text-slate-300 transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-7 text-slate-300">{item.a}</p>
              </details>
            ))}
          </div>
        </div>

        <div className="text-center">
          <Link
            href="/"
            className="site-button-primary justify-center"
          >
            ← Zpět na výběr smluv
          </Link>
        </div>
      </div>
    </main>
  );
}

