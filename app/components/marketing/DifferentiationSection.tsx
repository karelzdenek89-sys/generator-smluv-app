import Link from 'next/link';
import { DIFFERENTIATION_COMPARISON } from '@/lib/marketing/differentiation';

export default function DifferentiationSection() {
  const { generic, ours } = DIFFERENTIATION_COMPARISON;

  return (
    <section aria-labelledby="proc-smlouvahned-heading" className="mt-12">
      <h2 id="proc-smlouvahned-heading" className="text-base">Rozdíl proti vzoru z internetu</h2>
      <table className="mt-3 w-full text-left text-sm" aria-labelledby="proc-smlouvahned-heading">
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
        SmlouvaHned neposuzuje konkrétní případ. U sporu nebo nestandardní situace se obraťte na advokáta.{' '}
        <Link href="/o-projektu" className="link-gold-elegant">Rozsah služby</Link>{' '}
        <a href="https://www.cak.cz" target="_blank" rel="noopener noreferrer" className="link-gold-elegant ml-3">Seznam ČAK</a>
      </p>
    </section>
  );
}
