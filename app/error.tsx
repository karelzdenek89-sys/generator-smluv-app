'use client';

import { useEffect } from 'react';
import Link from 'next/link';

/**
 * Chybová hranice aplikace. Vykresluje se uvnitř kořenového layoutu,
 * takže nesmí vracet vlastní <html> ani <body>.
 */
export default function AppError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    // Log to console for monitoring/Sentry integration
    console.error('[GlobalError]', error);
  }, [error]);

  return (
    <main className="site-page py-20 sm:py-28">
      <div className="site-frame">
        <div className="max-w-xl">
          <h1 className="site-heading-xl">Něco se pokazilo</h1>
          <p className="site-body-lg mt-4">
            Nastala neočekávaná chyba. Vaše data ani platba nejsou ohroženy. Zkuste stránku
            obnovit, nebo nás kontaktujte na{' '}
            <a href="mailto:info@smlouvahned.cz" className="link-gold-elegant">
              info@smlouvahned.cz
            </a>
            .
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => retry()} className="site-button-primary">
              Zkusit znovu
            </button>
            <Link href="/" className="site-button-secondary">
              Zpět na úvod
            </Link>
          </div>

          {error.digest ? (
            <p className="mt-8 text-sm text-sand-dim">
              Kód chyby: <span className="tabular-nums text-sand">{error.digest}</span>
            </p>
          ) : null}
        </div>
      </div>
    </main>
  );
}
