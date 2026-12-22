import type { Metadata } from 'next';
import { LOCALE_BOOTSTRAP_SCRIPT } from '@/lib/locale-bootstrap';
import { SIDEBAR_BOOTSTRAP_SCRIPT } from '@/lib/sidebar-bootstrap';
import { buildSearchIndex } from '@/lib/search-index';
import { Forum, Inter, Marcellus } from 'next/font/google';
import './globals.css';
import CookiesBanner from '@/app/components/CookiesBanner';
import Footer from '@/app/components/Footer';
import EngraveFilter from '@/app/components/shell/EngraveFilter';
import RouteChrome from '@/app/components/RouteChrome';
import SiteAnalytics from '@/app/components/SiteAnalytics';
import GoogleAnalytics from '@/app/components/analytics/GoogleAnalytics';
import { GA_MEASUREMENT_ID } from '@/lib/google-analytics';
import { OG_IMAGE_PATH, SITE_URL } from '@/lib/seo/site';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-sans',
  display: 'swap',
});

// Nadpisy: lapidární písmo odvozené z nápisů tesaných do kamene, proto na něm
// rytina působí přirozeně (DESIGN.md › Typografie). Má jediný řez.
const marcellus = Marcellus({
  subsets: ['latin', 'latin-ext'],
  weight: '400',
  variable: '--font-serif',
  display: 'swap',
  // Automatická náhrada (Times) umí azbuku, takže by předběhla Forum.
  adjustFontFallback: false,
});

// Marcellus nemá azbuku; ukrajinské nadpisy doplňuje Forum ze stejné tradice.
const forum = Forum({
  subsets: ['cyrillic'],
  weight: '400',
  variable: '--font-serif-cyrillic',
  display: 'swap',
  preload: false,
});

const BASE_URL = SITE_URL;
const SEARCH_INDEX = buildSearchIndex();


export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: 'Generování smluv online 2026 — PDF za 5 minut | SmlouvaHned',
    template: '%s | SmlouvaHned',
  },
  description:
    'Generování smluv online. Nájemní a kupní smlouva, smlouva o dílo, DPP, NDA a další — vyplníte formulář a stáhnete PDF připravené k podpisu. Dle legislativy 2026.',
  authors: [{ name: 'SmlouvaHned', url: BASE_URL }],
  creator: 'SmlouvaHned',
  openGraph: {
    type: 'website',
    locale: 'cs_CZ',
    url: BASE_URL,
    siteName: 'SmlouvaHned',
    title: 'Generování smluv online 2026 — PDF dokument za 5 minut',
    description:
      'Generování smluv online. Nájemní a kupní smlouva, smlouva o dílo, NDA a další — vyplníte formulář a stáhnete PDF ihned. Dle legislativy 2026.',
    images: [
      {
        url: OG_IMAGE_PATH,
        width: 1200,
        height: 630,
        alt: 'SmlouvaHned — Generátor smluv',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SmlouvaHned | Smluvní dokumenty online',
    description: '14 typů dokumentů. Strukturovaný formulář, PDF ihned a volitelné add-ony podle potřeby.',
    images: [OG_IMAGE_PATH],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="cs" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="dns-prefetch" href="https://checkout.stripe.com" />
        <meta name="theme-color" content="#0b1a30" />
        <meta
          name="seznam-wmt"
          content="irwgPLPYV6BMauGdQg0JouWP5IPhHwKx"
        />
        <script dangerouslySetInnerHTML={{ __html: LOCALE_BOOTSTRAP_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: SIDEBAR_BOOTSTRAP_SCRIPT }} />
      </head>
      <body
        className={`${inter.variable} ${marcellus.variable} ${forum.variable} antialiased`}
        style={{ colorScheme: 'dark' }}
      >
        <EngraveFilter />
        <RouteChrome searchItems={SEARCH_INDEX} />
        <div id="hlavni-obsah" tabIndex={-1} className="outline-none">{children}</div>
        <Footer />
        <CookiesBanner />
        <SiteAnalytics />
        {GA_MEASUREMENT_ID ? <GoogleAnalytics measurementId={GA_MEASUREMENT_ID} /> : null}
      </body>
    </html>
  );
}
