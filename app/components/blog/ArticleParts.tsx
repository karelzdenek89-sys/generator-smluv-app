import Link from 'next/link';
import type { ReactNode } from 'react';
import { CONTENT_AUTHOR } from '@/lib/author';

/** Drobečková navigace článku. */
export function ArticleBreadcrumb({
  current,
  home = 'SmlouvaHned',
  blog = 'Blog',
}: {
  current: string;
  home?: string;
  blog?: string;
}) {
  return (
    <nav className="post-crumbs" aria-label="Breadcrumb">
      <Link href="/">{home}</Link>
      <span aria-hidden="true">/</span>
      <Link href="/blog">{blog}</Link>
      <span aria-hidden="true">/</span>
      <span>{current}</span>
    </nav>
  );
}

type ArticleMetaProps = {
  category: string;
  readTime: string;
  dateTime: string;
  dateLabel: string;
  dateModified?: string;
  dateModifiedLabel?: string;
  updatedPrefix?: string;
  updatedTitle?: string;
  authorLabel?: string;
  /** Lokalizované články autora v hlavičce neuvádějí. */
  withAuthor?: boolean;
};

/** Údaje o článku jedním tichým odstavcem pod perexem. */
export function ArticleMeta({
  category,
  readTime,
  dateTime,
  dateLabel,
  dateModified,
  dateModifiedLabel,
  updatedPrefix = 'Aktualizováno',
  updatedTitle = 'Datum poslední revize obsahu',
  authorLabel = 'Autor:',
  withAuthor = true,
}: ArticleMetaProps) {
  return (
    <div className="post-meta">
      <p>
        {category} · {readTime} · <time dateTime={dateTime}>{dateLabel}</time>
        {dateModified && dateModifiedLabel ? (
          <>
            {' · '}
            <time dateTime={dateModified} title={updatedTitle}>
              {updatedPrefix} {dateModifiedLabel}
            </time>
          </>
        ) : null}
      </p>
      {withAuthor ? (
        <p itemScope itemType="https://schema.org/Person">
          {authorLabel} <span itemProp="name">{CONTENT_AUTHOR.name}</span>,{' '}
          <span itemProp="jobTitle">{CONTENT_AUTHOR.jobTitle}</span>
        </p>
      ) : null}
    </div>
  );
}

export type ArticleTocItem = { href: string; label: string };

/** Obsah článku jako rozbalovací řádek; číslování dodává seznam. */
export function ArticleToc({
  items,
  title = 'Obsah článku',
  ariaLabel = title,
}: {
  items: readonly ArticleTocItem[];
  title?: string;
  ariaLabel?: string;
}) {
  return (
    <nav aria-label={ariaLabel}>
      <details className="fold">
        <summary>
          <span className="fold__title">{title}</span>
        </summary>
        <div className="fold__body">
          <ol className="post-toc">
            {items.map((item) => (
              <li key={item.href}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ol>
        </div>
      </details>
    </nav>
  );
}

/** Rám výzvy: jediný styl pro všechny nabídky uvnitř článku. */
export function ArticleCta({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker?: string;
  children: ReactNode;
}) {
  return (
    <div className="post-cta">
      {kicker ? <p className="text-sm text-sand-dim">{kicker}</p> : null}
      <p className="post-cta__title">{title}</p>
      {children}
    </div>
  );
}

/** Odkazy na konci článku jako prostý seznam. */
export function ArticleLinks({
  links,
  title = 'Související stránky',
}: {
  links: readonly ArticleTocItem[];
  title?: string;
}) {
  return (
    <section className="post-end">
      <h2>{title}</h2>
      <ul className="rows post-links">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href}>{link.label}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
