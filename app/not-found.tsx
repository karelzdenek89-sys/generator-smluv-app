import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Stránka nenalezena',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-transparent px-6 py-16 text-slate-200">
      {/* Ambient glow */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 55% 35% at 50% -8%, rgba(245,158,11,0.07) 0%, transparent 60%)',
        }}
      />

      <div className="w-full max-w-xl text-center">
        {/* Logo */}
        <Link href="/" className="inline-flex items-center gap-2.5 mb-12 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#e8d092] to-[#b38d44] text-xs font-black text-[#0a0c12] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_6px_18px_-8px_rgba(201,168,82,0.6)]">
            SH
          </div>
          <span className="text-sm font-semibold tracking-tight text-[#f4ecd6]">SmlouvaHned</span>
        </Link>

        {/* 404 */}
        <div
          className="mb-6 bg-clip-text font-serif text-[7rem] font-semibold leading-none tracking-[-0.04em] tabular-nums text-transparent"
          style={{
            backgroundImage:
              'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 100%)',
          }}
        >
          404
        </div>

        <h1 className="mb-3 font-serif text-3xl font-semibold tracking-tight text-[#f4ecd6] [text-wrap:balance] md:text-4xl">
          Stránka nenalezena
        </h1>
        <p className="mx-auto mb-10 max-w-md text-[15px] leading-7 text-slate-300 [text-wrap:pretty]">
          Adresa, kterou hledáte, neexistuje nebo byla přesunuta. Pokud jste přišli přes odkaz
          v e-mailu, zkuste stránku obnovit nebo nás kontaktujte.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="site-button-primary justify-center"
            style={{ boxShadow: '0 0 0 1px rgba(245,158,11,0.4), 0 4px 20px rgba(245,158,11,0.22)' }}
          >
            Zpět na úvod →
          </Link>
          <Link
            href="#vyber-smlouvy"
            className="site-button-secondary justify-center"
          >
            Vybrat smlouvu
          </Link>
        </div>

        {/* Quick links */}
        <div className="mt-12 rounded-3xl border border-white/[0.08] lg-card px-6 py-7">
          <div className="mb-5 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-400">
            Nejčastěji hledané
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              ['/najem', 'Nájemní smlouva'],
              ['/auto', 'Kupní smlouva na auto'],
              ['/smlouva-o-dilo', 'Smlouva o dílo'],
              ['/nda', 'NDA'],
              ['/pracovni', 'Pracovní smlouva'],
              ['/darovaci', 'Darovací smlouva'],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="lg-chip px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-[#e8d092]/40 hover:text-[#e8d092]"
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <p className="mt-8 text-xs text-slate-400">
          Máte problém se stažením?{' '}
          <a
            href="mailto:info@smlouvahned.cz"
            className="font-medium text-[#e3c57d] transition hover:text-[#e8d092]"
          >
            info@smlouvahned.cz
          </a>
        </p>
      </div>
    </main>
  );
}
