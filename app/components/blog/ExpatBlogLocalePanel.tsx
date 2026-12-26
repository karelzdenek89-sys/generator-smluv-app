import Link from 'next/link';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import type { BlogArticleMeta } from '@/lib/blog-articles';
import { EXPAT_BLOG_CONTRACT_LINKS } from '@/lib/i18n/expat-blog-articles';
import { WHY_US_EN_HREF, WHY_US_UA_HREF } from '@/lib/marketing/why-us-article';
import { getExpatSeoLanding } from '@/lib/i18n/expat-seo-landings';

const COPY = {
  en: {
    title: 'Contract guides in English',
    description:
      'Informational articles about typical Czech contracts. For six core contracts, fill in the form in English and download the Czech PDF with a complete English translation (explanatory, not certified). Czech wording prevails.',
    overviewHref: '/en',
    overviewLabel: 'English contract overview',
    hubLabel: 'Start with the main guide',
    articlesHeading: 'All English guides',
    seoHeading: 'Contract overview pages',
    whyUsLabel: 'Why SmlouvaHned vs a downloaded template',
  },
  ua: {
    title: 'Гіди українською',
    description:
      'Інформаційні статті про типові чеські договори. Для шести основних договорів — форма українською й чеський PDF з повним українським перекладом (пояснювальний, не офіційний). Перевага має чеське формулювання.',
    overviewHref: '/ua',
    overviewLabel: 'Огляд договорів українською',
    hubLabel: 'Почніть з головного гіда',
    articlesHeading: 'Усі гіди українською',
    seoHeading: 'Оглядові сторінки договорів',
    whyUsLabel: 'Чому SmlouvaHned, а не шаблон з інтернету',
  },
} as const;

type Props = {
  locale: 'en' | 'ua';
  hub: BlogArticleMeta | undefined;
  articles: BlogArticleMeta[];
};

export default function ExpatBlogLocalePanel({ locale, hub, articles }: Props) {
  const copy = COPY[locale];
  const topicArticles = articles.filter((a) => !a.slug.includes('foreigners-czech-contracts-guide'));
  const seoLinks = EXPAT_BLOG_CONTRACT_LINKS[locale];
  const whyUsHref = locale === 'en' ? WHY_US_EN_HREF : WHY_US_UA_HREF;

  return (
    <details className="fold" lang={locale === 'ua' ? 'uk' : 'en'}>
      <summary>
        <span>
          <span className="fold__title">{copy.title}</span>
          {hub ? <span className="fold__hint">{hub.excerpt}</span> : null}
        </span>
      </summary>
      <div className="fold__body">
        <p className="max-w-[65ch] text-base leading-relaxed text-sand">{copy.description}</p>
        <div className="mt-3 flex flex-wrap gap-x-7 text-base">
          <TrackedLink
            href={copy.overviewHref}
            eventName="blog_cta_click"
            eventParams={{
              source: 'blog_index',
              surface: 'expat_locale_panel',
              cta_type: `overview_${locale}`,
              destination: copy.overviewHref,
            }}
            className="link-gold-elegant post-cta__link"
          >
            {copy.overviewLabel}
          </TrackedLink>
          {hub ? (
            <TrackedLink
              href={hub.href}
              eventName="blog_cta_click"
              eventParams={{
                source: 'blog_index',
                surface: 'expat_locale_panel',
                cta_type: `hub_${locale}`,
                destination: hub.href,
              }}
              className="link-gold-elegant post-cta__link"
            >
              {copy.hubLabel}
            </TrackedLink>
          ) : null}
          <TrackedLink
            href={whyUsHref}
            eventName="blog_cta_click"
            eventParams={{
              source: 'blog_index',
              surface: 'expat_locale_panel',
              cta_type: 'why_us_article',
              destination: whyUsHref,
            }}
            className="link-gold-elegant post-cta__link"
          >
            {copy.whyUsLabel}
          </TrackedLink>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-x-14 gap-y-10 lg:grid-cols-2">
          {topicArticles.length > 0 ? (
            <div className="min-w-0">
              <h3 className="mb-3 text-base">{copy.articlesHeading}</h3>
              <ul className="rows post-links">
                {topicArticles.map((article) => (
                  <li key={article.slug}>
                    <TrackedLink
                      href={article.href}
                      eventName="blog_cta_click"
                      eventParams={{
                        source: 'blog_index',
                        surface: 'expat_locale_panel',
                        cta_type: `article_${locale}`,
                        article_slug: article.slug,
                        destination: article.href,
                      }}
                    >
                      {article.title}
                    </TrackedLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {seoLinks.length > 0 ? (
            <div className="min-w-0">
              <h3 className="mb-3 text-base">{copy.seoHeading}</h3>
              <ul className="rows post-links">
                {seoLinks.map((item) => {
                  const seo = getExpatSeoLanding(item.contract, locale);
                  return (
                    <li key={item.contract}>
                      <Link href={item.seoHref}>
                        {seo?.h1 ?? (locale === 'en' ? item.labelEn : item.labelUa)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </details>
  );
}
