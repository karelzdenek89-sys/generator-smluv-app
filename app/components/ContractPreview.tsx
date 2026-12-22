'use client';

import type { ContractPreviewLabels } from '@/lib/i18n/lease-preview';

interface Section {
  title: string;
  body: string[];
}

interface ContractPreviewProps {
  sections: Section[];
  title: string;
  previewCount?: number;
  labels?: ContractPreviewLabels;
  dateLocale?: string;
}

const DEFAULT_LABELS: ContractPreviewLabels = {
  kicker: 'Náhled výstupu',
  intro: 'Průběžný náhled struktury dokumentu podle zadaných údajů.',
  footer:
    'Zobrazen je orientační náhled struktury dokumentu. Finální výstup se sestaví podle vyplněných údajů.',
};

export default function ContractPreview({
  sections,
  title,
  previewCount = 3,
  labels,
  dateLocale = 'cs-CZ',
}: ContractPreviewProps) {
  if (!sections?.length) return null;

  const copy = labels ?? DEFAULT_LABELS;
  const visibleSections = sections.slice(0, previewCount);
  const today = new Date().toLocaleDateString(dateLocale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <section>
      <h3 className="text-lg leading-snug">{copy.kicker}</h3>
      <p className="mt-1 text-sm leading-6 text-sand-dim">{copy.intro}</p>

      <div className="mt-4 rounded-lg bg-cream p-6 text-navy-ink">
        <div className="flex items-baseline justify-between gap-4 text-xs">
          <span>SmlouvaHned.cz</span>
          <span className="tabular-nums">{today}</span>
        </div>
        <p className="mt-3 font-[family-name:var(--font-display-stack)] text-2xl leading-tight">{title}</p>

        <div className="mt-6 space-y-6">
          {visibleSections.map((section) => (
            <div key={section.title}>
              <p className="border-b border-navy-ink/20 pb-2 text-sm font-semibold">{section.title}</p>
              <div className="mt-3 space-y-2">
                {section.body.slice(0, 5).map((line, index) => {
                  const text = String(line ?? '').trim();
                  if (!text) return null;

                  return (
                    <p key={`${section.title}-${index}`} className="break-words text-sm leading-6">{text}</p>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm leading-6 text-sand-dim">{copy.footer}</p>
    </section>
  );
}
