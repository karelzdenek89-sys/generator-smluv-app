import TrackedLink from '@/app/components/analytics/TrackedLink';
import { ArticleCta } from './ArticleParts';

interface ArticleInlineCtaProps {
  title: string;
  body: string;
  buttonLabel: string;
  href: string;
  /** `subtle` = pokračovací výzva uvnitř textu; vykreslí se jako odkaz. */
  variant?: 'primary' | 'subtle';
  /** Krátký řádek nad titulkem; prázdný řetězec ho skryje. */
  eyebrow?: string;
  articleSlug?: string;
  /** Jen vzhled: odkaz místo tlačítka tam, kde hned následuje jiná nabídka. */
  quiet?: boolean;
}

export default function ArticleInlineCta({
  title,
  body,
  buttonLabel,
  href,
  variant = 'primary',
  eyebrow,
  articleSlug,
  quiet,
}: ArticleInlineCtaProps) {
  const primary = variant === 'primary';
  const asLink = quiet ?? !primary;
  const kicker = eyebrow ?? (primary && !asLink ? 'Potřebujete tento dokument připravit?' : undefined);

  return (
    <ArticleCta title={title} kicker={kicker}>
      <p>{body}</p>
      <p className={asLink ? 'post-cta__action--quiet' : 'post-cta__action'}>
        <TrackedLink
          href={href}
          eventName="blog_cta_click"
          eventParams={{
            source: 'blog_article',
            surface: 'blog_article',
            article_slug: articleSlug,
            cta_type: primary ? 'inline_primary' : 'inline_secondary',
            ...(href.endsWith('#formular') ? { variant: 'article_entry_v1' } : {}),
          }}
          className={asLink ? 'link-gold-elegant post-cta__link' : 'site-button-primary w-full sm:w-auto'}
        >
          {/* Popisky z lokalizačních dat končí šipkou, kterou design nepoužívá. */}
          {buttonLabel.replace(/\s*→\s*$/, '')}
        </TrackedLink>
      </p>
    </ArticleCta>
  );
}
