import { articleSchema, breadcrumbSchema, jsonLdScript } from '@/lib/schemas';
import { getBlogArticleBySlug } from '@/lib/blog-articles';
import { CONTENT_AUTHOR } from '@/lib/author';
import { czechDateToIso } from '@/lib/seo/czech-date';

type Props = {
  slug: string;
  /** ISO 639-1 / BCP 47 language tag for Article schema (e.g. cs, en, uk). */
  inLanguage?: string;
  /** Volitelný datePublished v ISO formátu „YYYY-MM-DD" — pokud není v BLOG_ARTICLES */
  datePublished?: string;
  /** Volitelný dateModified v ISO formátu „YYYY-MM-DD" */
  dateModified?: string;
};

export default function BlogArticleSchemas({
  slug,
  inLanguage = 'cs',
  datePublished,
  dateModified,
}: Props) {
  const article = getBlogArticleBySlug(slug);
  if (!article) return null;

  const published = datePublished ?? czechDateToIso(article.date);
  const modified = dateModified ?? article.dateModified ?? published;

  const schema = articleSchema({
    title: article.title,
    description: article.excerpt,
    url: article.href,
    datePublished: published,
    dateModified: modified,
    authorName: CONTENT_AUTHOR.name,
    authorJobTitle: CONTENT_AUTHOR.jobTitle,
    authorUrl: CONTENT_AUTHOR.url,
    inLanguage,
  });

  const blogLabel =
    article.audience === 'ua' ? 'Блог' : article.audience === 'en' ? 'Blog' : 'Blog';

  const breadcrumb = breadcrumbSchema([
    { label: 'SmlouvaHned', href: '/' },
    { label: blogLabel, href: '/blog' },
    { label: article.title, href: article.href },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(schema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumb) }}
      />
    </>
  );
}
