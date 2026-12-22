import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ArticlePageLayout from '@/app/components/blog/ArticlePageLayout';

export const metadata = blogArticlePageMetadata('prepis-auta-online-portal-dopravy-2026');

export default function PrepisAutaOnlinePortalDopravy2026Page() {
  return (
    <ArticlePageLayout
      category="Vozidla"
      readTime="8 min"
      dateTime="2026-06-13"
      dateLabel="13. června 2026"
      breadcrumbLabel="Přepis auta online 2026"
      slug="prepis-auta-online-portal-dopravy-2026"
      title="Přepis auta online přes Portál dopravy 2026: co připravit před prodejem"
      intro="Portál dopravy umožňuje část administrativy kolem vozidla vyřídit digitálně. Pro běžný prodej auta ale online formulář nenahrazuje kupní smlouvu, předávací protokol ani jasné předání dokladů. Tento průvodce shrnuje, co připravit před prodejem, aby převod proběhl bez zbytečných komplikací."
      toc={[
        { href: '#co-online', label: 'Co lze řešit online přes Portál dopravy' },
        { href: '#lhuta-podklady', label: 'Lhůta 10 pracovních dnů a podklady' },
        { href: '#proc-nestaci', label: 'Proč nestačí jen online formulář' },
        { href: '#plna-moc', label: 'Kdy připravit plnou moc' },
        { href: '#oficialni-zdroje', label: 'Oficiální zdroje' },
      ]}
      primaryAction={{
        title: 'Prodáváte nebo kupujete vozidlo?',
        body: 'Začněte kupní smlouvou s VIN, stavem tachometru a popisem známých vad — teprve na ni navazuje předání a přepis.',
        buttonLabel: 'Vytvořit kupní smlouvu na auto',
        href: '/auto',
      }}
      trustBox={{
        generatorSuitable:
          'Běžný prodej osobního vozidla mezi fyzickými osobami, kde chcete mít kupní smlouvu, předávací protokol a přehled dokladů připravené předem.',
        lawyerSuitable:
          'Spory o vlastnictví, zatížené vozidlo, neuhrazené poplatky, prodej právnické osoby nebo přeshraniční převod.',
      }}
      finalAction={{
        title: 'Prodáváte vozidlo a potřebujete plnou moc k přepisu?',
        body: 'Speciální plná moc pro zastoupení u registru vozidel — s VIN, RZ a rozsahem oprávnění.',
        buttonLabel: 'Vytvořit plnou moc',
        href: '/plna-moc',
      }}
      relatedLinks={[
        { href: '/auto', label: 'Kupní smlouva na vozidlo' },
        { href: '/blog/kupni-smlouva-na-auto-2026', label: 'Kupní smlouva na auto 2026' },
        { href: '/blog/prepis-vozidla-2026', label: 'Přepis vozidla po smlouvě' },
        { href: '/blog/predani-vozidla-kupujicimu-2026', label: 'Předání vozidla kupujícímu' },
        { href: '/blog/doklady-pri-prodeji-auta-2026', label: 'Doklady při prodeji auta' },
        { href: '/blog/expat/car-registration-online-portal-dopravy-2026-guide-en', label: 'English guide (expats)' },
        { href: '/blog/expat/car-registration-online-portal-dopravy-2026-guide-ua', label: 'Гід українською' },
      ]}
    >
      <section id="co-online">
        <h2>
          1. Co lze řešit online přes Portál dopravy
        </h2>
        <p>
          Portál dopravy (portál občana v agendě dopravy) umožňuje podat žádost o zápis změny
          vlastníka nebo provozovatele vozidla, ověřit stav registrace a v některých situacích
          zjednodušit komunikaci s registrem vozidel. Pro fyzické osoby s bankovní identitou
          nebo datovou schránkou je cesta výrazně rychlejší než osobní návštěva úřadu.
        </p>
        <p>
          Online podání ale předpokládá, že máte připravené podklady ze smlouvy — zejména údaje
          o prodávajícím, kupujícím, vozidle (VIN, RZ) a datu převodu. Bez nich formulář
          nevyplníte správně.
        </p>
      </section>
      <section id="lhuta-podklady">
        <h2>
          2. Lhůta 10 pracovních dnů a podklady
        </h2>
        <p>
          Dosavadní a nový vlastník podávají společnou žádost do 10 pracovních dnů od převodu
          vlastnického práva (§ 8 zákona č. 56/2001 Sb.). V praxi jde o den podpisu kupní smlouvy nebo
          jiný sjednaný okamžik převodu — podle toho, co je ve smlouvě uvedeno.
        </p>
        <ul>
          {[
            'kupní smlouva nebo jiný doklad o nabytí vozidla',
            'osvědčení o registraci vozidla (malý technický průkaz) a technický průkaz, byl-li vydán',
            'osobní doklady prodávajícího a kupujícího',
            'potvrzení o převzetí vozidla a dokladů (doporučeno)',
            'plná moc, pokud za stranu jedná zástupce',
          ].map((item) => (
            <li key={item}>
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section id="proc-nestaci">
        <h2>
          3. Proč nestačí jen online formulář
        </h2>
        <p>
          Online žádost řeší registraci u úřadu, ne vztah mezi prodávajícím a kupujícím. Kupní
          smlouva stanoví cenu, stav vozidla, známé vady a okamžik převodu. Předávací protokol
          zachytí stav tachometru, předané klíče, doklady k vozidlu a případné nedostatky při
          předání.
        </p>
        <p>
          Bez těchto dokumentů je obtížné prokázat, co strany skutečně sjednaly — zejména pokud
          později vznikne spor o stav vozu, chybějící doklady nebo neuhrazenou kupní cenu.
        </p>
      </section>
      <section id="plna-moc">
        <h2>
          4. Kdy připravit plnou moc
        </h2>
        <p>
          Plná moc se hodí, když kupující nebo prodávající nemůže osobně vyřídit přepis — typicky
          při prodeji na dálku, zastoupení rodinným příslušníkem nebo u cizinců bez znalosti
          české administrativy. Plná moc by měla být co nejpřesnější: konkrétní vozidlo (VIN,
          RZ), rozsah oprávnění a doba platnosti.
        </p>
        <p>
          Obyčejná plná moc nestačí. Musí mít úředně ověřený podpis zmocnitele (Czech POINT, notář),
          být zapsána v informačním systému oprávnění k zastupování, nebo být podepsána elektronicky
          způsobem, který zákon uznává za vlastnoruční podpis vůči státu (§ 8 odst. 8 zákona č. 56/2001 Sb.).
        </p>
      </section>
      <section id="oficialni-zdroje">
        <h2>5. Oficiální zdroje</h2>
        <ul>
          <li>
            <a
              href="https://portal.gov.cz"
              rel="noopener noreferrer"
              target="_blank"
            >
              Portál občana (Portál dopravy)
            </a>
          </li>
          <li>
            <a
              href="https://www.mdcr.cz"
              rel="noopener noreferrer"
              target="_blank"
            >
              Ministerstvo dopravy ČR
            </a>
          </li>
          <li>
            <a
              href="https://www.zakonyprolidi.cz/cs/2000-56"
              rel="noopener noreferrer"
              target="_blank"
            >
              Zákon o podmínkách provozu vozidel na pozemních komunikacích
            </a>
          </li>
        </ul>
      </section>
    </ArticlePageLayout>
  );
}
