import Link from 'next/link';
import { BLOG_ARTICLES, type BlogArticleMeta } from '@/lib/blog-articles';
import { WHY_US_CZ_SLUG } from '@/lib/marketing/why-us-article';

type Props = {
  currentSlug: string;
  /** Maximální počet souvisejících článků (default 3) */
  limit?: number;
};

/**
 * Vybere související články podle clusteru s fallbackem na ostatní clustery,
 * vyloučí current. Cíl: 3+ vnitřních prolinků pro každý článek (RankBrain + dwell time).
 */
function pickRelated(currentSlug: string, limit: number): BlogArticleMeta[] {
  const current = BLOG_ARTICLES.find((a) => a.slug === currentSlug);
  if (!current) return BLOG_ARTICLES.slice(0, limit) as BlogArticleMeta[];

  const sameCluster = BLOG_ARTICLES.filter(
    (a) => a.slug !== currentSlug && a.cluster === current.cluster,
  );
  const others = BLOG_ARTICLES.filter(
    (a) => a.slug !== currentSlug && a.cluster !== current.cluster,
  );

  const pool = [...sameCluster, ...others];
  const whyUs = BLOG_ARTICLES.find((a) => a.slug === WHY_US_CZ_SLUG);
  const withWhyUs =
    currentSlug !== WHY_US_CZ_SLUG && whyUs && !pool.some((a) => a.slug === WHY_US_CZ_SLUG)
      ? [whyUs, ...pool]
      : pool;

  return withWhyUs.slice(0, limit);
}

export default function RelatedArticles({ currentSlug, limit = 3 }: Props) {
  const items = pickRelated(currentSlug, limit);
  if (items.length === 0) return null;

  return (
    <section className="post-end" aria-labelledby="related-articles-heading">
      <h2 id="related-articles-heading">Další články z blogu</h2>
      <ul className="rows post-links">
        {items.map((article) => (
          <li key={article.slug}>
            <Link href={article.href}>
              {article.title}
              <small>
                {article.category} · {article.readTime}
              </small>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
