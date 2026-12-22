import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import {
  APP_LOCALES,
  EXPAT_CONTRACT_ROUTES,
  getExpatContractCapability,
  getPublicLocalePath,
  normalizeLocale,
  withLocale,
  type AppLocale,
} from '@/lib/locale';
import {
  getLocalizedBuilderCopy,
  getOtherContractsForLocale,
  OTHER_CONTRACTS_CZECH_ONLY_HINT,
  type ExpatContractType,
} from '@/lib/i18n/expat-locale-copy';
import { getExpatSeoHref } from '@/lib/i18n/expat-seo-landings';
import { LANDINGS } from '@/lib/i18n/landings';
import { SITE_URL } from '@/lib/seo/site';
import { getTierPriceCzk } from '@/lib/pricing';
import { FOREIGN_LOCALES, LOCALE_META } from '@/lib/i18n/locales';
import { LandingHero, LandingSection, landingLinkClass } from '@/app/components/landing/LandingBlocks';
import BilingualAdvantageSection from '@/app/components/marketing/BilingualAdvantageSection';

type LocalePageProps = {
  params: Promise<{ locale: string }>;
};

const pageCopy: Record<Exclude<AppLocale, 'cs'>, {
  title: string;
  subtitle: string;
  coreHeading: string;
  coreSub: string;
  otherHeading: string;
  supportedBadge: string;
  czechBadge: string;
  cta: string;
  learnMore?: string;
  legalStrip?: string;
}> = {
  en: {
    learnMore: 'Learn more',
    title: 'SmlouvaHned for expats',
    subtitle:
      `Fill in the form in English and get the Czech contract and a complete English translation of every article in one PDF. Paid documents start at CZK ${getTierPriceCzk('basic')}, with the explanatory translation included.`,
    coreHeading: 'Most used contracts for foreigners in the Czech Republic',
    coreSub: 'Housing, work, representation and buying a car are covered first. Other documents stay available in Czech.',
    otherHeading: 'Other Czech documents available',
    supportedBadge: 'English form · Czech contract + full English translation',
    czechBadge: 'Available in Czech',
    cta: 'Open form',
  },
  ua: {
    title: 'SmlouvaHned для іноземців',
    subtitle:
      `Заповніть форму українською й отримайте чеський договір і повний український переклад кожної статті в одному PDF. Платні документи коштують від ${getTierPriceCzk('basic')} чеських крон. Пояснювальний переклад включено в ціну.`,
    coreHeading: 'Найпотрібніші договори для іноземців у Чехії',
    coreSub: 'Житло, робота, довіреність і купівля авто — на першому місці.',
    otherHeading: 'Інші документи лише чеською',
    supportedBadge: 'Форма українською · чеський договір + повний переклад',
    czechBadge: 'Доступно чеською',
    cta: 'Відкрити форму',
    learnMore: 'Детальніше',
    legalStrip:
      'Не юридична консультація. Не імміграційна консультація. Не офіційний переклад. Перевага має чеське формулювання.',
  },
};

const localeLinks = FOREIGN_LOCALES.map((loc) => {
  const meta = LOCALE_META[loc];
  return {
    locale: loc,
    href: `/${meta.segment}`,
    flag: meta.flag,
    label: meta.nativeName,
    ariaLabel: loc === 'en' ? 'English overview' : 'Українська — огляд договорів',
  };
});

const coreContracts = (
  [
    'lease',
    'sublease',
    'employment',
    'dpp',
    'power_of_attorney',
    'car_sale',
  ] as const
).map((capabilityKey) => ({
  href: EXPAT_CONTRACT_ROUTES[capabilityKey],
  capabilityKey,
  seoHrefEn: getExpatSeoHref('en', capabilityKey),
  seoHrefUa: getExpatSeoHref('ua', capabilityKey),
}));

function coreContractCopy(locale: AppLocale, key: ExpatContractType) {
  if (locale === 'en' || locale === 'ua') {
    const localized = getLocalizedBuilderCopy(key, locale);
    if (localized) return { title: localized.title, description: localized.description };
  }
  const fallback = getLocalizedBuilderCopy(key, 'en');
  return {
    title: fallback?.title ?? key,
    description: fallback?.description ?? '',
  };
}

export async function generateMetadata({ params }: LocalePageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const publicLocale = getPublicLocalePath(locale);
  if (locale === 'cs' || ![locale, publicLocale].includes(rawLocale as AppLocale)) return { title: 'SmlouvaHned' };
  const landing = LANDINGS[locale];
  const hubUrl = `${SITE_URL}/${publicLocale}`;
  const ogImage = {
    url: `${hubUrl}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: landing.ogTitle,
  };
  return {
    title: { absolute: landing.htmlTitle },
    description: landing.metaDescription,
    keywords: landing.keywords,
    alternates: {
      canonical: hubUrl,
      languages: {
        cs: SITE_URL,
        en: `${SITE_URL}/en`,
        uk: `${SITE_URL}/ua`,
        'x-default': SITE_URL,
      },
    },
    openGraph: {
      title: landing.ogTitle,
      description: landing.ogDescription,
      url: hubUrl,
      type: 'website',
      locale: locale === 'ua' ? 'uk_UA' : 'en_US',
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: landing.ogTitle,
      description: landing.ogDescription,
      images: [ogImage.url],
    },
  };
}

export function generateStaticParams() {
  return APP_LOCALES
    .filter((locale) => locale !== 'cs')
    .map((locale) => ({ locale: getPublicLocalePath(locale) }));
}

export default async function LocaleLandingPage({ params }: LocalePageProps) {
  const { locale: rawLocale } = await params;
  if (rawLocale === 'vi' || rawLocale === 'vn' || rawLocale === 'ru' || rawLocale === 'de') redirect('/en');
  if (rawLocale === 'uk') redirect('/ua');
  const locale = normalizeLocale(rawLocale);
  const publicLocale = getPublicLocalePath(locale);
  if (locale === 'cs' || rawLocale !== publicLocale) notFound();
  const copy = pageCopy[locale];
  const otherContracts =
    locale === 'en' || locale === 'ua'
      ? getOtherContractsForLocale(locale)
      : getOtherContractsForLocale('en');
  const otherContractsHint =
    locale === 'en' || locale === 'ua'
      ? OTHER_CONTRACTS_CZECH_ONLY_HINT[locale]
      : OTHER_CONTRACTS_CZECH_ONLY_HINT.en;

  // Rozsah překladu je u všech šesti smluv stejný, proto stojí jednou nad seznamem.
  const capability =
    locale === 'en' || locale === 'ua'
      ? getExpatContractCapability(locale, coreContracts[0].capabilityKey)
      : copy.supportedBadge;

  return (
    <main className="site-page">
      <div className="site-frame pb-20 pt-4 md:pb-28 md:pt-6">
        <nav className="flex flex-wrap items-center justify-between gap-x-6 text-sm text-sand">
          <Link href="/" className="inline-flex min-h-11 items-center text-lg font-medium text-cream">
            SmlouvaHned.cz
          </Link>
          <div className="flex flex-wrap items-center gap-x-6">
            <Link
              href="/blog#expat-guides-heading"
              className="inline-flex min-h-11 items-center transition-colors hover:text-cream"
            >
              {locale === 'en' ? 'Blog' : 'Блог'}
            </Link>
            {localeLinks.map((item) => (
              <Link
                key={item.locale}
                href={item.href}
                aria-label={item.ariaLabel}
                aria-current={item.locale === locale ? 'page' : undefined}
                className="inline-flex min-h-11 items-center gap-2 transition-colors hover:text-cream aria-[current=page]:text-cream"
              >
                <span aria-hidden="true">{item.flag}</span>
                <span className={item.locale === locale ? 'underline decoration-gold underline-offset-8' : undefined}>
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </nav>

        <LandingHero
          title={copy.title}
          lead={copy.subtitle}
          note={
            copy.legalStrip ??
            'Not legal advice. Not immigration advice. Not a certified or official translation. Czech wording prevails.'
          }
        >
          <Link href="#documents" className="site-button-primary">
            {locale === 'en' ? 'Choose a contract' : 'Обрати договір'}
          </Link>
          <Link href={withLocale('/zakaznicka-zona', locale)} className={landingLinkClass}>
            {locale === 'en' ? 'My documents' : 'Мої документи'}
          </Link>
        </LandingHero>

        <LandingSection
          id="documents"
          title={copy.coreHeading}
          lead={copy.coreSub}
          className="scroll-mt-4"
        >
          <p className="-mt-4 mb-8 max-w-[65ch] text-sm leading-relaxed text-sand-dim">{capability}</p>
          <ul className="rows">
            {coreContracts.map((contract) => {
              const card = coreContractCopy(locale, contract.capabilityKey);
              return (
                <li
                  key={contract.href}
                  className="grid gap-x-10 gap-y-1 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto]"
                >
                  <h3 className="text-base leading-relaxed">{card.title}</h3>
                  <p className="max-w-[60ch] leading-relaxed">{card.description}</p>
                  <div className="flex flex-wrap gap-x-6 md:-mt-2.5 md:self-start md:justify-end">
                    <Link
                      href={withLocale(contract.href, locale)}
                      aria-label={`${copy.cta}: ${card.title}`}
                      className={landingLinkClass}
                    >
                      {copy.cta}
                    </Link>
                    {locale === 'en' || locale === 'ua' ? (
                      <Link
                        href={locale === 'ua' ? contract.seoHrefUa : contract.seoHrefEn}
                        aria-label={`${copy.learnMore ?? 'Learn more'}: ${card.title}`}
                        className="inline-flex min-h-11 items-center text-sm text-sand transition-colors hover:text-cream"
                      >
                        {copy.learnMore ?? 'Learn more'}
                      </Link>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </LandingSection>

        <div className="pt-16 md:pt-24">
          <BilingualAdvantageSection locale={locale === 'ua' ? 'ua' : 'en'} id="translation" />
        </div>

        <LandingSection
          title={locale === 'en' ? 'Blog guides for foreigners' : 'Блог для іноземців'}
          lead={
            locale === 'en'
              ? 'Step-by-step articles linking to each English contract form.'
              : 'Покрокові статті з посиланнями на форми українською.'
          }
        >
          <Link
            href={
              locale === 'en'
                ? '/blog/expat/foreigners-czech-contracts-guide-en'
                : '/blog/expat/foreigners-czech-contracts-guide-ua'
            }
            className={`-mt-4 ${landingLinkClass}`}
          >
            {locale === 'en' ? 'Read all guides' : 'Усі гіди'}
          </Link>
        </LandingSection>

        <LandingSection title={copy.otherHeading} lead={otherContractsHint}>
          <ul
            aria-label={copy.czechBadge}
            className="grid gap-x-12 border-b border-[var(--line)] sm:grid-cols-2 lg:grid-cols-3"
          >
            {otherContracts.map(({ title, href }) => (
              <li key={href} className="border-t border-[var(--line)]">
                <Link
                  href={withLocale(href, locale)}
                  className="flex min-h-14 items-center py-3 text-cream transition-colors hover:text-gold-light"
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </LandingSection>
      </div>
    </main>
  );
}
