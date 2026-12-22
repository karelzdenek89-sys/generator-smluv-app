import type { ReactNode } from 'react';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import ArticleInlineCta from './ArticleInlineCta';
import { ArticleBreadcrumb, ArticleMeta, ArticleToc, type ArticleTocItem } from './ArticleParts';
import ArticleTrustBox from './ArticleTrustBox';
import RelatedArticles from './RelatedArticles';
import InformativeDisclaimer from './InformativeDisclaimer';
import { articleSchema, breadcrumbSchema, jsonLdScript } from '@/lib/schemas';
import { CONTENT_AUTHOR } from '@/lib/author';
import { WHY_US_CZ_HREF, WHY_US_CZ_TITLE } from '@/lib/marketing/why-us-article';

type RelatedLink = {
  href: string;
  label: string;
};

type ArticleAction = {
  title: string;
  body: string;
  buttonLabel: string;
  href: string;
};

type ArticlePageLabels = {
  home: string;
  blog: string;
  author: string;
  updatedPrefix: string;
  updatedTitle: string;
  toc: string;
  tocAria: string;
  relatedPages: string;
  primaryCtaEyebrow: string;
  trustEyebrow: string;
  trustGeneratorTitle: string;
  trustLawyerTitle: string;
  disclaimerLocale: 'cs' | 'en' | 'ua';
  showRelatedArticles: boolean;
};

type ArticlePageLayoutProps = {
  category: string;
  readTime: string;
  dateTime: string;
  dateLabel: string;
  /** ISO datum poslední revize obsahu, zobrazuje se jako aktualizováno. */
  dateModified?: string;
  dateModifiedLabel?: string;
  breadcrumbLabel: string;
  title: string;
  intro: string;
  toc: readonly ArticleTocItem[];
  primaryAction?: ArticleAction;
  finalAction?: ArticleAction;
  trustBox: {
    generatorSuitable: string;
    lawyerSuitable: string;
  };
  relatedLinks: readonly RelatedLink[];
  children: ReactNode;
  slug?: string;
  labels?: Partial<ArticlePageLabels>;
};

const DEFAULT_LABELS: ArticlePageLabels = {
  home: 'SmlouvaHned',
  blog: 'Blog',
  author: 'Autor:',
  updatedPrefix: 'Aktualizováno',
  updatedTitle: 'Datum poslední revize obsahu',
  toc: 'Obsah článku',
  tocAria: 'Obsah článku',
  relatedPages: 'Související stránky',
  primaryCtaEyebrow: 'Potřebujete tento dokument připravit?',
  trustEyebrow: 'Kdy služba dává smysl',
  trustGeneratorTitle: 'Vhodné pro standardní situaci',
  trustLawyerTitle: 'Kdy už zvolit advokáta',
  disclaimerLocale: 'cs',
  showRelatedArticles: true,
};

export default function ArticlePageLayout({
  category,
  readTime,
  dateTime,
  dateLabel,
  dateModified,
  dateModifiedLabel,
  breadcrumbLabel,
  title,
  intro,
  toc,
  primaryAction,
  finalAction,
  trustBox,
  relatedLinks,
  children,
  slug,
  labels,
}: ArticlePageLayoutProps) {
  const ui = { ...DEFAULT_LABELS, ...labels };
  const articleUrl = slug ? `/blog/${slug}` : '/blog';
  const article = articleSchema({
    title,
    description: intro,
    url: articleUrl,
    datePublished: dateTime,
    dateModified: dateModified ?? dateTime,
    authorName: CONTENT_AUTHOR.name,
    authorJobTitle: CONTENT_AUTHOR.jobTitle,
    authorUrl: CONTENT_AUTHOR.url,
  });
  const crumbs = breadcrumbSchema([
    { label: ui.home, href: '/' },
    { label: ui.blog, href: '/blog' },
    { label: breadcrumbLabel, href: articleUrl },
  ]);
  // Srovnání se staženým vzorem je jen další řádek v seznamu, ne samostatný box.
  const links = relatedLinks.some((link) => link.href === WHY_US_CZ_HREF)
    ? relatedLinks
    : [...relatedLinks, { href: WHY_US_CZ_HREF, label: WHY_US_CZ_TITLE }];

  return (
    <article className="site-frame post">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(article) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }}
      />
      <ArticleBreadcrumb current={breadcrumbLabel} home={ui.home} blog={ui.blog} />

      <header>
        <h1>{title}</h1>
        <p className="post-lead">{intro}</p>
        <ArticleMeta
          category={category}
          readTime={readTime}
          dateTime={dateTime}
          dateLabel={dateLabel}
          dateModified={dateModified}
          dateModifiedLabel={dateModifiedLabel}
          updatedPrefix={ui.updatedPrefix}
          updatedTitle={ui.updatedTitle}
          authorLabel={ui.author}
        />
        {primaryAction ? (
          <ArticleInlineCta
            title={primaryAction.title}
            body={primaryAction.body}
            buttonLabel={primaryAction.buttonLabel}
            href={primaryAction.href}
            eyebrow={ui.primaryCtaEyebrow}
            articleSlug={slug}
          />
        ) : null}
      </header>

      <div className="post-folds">
        <ArticleToc items={toc} title={ui.toc} ariaLabel={ui.tocAria} />
        <InformativeDisclaimer locale={ui.disclaimerLocale} />
      </div>

      {children}

      {primaryAction ? (
        <ArticleInlineCta
          title={primaryAction.title}
          body="Pokračujte do online průvodce. Vyplníte potřebné údaje a před dokončením si zkontrolujete náhled výsledného dokumentu."
          buttonLabel={primaryAction.buttonLabel}
          href={primaryAction.href}
          variant="subtle"
          articleSlug={slug}
        />
      ) : null}

      <ArticleTrustBox
        generatorSuitable={trustBox.generatorSuitable}
        lawyerSuitable={trustBox.lawyerSuitable}
        labels={{
          eyebrow: ui.trustEyebrow,
          generatorTitle: ui.trustGeneratorTitle,
          lawyerTitle: ui.trustLawyerTitle,
        }}
      />

      {finalAction ? (
        <ArticleInlineCta
          title={finalAction.title}
          body={finalAction.body}
          buttonLabel={finalAction.buttonLabel}
          href={finalAction.href}
          variant="subtle"
          articleSlug={slug}
        />
      ) : null}

      <section className="post-end">
        <h2>{ui.relatedPages}</h2>
        <ul className="rows post-links">
          {links.map((link) => (
            <li key={link.href}>
              <TrackedLink
                href={link.href}
                eventName="blog_cta_click"
                eventParams={{
                  source: 'blog_article',
                  surface: 'blog_article',
                  article_slug: slug,
                  cta_type: 'related_link',
                }}
              >
                {link.label}
              </TrackedLink>
            </li>
          ))}
        </ul>
      </section>

      {slug && ui.showRelatedArticles ? <RelatedArticles currentSlug={slug} /> : null}
    </article>
  );
}
