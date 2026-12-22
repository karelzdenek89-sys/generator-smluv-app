import TrackedLink from '@/app/components/analytics/TrackedLink';
import { blogIndexMetadata } from '@/lib/seo/blog-page-metadata';
import ExpatBlogLocalePanel from '@/app/components/blog/ExpatBlogLocalePanel';
import {
  BLOG_ARTICLES,
  BLOG_CLUSTERS,
  CZECH_BLOG_ARTICLES,
  EXPAT_BLOG_ARTICLES_LIST,
  EXPAT_BLOG_HUB_EN,
  EXPAT_BLOG_HUB_UA,
} from '@/lib/blog-articles';
import { breadcrumbSchema, jsonLdScript } from '@/lib/schemas';

import { SITE_URL } from '@/lib/seo/site';

export const metadata = blogIndexMetadata();

const collectionSchema = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'Blog | SmlouvaHned',
  url: `${SITE_URL}/blog`,
  inLanguage: 'cs',
  description: 'Praktické průvodce ke smluvním dokumentům a běžným právním situacím v Česku. Témata zahrnují nájem, práci, DPP, prodej auta, plnou moc a uznání dluhu.',
  isPartOf: { '@type': 'WebSite', url: SITE_URL, name: 'SmlouvaHned' },
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: BLOG_ARTICLES.length,
    itemListElement: BLOG_ARTICLES.map((a, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${SITE_URL}${a.href}`,
      name: a.title,
    })),
  },
};

const blogBreadcrumb = breadcrumbSchema([
  { label: 'SmlouvaHned', href: '/' },
  { label: 'Blog', href: '/blog' },
]);

/** Pět tematických skupin přehledu; drobné rubriky z registru se slučují. */
const TOPICS = [
  { id: 'bydleni', title: 'Bydlení', categories: ['Bydlení'] },
  { id: 'prace', title: 'Práce a zaměstnání', categories: ['Práce a zaměstnání', 'Práce a podnikání'] },
  { id: 'vozidla', title: 'Vozidla', categories: ['Vozidla'] },
  {
    id: 'podnikani',
    title: 'Podnikání a zakázky',
    categories: ['Podnikání a zakázky', 'Podnikání a spolupráce', 'Podnikání a OSVČ'],
  },
  {
    id: 'osobni',
    title: 'Osobní a majetkové',
    categories: ['Osobní a majetkové', 'Osobní a finanční', 'Osobní a právní'],
  },
];
const GROUPED_CATEGORIES = new Set(TOPICS.flatMap((topic) => topic.categories));
/** Nová rubrika bez zařazení se objeví v obecné skupině, žádný článek se neztratí. */
const ARTICLE_GROUPS = [
  ...TOPICS.map((topic) => ({
    ...topic,
    articles: CZECH_BLOG_ARTICLES.filter((article) => topic.categories.includes(article.category)),
  })),
  {
    id: 'obecne',
    title: 'Obecné a praktické',
    articles: CZECH_BLOG_ARTICLES.filter((article) => !GROUPED_CATEGORIES.has(article.category)),
  },
].filter((group) => group.articles.length > 0);

export default function BlogIndexPage() {
  return (
    <div className="site-frame blog-index">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(blogBreadcrumb) }}
      />
      <header>
        <h1>Praktické články k běžným smluvním situacím</h1>
        <p className="site-body-lg mt-5 max-w-[60ch]">
          Pomáhají pochopit, co v běžné situaci řešit, jaké podklady bývají potřeba a kdy stačí
          samostatný dokument.
        </p>
        <nav className="blog-topics" aria-label="Témata článků">
          {ARTICLE_GROUPS.map((group) => (
            <a key={group.id} href={`#${group.id}`} className="link-gold-elegant">
              {group.title}
            </a>
          ))}
          <a href="#expat-guides-heading" className="link-gold-elegant">
            <span lang="en">English</span>
            <span className="mx-1.5" aria-hidden="true">
              /
            </span>
            <span lang="uk">Українська</span>
          </a>
        </nav>
      </header>

      {ARTICLE_GROUPS.map((group) => (
        <section key={group.id} id={group.id} className="blog-group" aria-labelledby={`${group.id}-nadpis`}>
          <h2 id={`${group.id}-nadpis`}>{group.title}</h2>
          <ul className="rows">
            {group.articles.map((article) => (
              <li key={article.slug}>
                <TrackedLink
                  href={article.href}
                  eventName="blog_cta_click"
                  eventParams={{
                    source: 'blog_index',
                    surface: 'blog_listing',
                    cta_type: 'article_card',
                    article_slug: article.slug,
                    destination: article.href,
                  }}
                  className="blog-row"
                >
                  <h3>{article.title}</h3>
                  <p className="blog-row__text">{article.excerpt}</p>
                  <p className="blog-row__meta">
                    <span>{article.date}</span>
                    <span className="blog-row__dot"> · </span>
                    <span>{article.readTime} čtení</span>
                  </p>
                </TrackedLink>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="blog-group" aria-labelledby="expat-guides-heading">
        <h2 id="expat-guides-heading" lang="en" className="scroll-mt-6">
          Guides for foreigners in English and Ukrainian
        </h2>
        <ExpatBlogLocalePanel
          locale="en"
          hub={EXPAT_BLOG_HUB_EN}
          articles={EXPAT_BLOG_ARTICLES_LIST.filter((a) => a.audience === 'en')}
        />
        <ExpatBlogLocalePanel
          locale="ua"
          hub={EXPAT_BLOG_HUB_UA}
          articles={EXPAT_BLOG_ARTICLES_LIST.filter((a) => a.audience === 'ua')}
        />
      </section>

      <section className="blog-group" aria-labelledby="situace-nadpis">
        <h2 id="situace-nadpis">Situace a balíčky dokumentů</h2>
        <div className="rows">
          {BLOG_CLUSTERS.map((cluster) => (
            <div key={cluster.key} className="blog-row">
              <h3>{cluster.title}</h3>
              <p className="blog-row__text">{cluster.description}</p>
              <div className="flex flex-wrap gap-x-7">
                <TrackedLink
                  href={cluster.situationHref}
                  eventName="blog_cta_click"
                  eventParams={{
                    source: 'blog_index',
                    surface: 'blog_cluster',
                    cta_type: 'cluster_situation',
                    destination: cluster.situationHref,
                  }}
                  className="link-gold-elegant post-cta__link"
                >
                  Zobrazit situační stránku
                </TrackedLink>
                <TrackedLink
                  href={cluster.packageHref}
                  eventName="blog_cta_click"
                  eventParams={{
                    source: 'blog_index',
                    surface: 'blog_cluster',
                    cta_type: 'cluster_package',
                    destination: cluster.packageHref,
                  }}
                  className="link-gold-elegant post-cta__link"
                >
                  {cluster.packageLabel}
                </TrackedLink>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
