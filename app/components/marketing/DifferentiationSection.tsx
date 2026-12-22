import Link from 'next/link';
import {
  DIFFERENTIATION_COMPARISON,
  DIFFERENTIATION_PILLARS,
} from '@/lib/marketing/differentiation';

export default function DifferentiationSection() {
  const { generic, ours } = DIFFERENTIATION_COMPARISON;

  return (
    <section aria-labelledby="proc-smlouvahned-heading">
      <h2 id="proc-smlouvahned-heading" className="site-heading-lg max-w-[22ch]">
        Víte, co je v dokumentu a z čeho to vychází
      </h2>
      <p className="mt-4 max-w-[60ch] text-sand">
        Formulář skládá dokument z vašich údajů. Nehodnotí váš konkrétní případ.
      </p>

      <dl className="mt-8 grid gap-x-12 gap-y-6 sm:grid-cols-2">
        {DIFFERENTIATION_PILLARS.map((item) => (
          <div key={item.title}>
            <dt className="font-medium text-cream">{item.title}</dt>
            <dd className="mt-1 text-sm text-sand">{item.desc}</dd>
          </div>
        ))}
      </dl>

      <table className="mt-10 w-full text-left text-sm">
        <caption className="mb-3 text-left font-medium text-cream">Čím se to liší od vzoru z internetu</caption>
        <thead>
          <tr className="border-b border-gold/30 text-sand-dim">
            <th scope="col" className="w-1/2 py-2 pr-4 font-medium">{generic.label}</th>
            <th scope="col" className="py-2 font-medium">{ours.label}</th>
          </tr>
        </thead>
        <tbody>
          {generic.lines.map((line, index) => (
            <tr key={line} className="border-b border-gold/15 align-top">
              <td className="py-3 pr-4 text-sand">{line}</td>
              <td className="py-3 text-cream">{ours.lines[index]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-8 max-w-[68ch] text-sm text-sand">
        Pokud už probíhá spor, situace je nestandardní nebo potřebujete posoudit konkrétní riziko, obraťte se na advokáta.{' '}
        <Link href="/o-projektu" className="link-gold-elegant">Rozsah služby</Link>{' '}
        <a href="https://www.cak.cz" target="_blank" rel="noopener noreferrer" className="link-gold-elegant ml-3">Seznam ČAK</a>
      </p>
    </section>
  );
}
