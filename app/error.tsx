'use client';

import { useEffect } from 'react';
import Link from 'next/link';

/**
 * Global error boundary — catches unhandled runtime errors in the app.
 * Must be a Client Component per Next.js App Router spec.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log to console for monitoring/Sentry integration
    console.error('[GlobalError]', error);
  }, [error]);

  return (
    <html lang="cs">
      <body className="bg-[#070b14] text-slate-200 antialiased">
        <main className="min-h-screen flex items-center justify-center px-6">
          {/* Ambient */}
          <div
            className="fixed inset-0 -z-10 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 50% 30% at 50% -5%, rgba(239,68,68,0.06) 0%, transparent 55%)',
            }}
          />

          <div className="w-full max-w-lg text-center">
            {/* Logo */}
            <Link href="/" className="inline-flex items-center gap-2.5 mb-12">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#e8d092] to-[#b38d44] text-xs font-black text-[#0a0c12] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_6px_18px_-8px_rgba(201,168,82,0.6)]">
                SH
              </div>
              <span className="text-sm font-semibold tracking-tight text-[#f4ecd6]">SmlouvaHned</span>
            </Link>

            {/* Icon */}
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-400/25 bg-rose-400/[0.08] text-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
              ⚠️
            </div>

            <h1 className="mb-3 font-serif text-3xl font-semibold tracking-tight text-[#f4ecd6] [text-wrap:balance] md:text-4xl">
              Něco se pokazilo
            </h1>
            <p className="mx-auto mb-8 max-w-md text-[15px] leading-7 text-slate-300 [text-wrap:pretty]">
              Nastala neočekávaná chyba. Vaše data ani platba nejsou ohroženy. Zkuste stránku
              obnovit, nebo nás kontaktujte na{' '}
              <a
                href="mailto:info@smlouvahned.cz"
                className="font-medium text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]"
              >
                info@smlouvahned.cz
              </a>
              .
            </p>

            {error.digest && (
              <div className="lg-card mx-auto mb-6 w-fit rounded-full border border-white/[0.1] px-4 py-1.5 font-mono text-xs tabular-nums text-slate-400">
                Kód chyby: {error.digest}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={reset}
                className="site-button-primary justify-center"
                style={{ boxShadow: '0 0 0 1px rgba(245,158,11,0.4), 0 4px 20px rgba(245,158,11,0.22)' }}
              >
                Zkusit znovu
              </button>
              <Link
                href="/"
                className="site-button-secondary justify-center"
              >
                Zpět na úvod
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
