import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ExpatBlogArticleView from '@/app/components/blog/ExpatBlogArticleView';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import {
  getAllExpatBlogSlugs,
  getExpatBlogArticle,
  getExpatBlogCanonical,
} from '@/lib/i18n/expat-blog-articles';
import { getExpatBlogHreflangAlternates } from '@/lib/i18n/expat-blog-sitemap';

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllExpatBlogSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getExpatBlogArticle(slug);
  if (!article) return { title: 'SmlouvaHned' };

  const canonical = getExpatBlogCanonical(slug);
  const lang = article.audience === 'en' ? 'en' : 'uk';
  const languageAlternates = getExpatBlogHreflangAlternates(slug) ?? { [lang]: canonical };
  const seoTitle = article.seoTitle ?? article.title;
  const seoDescription = article.seoDescription ?? article.excerpt;

  return {
    title: { absolute: `${seoTitle} | SmlouvaHned.cz` },
    description: seoDescription,
    keywords: article.keywords,
    alternates: { canonical, languages: languageAlternates },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url: canonical,
      type: 'article',
      locale: article.audience === 'en' ? 'en_US' : 'uk_UA',
    },
    twitter: {
      card: 'summary_large_image',
      title: seoTitle,
      description: seoDescription,
    },
    other: {
      'content-language': lang,
    },
  };
}

export default async function ExpatBlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getExpatBlogArticle(slug);
  if (!article) notFound();

  const lang = article.audience === 'en' ? 'en' : 'uk';

  return (
    <>
      <BlogArticleSchemas
        slug={`expat/${slug}`}
        datePublished={article.dateTime}
        dateModified={article.dateModified}
        inLanguage={lang}
      />
      <ExpatBlogArticleView article={article} />
    </>
  );
}
