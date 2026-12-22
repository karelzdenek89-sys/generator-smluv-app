'use client';

import { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import NewsletterSignup from '@/app/components/NewsletterSignup';
import { SEO_LANDINGS, FOOTER_GROUPS } from '@/lib/internal-links';
import { getLocaleFromPathname, normalizeLocale, withLocale, type AppLocale } from '@/lib/locale';
import { privacyHref, termsHref } from '@/lib/legal/links';
import { getLanguageAlternates } from '@/lib/i18n/language-alternates';
import { SELLER } from '@/lib/legal/seller';
import { openCookieSettings } from '@/lib/analytics-attribution';

type FooterCopy = {
  softwareTool: string;
  operator: string;
  navPricing: string;
  navGlossary: string;
  navFaq: string;
  navAbout: string;
  navContact: string;
  navMyDocuments: string;
  paymentNote: string;
  disclaimer: string;
  lawyerDirectory: string;
  terms: string;
  cookieSettings: string;
  privacy: string;
  expatGuides: string;
  /** Upozornění u odkazů na stránky, které existují jen česky. */
  czechOnly: string;
};

const FOOTER_COPY: Record<AppLocale, FooterCopy> = {
  cs: {
    softwareTool: 'Softwarový nástroj',
    operator: 'Provozovatel',
    navPricing: 'Ceník',
    navGlossary: 'Slovník pojmů',
    navFaq: 'Časté dotazy',
    navAbout: 'O projektu',
    navContact: 'Kontakt',
    navMyDocuments: 'Moje dokumenty',
    paymentNote: 'Platební údaje zpracovává výhradně Stripe. My je nikdy nevidíme.',
    disclaimer:
      'Vytváří standardizované dokumenty z vašich údajů, neposkytuje individuální právní poradenství. U sporné nebo nestandardní věci se obraťte na advokáta, seznam je na',
    lawyerDirectory: 'cak.cz',
    terms: 'Obchodní podmínky',
    cookieSettings: 'Nastavení cookies',
    privacy: 'Ochrana údajů',
    expatGuides: 'Průvodci pro cizince',
    czechOnly: '',
  },
  en: {
    softwareTool: 'Software tool',
    operator: 'Operator',
    navPricing: 'Pricing',
    navGlossary: 'Glossary',
    navFaq: 'FAQ',
    navAbout: 'About',
    navContact: 'Contact',
    navMyDocuments: 'My documents',
    paymentNote: 'Payment details are processed solely by Stripe. We never see them.',
    disclaimer:
      'SmlouvaHned creates standardized documents from your details and does not provide individual legal advice. For a dispute or a non-standard matter, consult a lawyer. The directory is at',
    lawyerDirectory: 'cak.cz',
    terms: 'Terms & Conditions',
    cookieSettings: 'Cookie settings',
    privacy: 'Privacy',
    expatGuides: 'Guides for foreigners',
    czechOnly: ' (in Czech)',
  },
  ua: {
    softwareTool: 'Програмний інструмент',
    operator: 'Оператор',
    navPricing: 'Ціни',
    navGlossary: 'Словник термінів',
    navFaq: 'Часті запитання',
    navAbout: 'Про проєкт',
    navContact: 'Контакти',
    navMyDocuments: 'Мої документи',
    paymentNote: 'Платіжні дані обробляє виключно Stripe. Ми їх ніколи не бачимо.',
    disclaimer:
      'SmlouvaHned створює стандартизовані документи з ваших даних і не надає індивідуальних юридичних консультацій. Для спору або нестандартної ситуації зверніться до адвоката. Каталог на',
    lawyerDirectory: 'cak.cz',
    terms: 'Умови використання',
    cookieSettings: 'Налаштування cookie',
    privacy: 'Конфіденційність',
    expatGuides: 'Посібники для іноземців',
    czechOnly: ' (чеською)',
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

/** Dokumenty a průvodci: interní odkazy zůstávají v HTML, ale nezabírají patičku. */
function CzechDirectory() {
  return (
    <details className="fold mt-6">
      <summary>
        <span className="fold__title">Všechny dokumenty a průvodci</span>
      </summary>
      <div className="fold__body grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {FOOTER_GROUPS.map((group) => {
          const extraClusters = group.cluster === 'finance' ? ['b2b', 'zastoupeni', 'darovani'] : [];
          const links = SEO_LANDINGS.filter(
            (link) => link.cluster === group.cluster || extraClusters.includes(link.cluster),
          );
          return (
            <nav key={group.label} aria-label={group.label}>
              <p className="mb-2 text-sand-dim">{group.label}</p>
              <ul>
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="inline-block py-1">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          );
        })}
        <nav aria-label="Web v jiném jazyce">
          <p className="mb-2 text-sand-dim">Jiný jazyk</p>
          <ul>
            <li><Link href="/en" hrefLang="en" lang="en" className="inline-block py-1">English</Link></li>
            <li><Link href="/ua" hrefLang="uk" lang="uk" className="inline-block py-1">Українська</Link></li>
          </ul>
        </nav>
        <div>
          <NewsletterSignup />
        </div>
      </div>
    </details>
  );
}

/**
 * Minimalistická patička (DESIGN.md › Pravidla od majitele): jeden řádek odkazů,
 * jeden řádek s provozovatelem a rozsahem služby. Zbytek je v panelu vlevo
 * nebo v rozbalovacím seznamu.
 */
function FooterContent({
  locale,
  placement = 'global',
}: {
  locale: AppLocale;
  placement?: 'global' | 'localized-builder';
}) {
  const t = FOOTER_COPY[locale];
  const isCzech = locale === 'cs';
  const alternates = getLanguageAlternates(usePathname());

  return (
    <footer data-site-footer={placement} className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__links">
          {isCzech ? <Link href="/cenik">{t.navPricing}</Link> : null}
          <Link href="/faq" hrefLang="cs">{t.navFaq}{t.czechOnly}</Link>
          <Link href="/slovnik" hrefLang="cs">{t.navGlossary}{t.czechOnly}</Link>
          <Link href="/o-projektu" hrefLang="cs">{t.navAbout}{t.czechOnly}</Link>
          <Link href="/kontakt" hrefLang="cs">{t.navContact}{t.czechOnly}</Link>
          {isCzech ? null : <Link href={withLocale('/zakaznicka-zona', locale)}>{t.navMyDocuments}</Link>}
          {isCzech ? null : <Link href="/blog#expat-guides-heading">{t.expatGuides}</Link>}
          <Link href={termsHref(locale)}>{t.terms}</Link>
          <Link href={privacyHref(locale)} prefetch={false}>{t.privacy}</Link>
          {isCzech ? null : <a href={alternates.cs} hrefLang="cs" lang="cs">Česky</a>}
          {locale === 'en' ? <a href={alternates.ua} hrefLang="uk" lang="uk">Українська</a> : null}
          {locale === 'ua' ? <a href={alternates.en} hrefLang="en" lang="en">English</a> : null}
          <button type="button" onClick={openCookieSettings}>{t.cookieSettings}</button>
        </div>

        {isCzech ? <CzechDirectory /> : null}

        <div className="site-footer__legal max-w-[80ch] space-y-1">
          <p>
            <span>{t.softwareTool}</span>
            {'. '}
            {t.disclaimer}{' '}
            <a href="https://www.cak.cz" target="_blank" rel="noopener noreferrer">{t.lawyerDirectory}</a>. {t.paymentNote}
          </p>
          <p>
            {t.operator}: {SELLER.name}, IČO {SELLER.ico}, {SELLER.address},{' '}
            <a href={`mailto:${SELLER.email}`}>{SELLER.email}</a>
          </p>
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
