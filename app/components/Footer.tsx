'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import NewsletterSignup from '@/app/components/NewsletterSignup';
import { SEO_LANDINGS, FOOTER_GROUPS } from '@/lib/internal-links';
import { getLocaleFromPathname, normalizeLocale, withLocale, type AppLocale } from '@/lib/locale';
import { privacyHref, termsHref } from '@/lib/legal/links';
import { SELLER } from '@/lib/legal/seller';
import { openCookieSettings } from '@/lib/analytics-attribution';

type FooterCopy = {
  softwareTool: string;
  tagline: string;
  operator: string;
  address: string;
  navHeading: string;
  navPricing: string;
  navGlossary: string;
  navFaq: string;
  navAbout: string;
  navContact: string;
  navMyDocuments: string;
  securePayment: string;
  paymentNote: string;
  disclaimerLabel: string;
  disclaimer: string;
  lawyerDirectory: string;
  terms: string;
  cookieSettings: string;
};

const FOOTER_COPY: Record<AppLocale, FooterCopy> = {
  cs: {
    softwareTool: 'Softwarový nástroj',
    tagline: 'Standardizované smluvní dokumenty z údajů, které zadáte ve formuláři.',
    operator: 'Provozovatel',
    address: 'Místo podnikání',
    navHeading: 'Navigace',
    navPricing: 'Ceník',
    navGlossary: 'Slovník pojmů',
    navFaq: 'Časté dotazy',
    navAbout: 'O projektu',
    navContact: 'Kontakt',
    navMyDocuments: 'Moje dokumenty',
    securePayment: 'Zabezpečená platba',
    paymentNote: 'Platební údaje zpracovává výhradně Stripe. My je nikdy nevidíme.',
    disclaimerLabel: 'Rozsah služby:',
    disclaimer:
      'SmlouvaHned vytváří standardizované dokumenty z vašich vstupů; nejde o individuální právní poradenství. U sporné nebo nestandardní věci je vhodné obrátit se na advokáta — seznam na',
    lawyerDirectory: 'cak.cz',
    terms: 'Obchodní podmínky',
    cookieSettings: 'Nastavení cookies',
  },
  en: {
    softwareTool: 'Software tool',
    tagline: 'Standardized contract documents built from the details you enter in the form.',
    operator: 'Operator',
    address: 'Place of business',
    navHeading: 'Navigation',
    navPricing: 'Pricing',
    navGlossary: 'Glossary',
    navFaq: 'FAQ',
    navAbout: 'About',
    navContact: 'Contact',
    navMyDocuments: 'My documents',
    securePayment: 'Secure payment',
    paymentNote: 'Payment details are processed solely by Stripe. We never see them.',
    disclaimerLabel: 'Service scope:',
    disclaimer:
      'SmlouvaHned creates standardized documents from your inputs; it does not provide individual legal advice. For a dispute or a non-standard matter, consider consulting a lawyer — directory at',
    lawyerDirectory: 'cak.cz',
    terms: 'Terms & Conditions',
    cookieSettings: 'Cookie settings',
  },
  ua: {
    softwareTool: 'Програмний інструмент',
    tagline: 'Стандартизовані договірні документи з даних, які ви вводите у формі.',
    operator: 'Оператор',
    address: 'Місце діяльності',
    navHeading: 'Навігація',
    navPricing: 'Ціни',
    navGlossary: 'Словник термінів',
    navFaq: 'Часті запитання',
    navAbout: 'Про проєкт',
    navContact: 'Контакти',
    navMyDocuments: 'Мої документи',
    securePayment: 'Безпечна оплата',
    paymentNote: 'Платіжні дані обробляє виключно Stripe. Ми їх ніколи не бачимо.',
    disclaimerLabel: 'Обсяг послуги:',
    disclaimer:
      'SmlouvaHned створює стандартизовані документи з ваших даних; це не індивідуальна юридична консультація. Для спору або нестандартної ситуації варто звернутися до адвоката — каталог на',
    lawyerDirectory: 'cak.cz',
    terms: 'Умови використання',
    cookieSettings: 'Налаштування cookie',
  },
};

function subscribeToLocation(callback: () => void) {
  window.addEventListener('popstate', callback);
  window.addEventListener('pageshow', callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener('pageshow', callback);
  };
}

function getQueryLocaleSnapshot(): 'en' | 'ua' | null {
  const raw = new URLSearchParams(window.location.search).get('lang');
  const normalized = raw ? normalizeLocale(raw) : 'cs';
  return normalized === 'en' || normalized === 'ua' ? normalized : null;
}

function FooterContent({
  locale,
  placement = 'global',
}: {
  locale: AppLocale;
  placement?: 'global' | 'localized-builder';
}) {
  const t = FOOTER_COPY[locale];
  const showCzechSeoColumns = locale === 'cs';

  return (
    <footer data-site-footer={placement} className="relative mt-20 border-t border-white/[0.08] bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(0,0,0,0.25))] text-slate-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] md:mt-24">
      <div className="mx-auto max-w-7xl px-6 pt-12 pb-8 md:px-10">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[linear-gradient(180deg,rgba(255,255,255,0.45),rgba(255,255,255,0)_52%),linear-gradient(145deg,#b38d44,#c9a852_50%,#e8d092)] text-xs font-black text-[#0a0c12] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">SH</div>
              <div>
                <div className="font-serif text-sm font-semibold text-white">SmlouvaHned</div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-slate-400">{t.softwareTool}</div>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              {t.tagline}
            </p>
            <div className="mt-3 space-y-0.5 text-[11px] text-slate-400">
              <p>{t.operator}: {SELLER.name}</p>
              <p>IČO: {SELLER.ico}</p>
              <p>{t.address}: {SELLER.address}</p>
              <p>
                <a href={`mailto:${SELLER.email}`} className="hover:text-[#c9a852] transition-colors">
                  {SELLER.email}
                </a>
              </p>
            </div>
            {locale === 'cs' ? <NewsletterSignup /> : null}
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-[13px]">
            <div>
              <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                {t.navHeading}
              </div>
              <div className="flex flex-col gap-2 text-slate-400">
                {showCzechSeoColumns ? (
                  <>
                    <Link href="/#situace" className="hover:text-white transition-colors">Co právě řešíte?</Link>
                    <Link href="/nastroje" className="hover:text-white transition-colors">Nástroje zdarma</Link>
                    <Link href="/zmeny-2027" className="hover:text-white transition-colors">Změny 2027</Link>
                    <Link href="/zakazka" className="hover:text-white transition-colors">Moje zakázka</Link>
                  </>
                ) : null}
                <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
                <Link href="/en" className="hover:text-white transition-colors">
                  English — for foreigners
                </Link>
                <Link href="/ua" className="hover:text-white transition-colors">
                  Українська — для іноземців
                </Link>
                <Link
                  href="/blog#expat-guides-heading"
                  className="hover:text-white transition-colors"
                >
                  Expat guides (EN / UA)
                </Link>
                <Link href="/slovnik" className="hover:text-white transition-colors">{t.navGlossary}</Link>
                {locale === 'cs' ? <Link href="/cenik" className="hover:text-white transition-colors">{t.navPricing}</Link> : null}
                <Link href="/faq" className="hover:text-white transition-colors">{t.navFaq}</Link>
                <Link href="/o-projektu" className="hover:text-white transition-colors">{t.navAbout}</Link>
                <Link href="/kontakt" className="hover:text-white transition-colors">{t.navContact}</Link>
                {locale === 'cs' ? <Link href="/moje" className="hover:text-white transition-colors">Můj účet</Link> : null}
                {locale === 'cs' ? <Link href="/moje-pripady" className="hover:text-white transition-colors">Moje případy</Link> : null}
                <Link href={withLocale('/zakaznicka-zona', locale)} className="hover:text-white transition-colors">{t.navMyDocuments}</Link>
              </div>
            </div>

            {showCzechSeoColumns
              ? FOOTER_GROUPS.map((group) => {
                  const items = SEO_LANDINGS.filter((l) => l.cluster === group.cluster);
                  const extra =
                    group.cluster === 'finance'
                      ? SEO_LANDINGS.filter(
                          (l) =>
                            l.cluster === 'b2b' ||
                            l.cluster === 'zastoupeni' ||
                            l.cluster === 'darovani',
                        )
                      : [];
                  return (
                    <div key={group.label}>
                      <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                        {group.label}
                      </div>
                      <div className="flex flex-col gap-2 text-slate-400">
                        {[...items, ...extra].map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            className="hover:text-white transition-colors"
                          >
                            {link.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })
              : null}
          </div>
        </div>

        <div className="mt-8 border-t border-[#c9a852]/10 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {t.securePayment}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 rounded-md border border-white/8 bg-white/4 px-2.5 py-1">
                  <svg className="h-3.5 w-auto" viewBox="0 0 70 25" aria-label="Stripe">
                    <text x="2" y="18" fontSize="14" fontWeight="800" fill="#635BFF" fontFamily="Arial">stripe</text>
                  </svg>
                </div>
                <div className="rounded-md border border-white/8 bg-white/4 px-2.5 py-1 text-[10px] font-black text-[#b3b9f4]">VISA</div>
                <div className="flex items-center justify-center rounded-md border border-white/8 bg-white/4 px-2 py-1">
                  <svg className="h-4 w-auto" viewBox="0 0 38 24" aria-label="Mastercard">
                    <circle cx="15" cy="12" r="10" fill="#EB001B" />
                    <circle cx="23" cy="12" r="10" fill="#F79E1B" />
                    <path d="M19 4.8a10 10 0 0 1 0 14.4A10 10 0 0 1 19 4.8z" fill="#FF5F00" />
                  </svg>
                </div>
                <div className="flex items-center gap-1 rounded-md border border-emerald-500/20 bg-emerald-500/5 px-2.5 py-1">
                  <svg className="h-3 w-3 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span className="text-[9px] font-bold uppercase tracking-wide text-emerald-400">SSL</span>
                </div>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              {t.paymentNote}
            </p>
          </div>
        </div>

        <div className="mt-5 border-t border-[#c9a852]/8 pt-5">
          <div className="mb-3 lg-card rounded-xl border border-white/[0.08] px-4 py-3 text-xs leading-relaxed text-slate-400">
            <span className="font-semibold text-slate-400">{t.disclaimerLabel}</span>{' '}
            {t.disclaimer}{' '}
            <a
              href="https://www.cak.cz"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-slate-400 underline underline-offset-2 transition"
            >
              {t.lawyerDirectory}
            </a>
            .
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-[11px] text-slate-400">
            <p>
              © 2024–{new Date().getFullYear()} Karel Zdeněk, IČO: 23660295 · SmlouvaHned.cz
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href={termsHref(locale)} className="hover:text-slate-400 transition-colors">{t.terms}</Link>
              <Link href={privacyHref(locale)} prefetch={false} className="hover:text-slate-400 transition-colors">GDPR</Link>
              <button
                type="button"
                onClick={openCookieSettings}
                className="rounded-sm text-left underline-offset-2 transition-colors hover:text-slate-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8bd73] motion-reduce:transition-none"
              >
                {t.cookieSettings}
              </button>
              <Link href="/sitemap.xml" className="hover:text-slate-400 transition-colors">Sitemap</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function LocalizedFooter({ locale }: { locale: Exclude<AppLocale, 'cs'> }) {
  return <FooterContent locale={locale} placement="localized-builder" />;
}

export default function Footer() {
  const pathname = usePathname();
  const queryLocale = useSyncExternalStore(
    subscribeToLocation,
    getQueryLocaleSnapshot,
    () => null,
  );
  const locale = getLocaleFromPathname(pathname, queryLocale ?? 'cs');
  return <FooterContent locale={locale} />;
}
