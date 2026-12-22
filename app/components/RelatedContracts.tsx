import Link from 'next/link';
import { getRelatedLinks, type ClusterKey } from '@/lib/internal-links';

type Props = {
  currentHref: string;
  cluster: ClusterKey;
  limit?: number;
  title?: string;
  intro?: string;
};

export default function RelatedContracts({
  currentHref,
  cluster,
  limit = 4,
  title = 'Související smlouvy a průvodci',
  intro = 'Mohlo by vás zajímat — další vzory smluv, které řeší podobnou situaci.',
}: Props) {
  const links = getRelatedLinks(currentHref, cluster, limit);
  if (links.length === 0) return null;

  return (
    <section className="site-frame py-16">
      <div className="max-w-5xl">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-sand">{intro}</p>
      <ul className="rows mt-8">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="group block py-4">
              <span className="block text-base font-medium text-cream transition-colors group-hover:text-gold-light">
                {link.label}
              </span>
              {link.description ? (
                <span className="mt-1 block max-w-[65ch] text-sm leading-relaxed text-sand-dim">
                  {link.description}
                </span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
      </div>
    </section>
  );
}
