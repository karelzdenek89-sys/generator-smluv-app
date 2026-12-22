import type { Metadata } from 'next';
import { getLegalHreflangLanguages } from '@/lib/i18n/expat-hreflang';
import { CHECKOUT_PRIVACY_VERSION } from '@/lib/checkout-authorization';
import { SITE_URL } from '@/lib/seo/site';
import LegalLayout, {
  legalHeading,
  legalNote,
  legalSection,
  type LegalTocItem,
} from '@/app/components/legal/LegalLayout';
import AnalyticsConsentSettings from '@/app/components/analytics/AnalyticsConsentSettings';
import { isGoogleAnalyticsConfigured } from '@/lib/google-analytics';

// Odstavce o Google Analytics 4 se zobrazí jen při nastaveném NEXT_PUBLIC_GA_MEASUREMENT_ID.
const googleAnalyticsEnabled = isGoogleAnalyticsConfigured();

const canonicalUrl = `${SITE_URL}/gdpr`;

export const metadata: Metadata = {
  title: 'Ochrana osobních údajů (GDPR)',
  description: 'Zásady zpracování osobních údajů platformy SmlouvaHned.cz v souladu s GDPR (nařízení EU 2016/679) — jaké údaje zpracováváme, proč a jak dlouho.',
  alternates: {
    canonical: canonicalUrl,
    languages: getLegalHreflangLanguages('privacy'),
  },
  openGraph: {
    title: 'Ochrana osobních údajů (GDPR)',
    description: 'Jak SmlouvaHned.cz zpracovává osobní údaje při tvorbě a zpřístupnění smluvních dokumentů.',
    url: canonicalUrl,
    siteName: 'SmlouvaHned',
    type: 'website',
    locale: 'cs_CZ',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'SmlouvaHned - GDPR' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ochrana osobních údajů | SmlouvaHned',
    description: 'Zásady zpracování osobních údajů pro tvorbu dokumentů na SmlouvaHned.cz.',
    images: ['/og-image.png'],
  },
};

const TOC: readonly LegalTocItem[] = [
  { id: 'spravce', label: '1. Správce osobních údajů' },
  { id: 'zpracovavane-udaje', label: '2. Jaké osobní údaje zpracováváme a proč' },
  { id: 'prijemci', label: '3. Příjemci osobních údajů' },
  { id: 'predavani-mimo-ehp', label: '4. Předávání údajů mimo EHP' },
  { id: 'vase-prava', label: '5. Vaše práva' },
  { id: 'cookies', label: '6. Cookies a analytika' },
  { id: 'zabezpeceni', label: '7. Zabezpečení údajů' },
  { id: 'stiznost', label: '8. Právo podat stížnost' },
];

export default function GdprPage() {
  return (
    <LegalLayout
      title="Ochrana osobních údajů"
      version={`Verze ${CHECKOUT_PRIVACY_VERSION} • Dle nařízení EU 2016/679 (GDPR)`}
      tocLabel="Obsah"
      toc={TOC}
      footerText="SmlouvaHned © 2026"
      homeHref="/"
      homeLabel="Zpět na úvodní stránku"
    >
      <section id="spravce" className={legalSection}>
        <h2 className={legalHeading}>
          1. Správce osobních údajů
        </h2>
        <p>
          Správcem osobních údajů je fyzická osoba — podnikatel provozující platformu SmlouvaHned.cz (dále jen „Správce“):
        </p>
        <div className="mt-4 [&>p]:!mt-1">
          <p><strong>Karel Zdeněk</strong>, fyzická osoba — podnikatel</p>
          <p>IČO: 23660295</p>
          <p>Místo podnikání: Plzeňská 189, 345 61 Staňkov</p>
          <p>Kontaktní e-mail: <a href="mailto:info@smlouvahned.cz" className="link-gold-elegant">info@smlouvahned.cz</a></p>
          <p>Web: smlouvahned.cz</p>
        </div>
        <p className={legalNote}>
          Správce zpracovává osobní údaje v souladu s nařízením Evropského parlamentu a Rady (EU) 2016/679 (GDPR) a zákonem č. 110/2019 Sb., o zpracování osobních údajů.
        </p>
      </section>

      <section id="zpracovavane-udaje" className={legalSection}>
        <h2 className={legalHeading}>
          2. Jaké osobní údaje zpracováváme a proč
        </h2>
        <div>
          <div className="mt-8">
            <h3 className="text-base">Údaje zadané do formuláře smlouvy</h3>
            <p className="!mt-2">Jména, adresy, data narození, čísla OP a IČO smluvních stran, které do formuláře zadáte vy sami.</p>
            <p className="!mt-2">Pokud v Majitel365 zvolíte předvyplnění smlouvy o dílo, přijmeme druh práce, případně počet výplní otvorů a vámi potvrzenou cenu s údajem o DPH. Jméno, kontakt, adresu ani identifikátor nemovitosti takto nepřenášíme. Přenos nepropojuje účty. Údaje přečteme z dočasného úložiště karty prohlížeče a po načtení je z něj odstraníme. Náhled platí pět minut. Až po potvrzení se údaje stanou součástí rozepsané smlouvy, kterou lze v dané kartě obnovit do 30 minut od poslední změny.</p>
            <p className="!mt-2"><strong>Účel:</strong> Vygenerování standardizovaného smluvního dokumentu dle vašich zadaných dat.</p>
            <p className="!mt-2"><strong>Právní základ:</strong> Plnění smlouvy (čl. 6 odst. 1 písm. b) GDPR).</p>
            <p className="!mt-2"><strong>Doba uchování:</strong> U bezplatného experimentu nejvýše 24 hodin od vytvoření; e-mail pro tento tok nevyžadujeme. U placeného dokumentu 7–30 dní od zaplacení podle zakoupené varianty, případně 90 dní s doplňkem archivace. Poté jsou data automaticky smazána z dočasného úložiště.</p>
          </div>
          <div className="mt-8">
            <h3 className="text-base">E-mailová adresa</h3>
            <p className="!mt-2">E-mail pro doručení dokumentu zadává objednatel před přechodem k platbě.</p>
            <p className="!mt-2"><strong>Účel:</strong> Zaslání odkazu ke stažení, potvrzení objednávky a zabezpečeného přístupu do zákaznické zóny.</p>
            <p className="!mt-2"><strong>Právní základ:</strong> Plnění smlouvy + oprávněný zájem (čl. 6 odst. 1 písm. b) a f) GDPR).</p>
            <p className="!mt-2"><strong>Doba uchování:</strong> 7–30 dní od objednávky podle zakoupeného dokumentu, případně 90 dní s doplňkem archivace, poté automaticky smazáno.</p>
          </div>
          <div className="mt-8">
            <h3 className="text-base">Dobrovolný zákaznický účet</h3>
            <p className="!mt-2">Pokud si účet vytvoříte, zpracováváme uživatelské jméno, e-mail, volitelné zobrazované jméno, jednosměrný salted hash hesla, stav ověření e-mailu a bezpečnostní údaje relace. Heslo v čitelné ani vratně šifrované podobě neukládáme.</p>
            <p className="!mt-2"><strong>Účel:</strong> Přihlášení jménem/e-mailem a heslem, správa profilu a po ověření e-mailu propojení s dokumenty a případy vedenými pod stejnou adresou.</p>
            <p className="!mt-2"><strong>Právní základ:</strong> Plnění služby účtu na žádost uživatele (čl. 6 odst. 1 písm. b) GDPR) a oprávněný zájem na zabezpečení služby (čl. 6 odst. 1 písm. f) GDPR).</p>
            <p className="!mt-2"><strong>Doba uchování:</strong> Po dobu existence účtu. Relace platí nejvýše 14 dní, ověřovací token 24 hodin a token pro obnovu hesla 60 minut. Smazáním účtu se odstraní profil, přihlašovací indexy a relace; zakoupené dokumenty a případy jsou samostatné záznamy s vlastní retenční dobou a nemažou se automaticky spolu s účtem.</p>
          </div>
          <div className="mt-8">
            <h3 className="text-base">Kontaktní formulář</h3>
            <p className="!mt-2">Jméno, e-mail, předmět a obsah zprávy, které odešlete na stránce Kontakt.</p>
            <p className="!mt-2"><strong>Účel:</strong> Vyřízení dotazu, reklamace nebo žádosti zákazníka.</p>
            <p className="!mt-2"><strong>Právní základ:</strong> Jednání o smlouvě, plnění smlouvy nebo oprávněný zájem na zákaznické podpoře (čl. 6 odst. 1 písm. b) a f) GDPR).</p>
            <p className="!mt-2"><strong>Doba uchování:</strong> Po dobu vyřízení požadavku, nejdéle 12 měsíců od poslední komunikace; déle pouze vyžaduje-li to právní předpis nebo ochrana právních nároků.</p>
          </div>
          <div className="mt-8">
            <h3 className="text-base">Newsletter (tipy a novinky)</h3>
            <p className="!mt-2">
              Pouze pokud se v patičce webu výslovně přihlásíte, zaškrtnete souhlas a následně odběr potvrdíte odkazem zaslaným na uvedený e-mail (double opt-in).
            </p>
            <p className="!mt-2"><strong>Účel:</strong> Zasílání praktických tipů k dokumentům a informací o službě SmlouvaHned.</p>
            <p className="!mt-2"><strong>Právní základ:</strong> Souhlas (čl. 6 odst. 1 písm. a) GDPR).</p>
            <p className="!mt-2"><strong>Doba uchování:</strong> Do odvolání souhlasu nebo odhlášení z odběru (odkaz v každém e-mailu).</p>
          </div>
          <div className="mt-8">
            <h3 className="text-base">Moje zakázka (pokračování případu)</h3>
            <p className="!mt-2">
              Pouze pokud po zaplacení smlouvy o dílo zvolíte „Pokračovat jako zakázka“. Zakázka obsahuje váš e-mail z objednávky, název zakázky, vaši roli (objednatel/zhotovitel), termín, cenu a cenový režim ze smlouvy, fázi, úkoly, poznámky, historii a údaje, které doplníte do navazujících dokumentů (např. jména stran, popis vad). Obsah smlouvy ani kontaktní údaje protistrany se do zakázky nekopírují.
            </p>
            <p className="!mt-2"><strong>Účel:</strong> Vedení průběhu zakázky, zasílání návratových odkazů a funkčních připomínek termínu (jen pokud je zapnete), tvorba navazujících dokumentů.</p>
            <p className="!mt-2"><strong>Právní základ:</strong> Plnění smlouvy (čl. 6 odst. 1 písm. b) GDPR); připomínky jsou funkční upozornění k vaší zakázce, nikoli obchodní sdělení.</p>
            <p className="!mt-2"><strong>Doba uchování:</strong> 12 měsíců od poslední změny zakázky; zakázka označená jako uzavřená 6 měsíců od uzavření (pevný termín, který další úpravy neprodlužují); rozpracovaný navazující dokument, který nebyl zaplacen, 30 dní od vytvoření — poté se už nezobrazuje a nejpozději následující den jej odstraní automatický denní úklid. Do zakázky se neukládá obsah smlouvy ani identifikátor platby; z navazujících dokumentů se uchovává jen to, co do nich sami zapíšete. Zakázku můžete kdykoli exportovat (JSON) nebo smazat přímo ve svém přehledu; návratové odkazy (platnost 30 dní) můžete kdykoli zneplatnit.</p>
          </div>
          <div className="mt-8">
            <h3 className="text-base">Poptávka navazující služby (commercial intent)</h3>
            <p className="!mt-2">
              Pouze pokud výslovně požádáte o kontakt konkrétním partnerem: kategorie služby, stručný popis, naléhavost, cenové pásmo, kraj a kontaktní údaje, které sami zvolíte ke sdílení. K poptávce se ukládá záznam souhlasu (partner, účel, sdílená pole, verze textu, čas udělení a odvolání).
            </p>
            <p className="!mt-2"><strong>Účel:</strong> Předání vaší poptávky vámi zvolenému partnerovi. Bez připraveného partnera zůstává poptávka uložená a nikam se nepředává.</p>
            <p className="!mt-2"><strong>Právní základ:</strong> Souhlas (čl. 6 odst. 1 písm. a) GDPR) udělený konkrétně pro daného partnera; lze kdykoli odvolat.</p>
            <p className="!mt-2"><strong>Doba uchování:</strong> 6 měsíců od vytvoření, poté automatický výmaz. Po odvolání souhlasu se kontaktní údaje z poptávky odstraní ihned.</p>
            <p className="!mt-2">Tato funkce je v současnosti neaktivní; zapne se až se schváleným partnerem a jeho vlastním textem souhlasu.</p>
          </div>
          <div className="mt-8">
            <h3 className="text-base">Bezplatné nástroje (checklisty, průvodci)</h3>
            <p className="!mt-2">Stav checklistu se ukládá pouze ve vašem prohlížeči (localStorage). Na server se neodesílá žádný obsah — pouze anonymní událost „nástroj zahájen / dokončen“, a to jen se souhlasem s produktovou analytikou.</p>
          </div>
          <div className="mt-8">
            <h3 className="text-base">Platební údaje</h3>
            <p className="!mt-2">Čísla platebních karet a bankovní údaje jsou zpracovávány výhradně platební bránou <strong>Stripe</strong> (Stripe, Inc., USA). Správce k nim nemá přístup.</p>
            <p className="!mt-2"><strong>Více o Stripe GDPR:</strong> <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" className="link-gold-elegant">stripe.com/privacy</a></p>
          </div>
        </div>
      </section>

      <section id="prijemci" className={legalSection}>
        <h2 className={legalHeading}>
          3. Příjemci osobních údajů
        </h2>
        <p>
          Osobní údaje mohou být předány těmto zpracovatelům:
        </p>
        <ul className="mt-4 list-disc space-y-3 pl-5 marker:text-gold">
          <li><strong>Stripe, Inc.</strong> — zpracování plateb. Zpracovatel dle čl. 28 GDPR, certifikace PCI DSS Level 1.</li>
          <li><strong>Upstash (Redis)</strong> — dočasné uložení dat formuláře po dobu generování a stažení dokumentu (7–30 dní podle zakoupeného dokumentu, případně 90 dní s doplňkem archivace).</li>
          <li><strong>Resend</strong> — transakční e-maily, doručení odkazu k dokumentu, přenos zpráv z kontaktního formuláře a rozesílání newsletteru potvrzeným odběratelům.</li>
          <li><strong>Upstash (Redis)</strong> — dočasná evidence nepotvrzeného newsletteru po dobu 24 hodin a evidence potvrzeného souhlasu po dobu odběru.</li>
          <li><strong>Upstash (Redis)</strong> — dobrovolný zákaznický účet: profil, jednosměrný hash hesla, stav ověření e-mailu a hashované bezpečnostní tokeny relací a obnovy hesla.</li>
          <li><strong>Upstash (Redis)</strong> — údaje zakázky (Moje zakázka) po dobu 12 měsíců od poslední změny (uzavřená zakázka 6 měsíců), hash návratových tokenů a plán připomínek; poptávky navazujících služeb po dobu 6 měsíců.</li>
          <li><strong>Stripe, Inc.</strong> — také platba za navazující dokument zakázky (99 Kč); Stripe obdrží váš e-mail a název dokumentu, nikoli jeho obsah.</li>
          <li><strong>Vercel</strong> — hosting platformy. Údaje jsou zpracovávány v rámci EHP nebo za odpovídajících záruk.</li>
          {googleAnalyticsEnabled ? (
            <li><strong>Google Ireland Limited / Google LLC</strong> — statistika návštěvnosti přes Google Analytics&nbsp;4, pouze po vašem souhlasu s&nbsp;analytikou.</li>
          ) : null}
        </ul>
        <p className={legalNote}>
          Navazující partner není příjemcem obsahu smlouvy ani kontaktních údajů automaticky. Nabídka se vybírá z minimalizovaných kategorií. Teprve vědomým kliknutím uživatel přejde na web konkrétního poskytovatele; případné předání kontaktních údajů vyžaduje samostatný, konkrétní souhlas pro daného partnera.
        </p>
        <p className={legalNote}>
          Správce neprodává osobní údaje třetím stranám. Marketingové e-maily (newsletter) zasíláme výhradně na základě
          dobrovolného souhlasu, který můžete kdykoli odvolat.
        </p>
      </section>

      <section id="predavani-mimo-ehp" className={legalSection}>
        <h2 className={legalHeading}>
          4. Předávání údajů mimo EHP
        </h2>
        <p>
          Stripe, Inc. a Resend sídlí v USA. Předávání je zabezpečeno prostřednictvím standardních smluvních doložek (SCC) schválených Evropskou komisí a doplňkových technických opatření. Upstash a Vercel umožňují volbu regionu EU (platí pro naše nasazení).
        </p>
        {googleAnalyticsEnabled ? (
          <p>
            Při souhlasu s&nbsp;analytikou mohou být údaje z&nbsp;Google Analytics&nbsp;4 předány společnosti Google LLC do USA.
            Google LLC je certifikována podle rámce EU–USA pro ochranu osobních údajů (Data Privacy Framework).
          </p>
        ) : null}
      </section>

      <section id="vase-prava" className={legalSection}>
        <h2 className={legalHeading}>
          5. Vaše práva
        </h2>
        <p>Jako subjekt údajů máte tato práva:</p>
        <dl className="rows mt-4">
          {[
            { title: 'Právo na přístup', desc: 'Máte právo vědět, jaké osobní údaje o vás zpracováváme.' },
            { title: 'Právo na opravu', desc: 'Máte právo na opravu nepřesných osobních údajů.' },
            { title: 'Právo na výmaz', desc: 'Máte právo požádat o smazání vašich údajů za podmínek čl. 17 GDPR.' },
            { title: 'Právo na omezení', desc: 'Máte právo požadovat omezení zpracování vašich údajů.' },
            { title: 'Právo na přenositelnost', desc: 'Máte právo obdržet vaše údaje ve strojově čitelném formátu.' },
            { title: 'Právo vznést námitku', desc: 'Máte právo vznést námitku proti zpracování na základě oprávněného zájmu.' },
          ].map(r => (
            <div key={r.title} className="py-3">
              <dt className="font-medium text-cream">{r.title}</dt>
              <dd>{r.desc}</dd>
            </div>
          ))}
        </dl>
        <p className={legalNote}>
          Práva uplatňujte na: <a href="mailto:info@smlouvahned.cz" className="link-gold-elegant">info@smlouvahned.cz</a>. Na vaši žádost odpovíme do 30 dnů.
        </p>
      </section>

      <section id="cookies" className={legalSection}>
        <h2 className={legalHeading}>
          6. Cookies a analytika
        </h2>
        <p>
          SmlouvaHned nepoužívá marketingové ani profilující cookies třetích stran. Pro základní fungování aplikace mohou být použity technicky nezbytné session cookies. Na webu není nasazena žádná behaviorální reklamní platforma (Facebook Pixel, Google Ads remarketing apod.).
        </p>
        <p>
          Pro anonymizovanou statistiku návštěvnosti používáme{' '}
          <strong>Vercel Web Analytics</strong> (agregované zobrazení stránek, bez
          identifikace konkrétní osoby). Vlastní produktové události (např. vstup do formuláře nebo klik na
          checkout) odesíláme pouze po vašem volitelném souhlasu a bez propojení s platební kartou; dokončené
          platby eviduje až server po potvrzení Stripe.
        </p>
        {googleAnalyticsEnabled ? (
          <p>
            Pouze pokud v&nbsp;liště cookies zvolíte „Přijmout analytiku“, načteme také{' '}
            <strong>Google Analytics&nbsp;4</strong> (Google Ireland Limited). Před souhlasem
            se skript Google vůbec nestahuje. Po souhlasu ukládá do prohlížeče cookies <code>_ga</code> a&nbsp;<code>_ga_*</code>{' '}
            (platnost až 2&nbsp;roky) a&nbsp;měří zobrazení stránek, zdroj návštěvy a&nbsp;základní údaje o&nbsp;zařízení. Slouží
            nám ke statistice návštěvnosti a&nbsp;k&nbsp;propojení s&nbsp;Google Search Console. Google signály, reklamní funkce ani
            personalizaci reklam nezapínáme. Na stránkách po zaplacení, ke stažení dokumentu a&nbsp;v&nbsp;zákaznickém účtu se
            Google Analytics nespouští. Souhlas můžete kdykoli odvolat odkazem „Nastavení cookies“ v&nbsp;patičce nebo níže;
            po odvolání měření zastavíme a&nbsp;cookies <code>_ga</code> z&nbsp;prohlížeče smažeme.
          </p>
        ) : null}
        <p>
          Bez ohledu na tuto volbu může server evidovat nezbytné agregované bezpečnostní a provozní signály
          odmítnutých nebo neplatných požadavků, aby bylo možné chránit checkout a odhalit jeho výpadek. Tyto
          signály neobsahují obsah formuláře ani kontaktní údaje a nezapočítávají se jako tržba či dokončení.
        </p>
        <p>
          Jen po tomto souhlasu uložíme pro vyhodnocení cesty k produktu do first-party session úložiště pouze
          kategorii prvního zdroje, veřejnou cestu stránky a případně slug článku. Záznam aktivně odstraníme po
          30 minutách; starší záznam navíc při každém čtení odmítneme a smažeme. Samotná atribuce neobsahuje
          UUID uživatele, obsah formuláře, VIN, jméno, e-mail, telefon ani adresu. Pokud ale následně vytvoříte
          dokument, server připojí kopii tohoto minimalizovaného atribučního údaje k zabezpečenému záznamu
          dokumentu, a proto může být po tuto dobu spojitelný s údaji objednávky: 24 hodin u bezplatného toku,
          7–30 dní u placeného dokumentu, případně 90 dní s doplňkem archivace. Syrový reportovací buffer
          obsahuje nejvýše 5 000 událostí a dashboard pracuje s posledními 30 dny. Affiliate partnerovi atribuci
          ani údaje objednávky nepředáváme.
        </p>
        <p>
          Odvolání souhlasu zastaví další browserové produktové události a nové atribuce a ihned smaže atribuci
          z aktuálního panelu prohlížeče. Neodstraňuje zpětně již přijaté serverové události ani atribuci
          připojenou k dříve vytvořenému dokumentu; serverové dokončení či stažení tohoto dříve atribuovaného
          dokumentu se proto může evidovat po dobu jeho dostupnosti. U těchto záznamů můžete uplatnit svá práva
          postupem v části 5.
        </p>
        <AnalyticsConsentSettings />
      </section>

      <section id="zabezpeceni" className={legalSection}>
        <h2 className={legalHeading}>
          7. Zabezpečení údajů
        </h2>
        <p>
          Veškerá komunikace je šifrována protokolem TLS (HTTPS). Data formulářů jsou ukládána v šifrovaném dočasném úložišti s automatickým výmazem po 7–30 dnech podle zakoupeného dokumentu, případně po 90 dnech s doplňkem archivace. Hesla účtů jsou ukládána pouze jako salted scrypt hash; bezpečnostní tokeny relací, ověření e-mailu a obnovy hesla jsou na serveru uloženy pouze v hashované podobě. Přístup k datům je omezen na technicky nezbytné osoby. Platební údaje nikdy neprocházejí našimi servery.
        </p>
      </section>

      <section id="stiznost" className={legalSection}>
        <h2 className={legalHeading}>
          8. Právo podat stížnost
        </h2>
        <p>
          Máte právo podat stížnost u dozorového úřadu — <strong>Úřad pro ochranu osobních údajů (ÚOOÚ)</strong>, se sídlem Pplk. Sochora 27, 170 00 Praha 7, <a href="https://www.uoou.cz" target="_blank" rel="noopener noreferrer" className="link-gold-elegant">www.uoou.cz</a>.
        </p>
      </section>
    </LegalLayout>
  );
}
