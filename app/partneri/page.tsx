import type { Metadata } from 'next';
import Link from 'next/link';
import { CONTRACT_TYPES } from '@/lib/checkout-validation';
import { FOREIGN_LOCALES } from '@/lib/i18n/locales';
import PortalShell, { PortalSection, PortalStack } from '@/app/components/portal/PortalShell';
import { SITE_URL } from '@/lib/seo/site';

const canonicalUrl = `${SITE_URL}/partneri`;
const supportedLanguageCount = 1 + FOREIGN_LOCALES.length;

export const metadata: Metadata = {
  title: 'Partnerství se SmlouvaHned',
  description: 'Relevantní doporučení služeb po dokončení právní transakce, s měřitelným výkonem, transparentním řazením a důslednou minimalizací osobních údajů.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title: 'Partnerství se SmlouvaHned',
    description: 'Oslovte zákazníka ve chvíli, kdy skutečně řeší konkrétní transakci.',
    url: canonicalUrl,
    siteName: 'SmlouvaHned',
    type: 'website',
    locale: 'cs_CZ',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Partnerství se SmlouvaHned' }],
  },
};

const verticals = [
  ['Auta', 'Kupní smlouvy a další kroky kupujícího nebo prodávajícího.'],
  ['Nájem', 'Kontext nájemce a pronajímatele zůstává oddělený.'],
  ['Stavební zakázky', 'Smlouva o dílo, rozpočet a navazující agenda objednatele či zhotovitele.'],
  ['Podnikání', 'Spolupráce, služby, fakturace a elektronické podepisování.'],
  ['Zaměstnávání', 'Pracovní smlouvy a DPP s rozlišením zaměstnavatele a zaměstnance.'],
] as const;

const models = [
  {
    title: 'Affiliate doporučení',
    flow: 'SmlouvaHned → relevantní nabídka → partner',
    text: 'Uživatel přejde sám. Obsah smlouvy ani kontaktní údaje se do odkazu nepřidávají.',
  },
  {
    title: 'Qualified lead',
    flow: 'Žádost o kontakt → konkrétní souhlas → partner',
    text: 'Předání proběhne jen po jasné akci uživatele, pro uvedený účel a s přesným seznamem polí.',
  },
  {
    title: 'Integrovaná služba',
    flow: 'SmlouvaHned ↔ partner API',
    text: 'Serverová integrace s vlastním allowlistem, autentizací, idempotencí a odděleným chybovým režimem.',
  },
] as const;

export default function PartneriPage() {
  return (
    <PortalShell
      crumbs={[{ label: 'SmlouvaHned', href: '/' }, { label: 'Partnerství', href: '/partneri' }]}
      crumbSchema={false}
      title="Oslovte zákazníka ve chvíli, kdy skutečně řeší konkrétní transakci"
      lead="Navazující službu zobrazujeme až po dokončeném nákupu a jen tehdy, když je pro daný typ transakce a roli uživatele relevantní."
      action={
        <>
          <Link href="/kontakt" className="site-button-primary">Navrhnout spolupráci</Link>
          <a href="#jak-to-funguje" className="link-gold-elegant inline-flex min-h-11 items-center">Jak partnerství funguje</a>
        </>
      }
    >
      <PortalStack>
        <PortalSection id="transakce" title="Transakční vertikály">
          <dl className="rows">
            {verticals.map(([title, text]) => (
              <div key={title} className="grid gap-x-10 gap-y-1 py-5 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
                <dt className="text-[1.0625rem] font-medium leading-snug text-cream">{title}</dt>
                <dd className="max-w-[65ch] text-base leading-relaxed text-sand">{text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 max-w-[70ch] text-sm leading-relaxed text-sand-dim">
            Produkt vede {CONTRACT_TYPES.length} typů dokumentů a {supportedLanguageCount} jazyky rozhraní: češtinu, angličtinu a ukrajinštinu.
            Údaje se odvozují z aktuální konfigurace; neuvádíme neověřené počty návštěv ani zákazníků.
          </p>
        </PortalSection>

        <PortalSection id="jak-to-funguje" title="Jak partnerství funguje">
          <ul className="rows">
            {models.map((model) => (
              <li key={model.title} className="grid gap-x-10 gap-y-2 py-6 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
                <h3 className="text-[1.0625rem] leading-snug">{model.title}</h3>
                <div className="max-w-[65ch] text-base leading-relaxed">
                  <p className="text-cream">{model.flow}</p>
                  <p className="mt-1 text-sand">{model.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </PortalSection>

        <PortalSection id="ochrana-dat" title="Kvalitní kontext bez bezhlavého sdílení dat">
          <div className="max-w-[65ch] space-y-4 text-base leading-relaxed text-sand">
            <p>
              Obsah smluv ani osobní údaje nejsou partnerům automaticky poskytovány. Eligibility pracuje s minimalizovanými kategoriemi, jako je typ dokumentu, role, pásmo hodnoty, jazyk, monetizační režim a ověřené dokončení dokumentu.
            </p>
            <p>
              Kontaktní údaje lze předat pouze v samostatném flow, kde uživatel vidí konkrétního příjemce, účel, přesný rozsah údajů a další postup.
            </p>
          </div>
        </PortalSection>

        <PortalSection id="navrhnout" title="Máte přirozeně navazující službu?" lead="Společně ověříme relevanci, podporovaný trh, technický model, měření, disclosure a bezpečné vypnutí nabídky.">
          <Link href="/kontakt" className="site-button-secondary">Navrhnout spolupráci</Link>
        </PortalSection>
      </PortalStack>
    </PortalShell>
  );
}
