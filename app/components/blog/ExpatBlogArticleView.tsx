import Link from 'next/link';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import { ArticleBreadcrumb, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import {
  EXPAT_BLOG_CONTRACT_LINKS,
  getExpatBlogArticle,
  type ExpatBlogArticle,
} from '@/lib/i18n/expat-blog-articles';
import { getExpatSeoLanding } from '@/lib/i18n/expat-seo-landings';
import { EXPAT_CONTRACT_ROUTES, withLocale, type AppLocale } from '@/lib/locale';

type Props = {
  article: ExpatBlogArticle;
};

function seoLandingLinkLabel(article: ExpatBlogArticle): string | null {
  if (!article.seoLandingHref || article.contractKey === 'hub') return null;
  const seo = getExpatSeoLanding(article.contractKey, article.audience);
  if (!seo) return null;
  return article.audience === 'en'
    ? `Full page: ${seo.h1}`
    : `Сторінка: ${seo.h1}`;
}

/** Popisky z lokalizačních dat končí šipkou, kterou design nepoužívá. */
const withoutArrow = (label: string) => label.replace(/\s*→\s*$/, '');

export default function ExpatBlogArticleView({ article }: Props) {
  const locale: AppLocale = article.audience;
  const contractLinks = EXPAT_BLOG_CONTRACT_LINKS[locale];
  const hubSlug =
    locale === 'en' ? 'foreigners-czech-contracts-guide-en' : 'foreigners-czech-contracts-guide-ua';
  const isExpatHubArticle = article.slug === hubSlug;
  const seoLinkLabel = seoLandingLinkLabel(article);
  const finalCtaHref =
    article.finalCta.href ??
    (article.builderHref === '/en' || article.builderHref === '/ua'
      ? article.expatHubHref
      : article.builderHref);

  return (
    <article lang={locale === 'ua' ? 'uk' : locale} className="site-frame post">
      <ArticleBreadcrumb current={article.title} blog={article.ui.breadcrumbBlog} />

      <header>
        <h1>{article.title}</h1>
        <p className="post-lead">{article.intro}</p>
        <ArticleMeta
          category={article.category}
          readTime={`${article.readTime} ${article.ui.readTime}`}
          dateTime={article.dateTime}
          dateLabel={article.dateLabel}
          dateModified={article.dateModified}
          dateModifiedLabel={article.dateModified && new Date(article.dateModified).toLocaleDateString(
            locale === 'en' ? 'en-GB' : 'uk-UA',
            { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' },
          )}
          updatedPrefix={locale === 'en' ? 'Updated' : 'Оновлено'}
          updatedTitle={locale === 'en' ? 'Last content review' : 'Дата останнього перегляду'}
          withAuthor={false}
        />
        <div className="mt-3 flex flex-wrap gap-x-7 text-base">
          <Link href={article.expatHubHref} className="link-gold-elegant post-cta__link">
            {article.ui.backToExpats}
          </Link>
          {article.seoLandingHref && seoLinkLabel ? (
            <Link href={article.seoLandingHref} className="link-gold-elegant post-cta__link">
              {seoLinkLabel}
            </Link>
          ) : null}
        </div>
        <ArticleInlineCta
          title={article.primaryCta.title}
          body={article.primaryCta.body}
          buttonLabel={article.primaryCta.buttonLabel}
          href={article.builderHref}
          eyebrow=""
        />
      </header>

      <div className="post-folds">
        <ArticleToc items={article.toc} title={article.ui.tocTitle} />
        <InformativeDisclaimer locale={locale} />
      </div>

      {article.contractKey === 'hub' && isExpatHubArticle ? (
        <section className="post-end">
          <h2>{article.ui.contractLinksTitle}</h2>
          <ul className="rows">
            {contractLinks.map((item) => {
              const seo = getExpatSeoLanding(item.contract, locale);
              return (
              <li
                key={item.contract}
                className="flex flex-col gap-x-6 py-4 text-base sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="font-semibold text-cream">
                    {locale === 'en' ? item.labelEn : item.labelUa}
                  </div>
                  <div className="flex flex-col">
                    <Link
                      href={`/blog/expat/${item.guideSlug}`}
                      className="link-gold-elegant post-cta__link"
                    >
                      {locale === 'en' ? 'Read guide' : 'Читати гід'}
                    </Link>
                    <Link href={item.seoHref} className="link-gold-elegant post-cta__link">
                      {locale === 'en'
                        ? `Contract overview: ${seo?.h1 ?? item.labelEn}`
                        : `Огляд: ${seo?.h1 ?? item.labelUa}`}
                    </Link>
                  </div>
                </div>
                <TrackedLink
                  href={withLocale(EXPAT_CONTRACT_ROUTES[item.contract], locale)}
                  eventName="blog_cta_click"
                  eventParams={{
                    source: 'blog_expat_hub',
                    surface: 'contract_link',
                    article_slug: item.guideSlug,
                    destination: withLocale(EXPAT_CONTRACT_ROUTES[item.contract], locale),
                  }}
                  className="site-button-secondary mt-2 shrink-0 sm:mt-0"
                >
                  {locale === 'en' ? 'Open form' : 'Відкрити форму'}
                </TrackedLink>
              </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {article.sections.map((section) => (
        <section key={section.id} id={section.id}>
          <h2>{section.title}</h2>
          {section.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {section.bullets?.length ? (
            <ul>
              {section.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}

      {article.officialSources?.length ? (
        <section className="post-end post-text" aria-labelledby="official-sources-heading">
          <h2 id="official-sources-heading">
            {locale === 'en' ? 'Official sources' : 'Офіційні джерела'}
          </h2>
          <p className="post-small">
            {locale === 'en'
              ? 'Rules can change. Check the current wording before acting.'
              : 'Правила можуть змінюватися. Перед дією перевірте актуальну редакцію.'}
          </p>
          <ul className="mt-4 text-base">
            {article.officialSources.map((source) => (
              <li key={source.href}>
                <a
                  href={source.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {source.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <ArticleTrustBox
        generatorSuitable={article.trustBox.generatorSuitable}
        lawyerSuitable={article.trustBox.lawyerSuitable}
        labels={
          locale === 'en'
            ? {
                eyebrow: 'When the tool fits',
                generatorTitle: 'Suitable for a standard situation',
                lawyerTitle: 'When to consult an attorney',
              }
            : {
                eyebrow: 'Коли інструмент доречний',
                generatorTitle: 'Для стандартної ситуації',
                lawyerTitle: 'Коли звернутися до адвоката',
              }
        }
      />

      <ArticleInlineCta
        title={article.finalCta.title}
        body={article.finalCta.body}
        buttonLabel={article.finalCta.buttonLabel}
        href={finalCtaHref}
        variant="subtle"
      />

      {article.relatedSlugs.length > 0 ? (
        <section className="post-end">
          <h2>{article.ui.relatedHub}</h2>
          <ul className="rows post-links">
            <li>
              <TrackedLink
                href={article.builderHref}
                eventName="blog_cta_click"
                eventParams={{
                  source: 'blog_expat_related',
                  surface: 'contract_link',
                  article_slug: article.slug,
                  destination: article.builderHref,
                }}
              >
                {withoutArrow(article.primaryCta.buttonLabel)}
              </TrackedLink>
            </li>
            {finalCtaHref !== article.builderHref ? (
              <li>
                <TrackedLink
                  href={finalCtaHref}
                  eventName="blog_cta_click"
                  eventParams={{
                    source: 'blog_expat_related',
                    surface: 'contract_link_secondary',
                    article_slug: article.slug,
                    destination: finalCtaHref,
                  }}
                >
                  {withoutArrow(article.finalCta.buttonLabel)}
                </TrackedLink>
              </li>
            ) : null}
            {article.relatedSlugs.map((slug) => {
              const related = getExpatBlogArticle(slug);
              if (!related) return null;
              return (
                <li key={slug}>
                  <Link href={`/blog/expat/${slug}`}>
                    {related.title}
                  </Link>
                </li>
              );
            })}
            {article.contractKey !== 'hub' && !article.relatedSlugs.includes(hubSlug) ? (
              <li>
                <Link href={`/blog/expat/${hubSlug}`}>
                  {getExpatBlogArticle(hubSlug)?.title}
                </Link>
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}

      <InformativeDisclaimer locale={locale} variant="plain" className="mt-16" />
    </article>
  );
}
