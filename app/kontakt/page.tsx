import type { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '@/app/components/ContactForm';
import PortalShell, { FaqFolds, PortalStack } from '@/app/components/portal/PortalShell';
import { SITE_URL } from '@/lib/seo/site';

const canonicalUrl = `${SITE_URL}/kontakt`;

export const metadata: Metadata = {
  title: 'Kontakt',
  description:
    'Dotazy k objednávce, fakturaci nebo technickému výstupu dokumentu. SmlouvaHned neposkytuje individuální právní poradenství.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title: 'Kontakt',
    description:
      'Kontakt pro dotazy k objednávce, fakturaci, reklamaci nebo technickému zpřístupnění dokumentu.',
    url: canonicalUrl,
    siteName: 'SmlouvaHned',
    type: 'website',
    locale: 'cs_CZ',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'SmlouvaHned - kontakt' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Kontakt | SmlouvaHned',
    description: 'Kontakt pro objednávky, fakturaci, reklamace a technickou podporu.',
    images: ['/og-image.png'],
  },
};

const CONTACT_FAQ = [
  {
    question: 'Nenašel jsem odkaz ke stažení dokumentu',
    answer: 'Zkontrolujte e-mail včetně složky spam. Pokud odkaz nenajdete, pošlete nám identifikaci objednávky nebo potvrzení o platbě na info@smlouvahned.cz.',
  },
  {
    question: 'Potřebuji v dokumentu opravit chybu',
    answer: 'Pošlete nám popis problému a identifikaci objednávky. Pokud jde o technický problém nebo nesoulad se zadanými údaji, navrhneme další postup v rámci reklamace nebo technické podpory.',
  },
  {
    question: 'Nestihl jsem stáhnout dokument v době dostupnosti odkazu',
    answer: 'Kontaktujte nás e-mailem s identifikací objednávky. Prověříme, zda je možné odkaz znovu zpřístupnit.',
  },
  {
    question: 'Potřebuji smlouvu, která není v nabídce',
    answer: 'Můžete nám poslat podnět na e-mail. Nabídku průběžně rozšiřujeme, ale nemůžeme slíbit zařazení každého typu dokumentu.',
  },
];

export default function KontaktPage() {
  return (
    <PortalShell
      crumbs={[{ label: 'SmlouvaHned', href: '/' }, { label: 'Kontakt', href: '/kontakt' }]}
      crumbSchema={false}
      title="Kontakt"
      lead="Máte dotaz k objednávce, fakturaci, reklamaci nebo technickému zpřístupnění dokumentu? Napište nám, odpovídáme zpravidla do 2 pracovních dnů."
    >
      <PortalStack>
        <div className="grid grid-cols-1 gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <ContactForm />

          <div className="space-y-8">
            <section aria-labelledby="contact-email-title">
              <h2 id="contact-email-title" className="text-xl">Přímo e-mailem</h2>
              <a href="mailto:info@smlouvahned.cz" className="link-gold-elegant mt-1 inline-flex min-h-11 items-center [overflow-wrap:anywhere] text-lg">info@smlouvahned.cz</a>
              <p className="text-base leading-relaxed text-sand">Objednávky, reklamace, technická podpora. Obvykle do 2 pracovních dnů, Po–Pá.</p>
              <Link href="/partneri" className="link-gold-elegant inline-flex min-h-11 items-center">Možnosti partnerství se SmlouvaHned</Link>
            </section>
            <p className="border-t border-gold/15 pt-6 text-sm leading-relaxed text-sand-dim">
              <strong className="font-medium text-sand">Upozornění:</strong>{' '}
              SmlouvaHned neposkytuje individuální právní poradenství. Nemůžeme proto posuzovat vhodnost dokumentu pro vaši
              konkrétní situaci ani doporučovat právní postup. U složitých nebo sporných případů doporučujeme obrátit se na
              advokáta.
            </p>
          </div>
        </div>

        <section aria-labelledby="contact-faq-title">
          <h2 id="contact-faq-title" className="site-heading-lg mb-7">Nejčastější dotazy</h2>
          <FaqFolds items={CONTACT_FAQ} />
        </section>
      </PortalStack>
    </PortalShell>
  );
}

