import Link from 'next/link';
import {
  LEASE_CS_GUIDE_LINKS,
  LEASE_CS_SEO_SECTIONS,
} from '@/lib/seo/lease-builder-seo';

/**
 * Supplementary SEO content for /najem only. It stays in the document for crawlers
 * and readers, but remains collapsed by default so a buyer can reach the form quickly.
 */
export default function LeaseBuilderSeoSection() {
  return (
    <details aria-label="Průvodce nájemní smlouvou" className="fold">
      <summary>
        <span>
          <span className="fold__title">Co by měla nájemní smlouva řešit</span>
          <span className="fold__hint">Kauce, předání bytu, doba nájmu, výpověď a nejčastější chyby.</span>
        </span>
      </summary>

      <section className="fold__body" aria-labelledby="lease-guide-heading">
        <h2 id="lease-guide-heading" className="site-heading-lg">
          Co by měla nájemní smlouva řešit
        </h2>
        <p className="site-body mt-4 max-w-[65ch]">
          Níže shrnujeme témata, která v běžném pronájmu bytu nebo domu nejčastěji řešíte.
          Nejde o individuální právní poradenství — u nestandardních situací je vhodné obrátit
          se na advokáta.
        </p>

        <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-2">
          {LEASE_CS_SEO_SECTIONS.map((section) => (
            <article key={section.id} id={section.id} className="scroll-mt-24">
              <h3 className="text-lg">{section.title}</h3>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 48)} className="mt-3 max-w-[65ch] text-base leading-7 text-sand">
                  {paragraph}
                </p>
              ))}
              {section.links?.map((link) => (
                <p key={link.href} className="mt-2">
                  <Link href={link.href} className="link-gold-elegant inline-flex min-h-11 items-center">
                    {link.label}
                  </Link>
                </p>
              ))}
            </article>
          ))}
        </div>

        <h3 className="mt-12 text-lg">Související průvodce</h3>
        <ul className="rows mt-4 max-w-3xl">
          {LEASE_CS_GUIDE_LINKS.map((item) => (
            <li key={item.href}>
              <Link href={item.href} className="flex min-h-12 items-center py-2 text-base text-cream transition-colors hover:text-gold-light">
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </details>
  );
}
