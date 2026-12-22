'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import BlogAnalyticsTracker from '@/app/components/blog/BlogAnalyticsTracker';
import { getLocaleFromPathname } from '@/lib/locale';
import styles from './blog.module.css';

export default function BlogLayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const articleLocale = getLocaleFromPathname(pathname);
  const isExpatArticle = articleLocale !== 'cs';

  if (isExpatArticle) {
    return (
      <div
        className={`site-page blog-shell min-h-screen ${styles.blog}`}
        lang={articleLocale === 'ua' ? 'uk' : 'en'}
        data-blog-shell="expat"
      >
        <BlogAnalyticsTracker />
        <main className="relative z-10">{children}</main>
      </div>
    );
  }

  return (
    <div className={`site-page blog-shell min-h-screen ${styles.blog}`} data-blog-shell="cs">
      <BlogAnalyticsTracker />

      <main className="relative z-10">{children}</main>

      <div className="site-frame pt-16">
        <p className="max-w-[40rem] text-sm leading-relaxed text-sand-dim">
          Články jsou informativní a nenahrazují právní poradenství. U sporné nebo nestandardní věci se obraťte na advokáta,{' '}
          <a href="https://www.cak.cz" target="_blank" rel="noopener noreferrer" className="link-gold-elegant">
            seznam vede ČAK
          </a>
          .
        </p>
      </div>
    </div>
  );
}
