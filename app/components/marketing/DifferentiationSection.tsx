import Link from 'next/link';
import {
  DIFFERENTIATION_COMPARISON,
  DIFFERENTIATION_PILLARS,
} from '@/lib/marketing/differentiation';

const CARD_LABELS = ['V dokumentu', 'Při vyplňování', 'Podle situace', 'Před platbou'] as const;

export default function DifferentiationSection() {
  const { generic, ours } = DIFFERENTIATION_COMPARISON;

  return (
    <section className="pt-20 md:pt-24" aria-labelledby="proc-smlouvahned-heading">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] lg:items-end">
        <div>
          <p className="site-kicker mb-2">Jak dokument vzniká</p>
          <h2
            id="proc-smlouvahned-heading"
            className="max-w-3xl font-serif text-4xl font-semibold leading-tight text-[#f2e7c8] md:text-5xl"
          >
            Víte, co je v dokumentu — a z čeho to vychází.
          </h2>
        </div>
        <p className="max-w-2xl text-base leading-7 text-slate-400 lg:justify-self-end">
          Formulář skládá dokument z vašich údajů. Nehodnotí váš konkrétní případ.
        </p>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DIFFERENTIATION_PILLARS.map((item, index) => (
          <article
            key={item.title}
            className="group relative overflow-hidden rounded-3xl border border-white/[0.08] lg-card p-5"
          >
            <div className="pointer-events-none absolute -right-5 -top-8 font-serif text-[110px] font-semibold leading-none text-white/[0.025]" aria-hidden="true">
              {item.icon}
            </div>
            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <span className="lg-chip px-3 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-slate-200">
                  {CARD_LABELS[index]}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-slate-400">0{index + 1}</span>
              </div>
              <h3 className="mt-5 font-serif text-lg font-semibold leading-snug text-white">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{item.desc}</p>
            </div>
          </article>
        ))}
      </div>

      <details className="lg-card group mt-6 rounded-2xl px-5 py-4 open:pb-5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-white">
          Čím se to liší od vzoru z internetu?
          <span className="shrink-0 text-[#c9a852]/60 transition-transform duration-200 group-open:rotate-45 group-open:text-[#c9a852]" aria-hidden="true">+</span>
        </summary>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-white/8 bg-white/[0.025] px-5 py-5">
          <p className="mb-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">{generic.label}</p>
          <div className="space-y-2">
            {generic.lines.map((line) => (
              <p key={line} className="flex gap-2 text-xs leading-5 text-slate-400">
                <span aria-hidden="true">—</span><span>{line}</span>
              </p>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#c9a852]/22 bg-[#c9a852]/[0.055] px-5 py-5">
          <p className="mb-3 text-[10px] font-black uppercase tracking-[0.18em] text-[#d8bd73]">{ours.label}</p>
          <div className="space-y-2">
            {ours.lines.map((line) => (
              <p key={line} className="flex gap-2 text-xs leading-5 text-slate-300">
                <span className="text-[#d8bd73]" aria-hidden="true">✓</span><span>{line}</span>
              </p>
            ))}
          </div>
        </div>
      </div>

      </details>

      <aside className="mt-3 flex flex-col gap-4 rounded-2xl border border-white/8 lg-card px-5 py-5 md:flex-row md:items-center md:justify-between md:px-6">
        <div>
          <p className="text-sm font-semibold text-white">Kdy už je lepší advokát</p>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-400">
            Pokud už probíhá spor, situace je nestandardní nebo potřebujete individuální posouzení konkrétního rizika.
          </p>
        </div>
        <div className="flex shrink-0 gap-4 text-sm">
          <Link href="/o-projektu" className="font-semibold text-[#d8bd73] hover:text-white">Rozsah služby →</Link>
          <a href="https://www.cak.cz" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white">Seznam ČAK</a>
        </div>
      </aside>
    </section>
  );
}
