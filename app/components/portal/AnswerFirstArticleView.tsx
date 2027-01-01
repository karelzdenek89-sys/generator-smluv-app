import Link from 'next/link';
import TrackView from '@/app/components/analytics/TrackView';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import PortalShell, {
  EscalationNotice,
  FaqFolds,
  LinkList,
  OfficialSourceList,
  PortalDisclaimer,
  type PortalCrumb,
} from './PortalShell';
import { PRICING_TIER_CONFIG } from '@/lib/pricing';
import { CONTENT_AUTHOR } from '@/lib/author';
import { articleHref, type AnswerFirstArticle } from '@/lib/portal/articles';
import { articleSchema, faqPageSchema, jsonLdScript } from '@/lib/schemas';

const SECTION_CRUMBS: Record<AnswerFirstArticle['section'], PortalCrumb> = {
  zakazka: { label: 'Řeším zakázku', href: '/zakazka' },
  zamestnavam: { label: 'Zaměstnávám', href: '/zamestnavam' },
  'pro-pronajimatele': { label: 'Pro pronajímatele', href: '/pro-pronajimatele' },
  'prodej-vozidla': { label: 'Prodej vozidla', href: '/prodej-vozidla' },
};

/**
 * Answer-first stránka: otázka → stručná odpověď → co udělat → na co si dát
 * pozor → oficiální zdroje → dokument / nástroj. Server komponenta, důležitý
 * obsah je v HTML (bez klientského renderu).
 */
export default function AnswerFirstArticleView({ article }: { article: AnswerFirstArticle }) {
  const href = articleHref(article);
  const crumbs: PortalCrumb[] = [
    { label: 'SmlouvaHned', href: '/' },
    SECTION_CRUMBS[article.section],
    { label: article.title, href },
  ];
  const schema = articleSchema({
    title: article.title,
    description: article.answer,
    url: href,
    datePublished: article.updatedAt,
    dateModified: article.updatedAt,
    authorName: CONTENT_AUTHOR.name,
    authorJobTitle: CONTENT_AUTHOR.jobTitle,
    authorUrl: CONTENT_AUTHOR.url,
  });
  const primaryDocument = article.documents[0];

  return (
    <PortalShell
      crumbs={crumbs}
      title={article.title}
      updatedAt={article.updatedAt}
      verifiedAt={article.verifiedAt}
      width="narrow"
    >
      <TrackView eventName="situation_viewed" eventParams={{ portal_situation: article.situation, surface: 'answer_article', source: href }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(schema) }} />
      {article.faq?.length ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(faqPageSchema(article.faq.map((item) => ({ question: item.q, answer: item.a })))) }}
        />
      ) : null}

      <article className="space-y-16 md:space-y-20">
        <section aria-labelledby="answer-title">
          <h2 id="answer-title" className="text-base">Stručná odpověď</h2>
          <p className="mt-1 text-base text-sand-dim">{article.question}</p>
          <p className="mt-4 max-w-[60ch] text-pretty text-xl leading-relaxed text-cream">{article.answer}</p>
          {primaryDocument?.href === '/pracovni' && (
            <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-sand">
              Ve formuláři doplníte účastníky, druh práce, místo výkonu a den nástupu.
              Náhled je zdarma. Základní PDF stojí {PRICING_TIER_CONFIG.basic.priceLabel},
              rozšířená varianta {PRICING_TIER_CONFIG.complete.priceLabel}.
            </p>
          )}
          {primaryDocument ? (
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
              <TrackedLink
                href={primaryDocument.href}
                eventName="situation_started"
                eventParams={{ portal_situation: article.situation, surface: 'answer_article', cta_type: 'primary_document' }}
                className="site-button-primary"
              >
                {primaryDocument.label}
              </TrackedLink>
              {article.tools[0] ? (
                <Link href={article.tools[0].href} className="link-gold-elegant inline-flex min-h-11 items-center">{article.tools[0].label}</Link>
              ) : null}
            </div>
          ) : null}
          {article.context.length > 0 ? (
            <div className="mt-10 space-y-4">
              {article.context.map((paragraph) => (
                <p key={paragraph} className="max-w-[65ch] text-base leading-relaxed text-sand">{paragraph}</p>
              ))}
            </div>
          ) : null}
        </section>

        <section aria-labelledby="steps-title">
          <h2 id="steps-title" className="site-heading-lg">Co máte udělat</h2>
          <ol className="rows mt-7">
            {article.steps.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[1.75rem_minmax(0,1fr)] py-5">
                <span className="text-[1.0625rem] font-medium tabular-nums leading-snug text-gold" aria-hidden="true">{index + 1}.</span>
                <div>
                  <h3 className="text-[1.0625rem] leading-snug">{step.title}</h3>
                  <p className="mt-1.5 max-w-[65ch] text-base leading-relaxed text-sand">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="risks-title">
          <h2 id="risks-title" className="site-heading-lg">Na co si dát pozor</h2>
          <ul className="rows mt-7">
            {article.risks.map((risk) => (
              <li key={risk.title} className="py-5">
                <h3 className="text-[1.0625rem] leading-snug">{risk.title}</h3>
                <p className="mt-1.5 max-w-[65ch] text-base leading-relaxed text-sand">{risk.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {article.escalation ? <EscalationNotice text={article.escalation} /> : null}

        {article.faq?.length ? (
          <section aria-labelledby="faq-title">
            <h2 id="faq-title" className="site-heading-lg mb-7">Časté otázky</h2>
            <FaqFolds items={article.faq.map((item) => ({ question: item.q, answer: item.a }))} />
          </section>
        ) : null}

        <section aria-labelledby="next-title">
          <h2 id="next-title" className="site-heading-lg">Vytvořit dokument nebo pokračovat</h2>
          <div className="mt-7 grid gap-10 sm:grid-cols-2">
            <LinkList eyebrow="Dokumenty" items={article.documents} />
            <LinkList eyebrow="Nástroje zdarma" items={article.tools} />
          </div>
          <div className="mt-10">
            <LinkList eyebrow="Související" items={article.related} />
          </div>
        </section>

        <OfficialSourceList sources={article.sources} />

        <div className="space-y-6">
          <p className="text-sm text-sand-dim">
            Autor: <span className="text-sand">{CONTENT_AUTHOR.name}</span>, {CONTENT_AUTHOR.jobTitle}
          </p>
          <PortalDisclaimer />
        </div>
      </article>
    </PortalShell>
  );
}
