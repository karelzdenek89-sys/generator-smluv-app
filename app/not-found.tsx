import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Stránka nenalezena',
  robots: { index: false, follow: false },
};

const FREQUENT_DOCUMENTS = [
  ['/najem', 'Nájemní smlouva'],
  ['/auto', 'Kupní smlouva na auto'],
  ['/smlouva-o-dilo', 'Smlouva o dílo'],
  ['/nda', 'NDA'],
  ['/pracovni', 'Pracovní smlouva'],
  ['/darovaci', 'Darovací smlouva'],
] as const;

export default function NotFound() {
  return (
    <main className="site-page py-20 sm:py-28">
      <div className="site-frame">
        <div className="max-w-xl">
          <h1 className="site-heading-xl">Stránka nenalezena</h1>
          <p className="site-body-lg mt-4">
            Adresa, kterou hledáte, neexistuje nebo byla přesunuta. Pokud jste přišli přes odkaz
            v e-mailu, zkuste stránku obnovit nebo nás kontaktujte na{' '}
            <a href="mailto:info@smlouvahned.cz" className="link-gold-elegant">
              info@smlouvahned.cz
            </a>
            .
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/" className="site-button-primary">
              Zpět na úvod
            </Link>
            <Link href="/#smlouvy" className="site-button-secondary">
              Vybrat smlouvu
            </Link>
          </div>

          <h2 className="mt-16 text-lg">Nejčastěji hledané</h2>
          <ul className="rows mt-4">
            {FREQUENT_DOCUMENTS.map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex min-h-12 items-center py-3 text-base text-sand transition-colors hover:text-gold-light"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
