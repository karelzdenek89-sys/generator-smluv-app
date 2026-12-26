import type { Metadata } from 'next';
import Link from 'next/link';
import RequestCaseLinkForm from './RequestCaseLinkForm';

export const metadata: Metadata = {
  title: 'Návratový odkaz k zakázce',
  description: 'Nechte si poslat návratový odkaz ke své zakázce na e-mail z objednávky. Bez hesla a bez registrace; odkaz platí 30 dní a lze jej kdykoli zneplatnit.',
  robots: { index: false, follow: true },
};

export default function RequestCaseLinkPage() {
  return (
    <main className="site-page">
      <div className="site-frame py-16 sm:py-20">
        <div className="max-w-xl">
          <nav className="mb-8 text-sm text-sand-dim" aria-label="Drobečková navigace">
            <Link href="/zakazka" className="inline-flex min-h-11 items-center transition-colors hover:text-gold-light">Řeším zakázku</Link>
            <span className="mx-2" aria-hidden="true">/</span>
            <span>Návratový odkaz</span>
          </nav>
          <h1 className="site-heading-lg">Poslat návratový odkaz</h1>
          <p className="site-body mt-4">
            Zadejte e-mail, na který přišlo potvrzení objednávky. Pokud k němu vedeme zakázky, pošleme vám odkazy ke všem.
            Odkaz platí 30 dní a je určený jen vám.
          </p>
          <RequestCaseLinkForm />
          <p className="mt-8 text-sm leading-relaxed text-sand-dim">
            Zakázku zatím nemáte? Založíte ji po zaplacení smlouvy o dílo — <Link href="/zakazka" className="link-gold-elegant">jak to funguje</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}
