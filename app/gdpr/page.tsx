import type { Metadata } from 'next';
import { getLegalHreflangLanguages } from '@/lib/i18n/expat-hreflang';
import Link from 'next/link';
import { SITE_URL } from '@/lib/seo/site';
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

export default function GdprPage() {
  return (
    <main className="relative min-h-screen bg-transparent px-6 py-16 text-slate-300">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgba(201,168,82,0.07),transparent_70%)]" />

      <div className="max-w-3xl mx-auto relative z-10">
        <div className="mb-3">
          <Link href="/" className="lg-chip transition hover:border-[#e8d092]/40 hover:text-[#e8d092]">
            ← SmlouvaHned
          </Link>
        </div>

        <h1 className="mb-3 mt-6 font-serif text-4xl font-semibold tracking-tight text-[#f4ecd6] [text-wrap:balance] md:text-5xl">
          Ochrana osobních <span className="text-[#e8d092]">údajů</span>
        </h1>
        <p className="mb-10 text-[11px] font-semibold uppercase tracking-[0.2em] tabular-nums text-slate-400">
          Verze 2026-12-20 • Dle nařízení EU 2016/679 (GDPR)
        </p>

        <div className="space-y-5 text-[15px] leading-7">

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              1. Správce osobních údajů
            </h2>
            <p className="mb-3">
              Správcem osobních údajů je fyzická osoba — podnikatel provozující platformu SmlouvaHned.cz (dále jen „Správce“):
            </p>
            <div className="space-y-1 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 text-sm text-slate-300">
              <p><strong className="text-white">Karel Zdeněk</strong>, fyzická osoba — podnikatel</p>
              <p>IČO: 23660295</p>
              <p>Místo podnikání: Plzeňská 189, 345 61 Staňkov</p>
              <p>Kontaktní e-mail: <a href="mailto:info@smlouvahned.cz" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">info@smlouvahned.cz</a></p>
              <p>Web: smlouvahned.cz</p>
            </div>
            <p className="mt-3 text-xs leading-6 text-slate-400">
              Správce zpracovává osobní údaje v souladu s nařízením Evropského parlamentu a Rady (EU) 2016/679 (GDPR) a zákonem č. 110/2019 Sb., o zpracování osobních údajů.
            </p>
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              2. Jaké osobní údaje zpracováváme a proč
            </h2>
            <div className="space-y-4">
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <div className="mb-2 font-semibold text-slate-100">Údaje zadané do formuláře smlouvy</div>
                <p className="mb-2 text-xs leading-6 text-slate-400">Jména, adresy, data narození, čísla OP a IČO smluvních stran, které do formuláře zadáte vy sami.</p>
                <p className="mb-2 text-xs leading-6 text-slate-400">Pokud v Majitel365 zvolíte předvyplnění smlouvy o dílo, přijmeme druh práce, případně počet výplní otvorů a vámi potvrzenou cenu s údajem o DPH. Jméno, kontakt, adresu ani identifikátor nemovitosti takto nepřenášíme. Přenos nepropojuje účty. Údaje přečteme z dočasného úložiště karty prohlížeče a po načtení je z něj odstraníme. Náhled platí pět minut. Až po potvrzení se údaje stanou součástí rozepsané smlouvy, kterou lze v dané kartě obnovit do 30 minut od poslední změny.</p>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Účel:</span> Vygenerování standardizovaného smluvního dokumentu dle vašich zadaných dat.</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Právní základ:</span> Plnění smlouvy (čl. 6 odst. 1 písm. b) GDPR).</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Doba uchování:</span> U bezplatného experimentu nejvýše 24 hodin od vytvoření; e-mail pro tento tok nevyžadujeme. U placeného dokumentu 7–30 dní od zaplacení podle zakoupené varianty, případně 90 dní s doplňkem archivace. Poté jsou data automaticky smazána z dočasného úložiště.</div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <div className="mb-2 font-semibold text-slate-100">E-mailová adresa</div>
                <p className="mb-2 text-xs leading-6 text-slate-400">E-mail pro doručení dokumentu zadává objednatel před přechodem k platbě.</p>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Účel:</span> Zaslání odkazu ke stažení, potvrzení objednávky a zabezpečeného přístupu do zákaznické zóny.</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Právní základ:</span> Plnění smlouvy + oprávněný zájem (čl. 6 odst. 1 písm. b) a f) GDPR).</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Doba uchování:</span> 7–30 dní od objednávky podle zakoupeného dokumentu, případně 90 dní s doplňkem archivace, poté automaticky smazáno.</div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <div className="mb-2 font-semibold text-slate-100">Dobrovolný zákaznický účet</div>
                <p className="mb-2 text-xs leading-6 text-slate-400">Pokud si účet vytvoříte, zpracováváme uživatelské jméno, e-mail, volitelné zobrazované jméno, jednosměrný salted hash hesla, stav ověření e-mailu a bezpečnostní údaje relace. Heslo v čitelné ani vratně šifrované podobě neukládáme.</p>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Účel:</span> Přihlášení jménem/e-mailem a heslem, správa profilu a po ověření e-mailu propojení s dokumenty a případy vedenými pod stejnou adresou.</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Právní základ:</span> Plnění služby účtu na žádost uživatele (čl. 6 odst. 1 písm. b) GDPR) a oprávněný zájem na zabezpečení služby (čl. 6 odst. 1 písm. f) GDPR).</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Doba uchování:</span> Po dobu existence účtu. Relace platí nejvýše 14 dní, ověřovací token 24 hodin a token pro obnovu hesla 60 minut. Smazáním účtu se odstraní profil, přihlašovací indexy a relace; zakoupené dokumenty a případy jsou samostatné záznamy s vlastní retenční dobou a nemažou se automaticky spolu s účtem.</div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <div className="mb-2 font-semibold text-slate-100">Kontaktní formulář</div>
                <p className="mb-2 text-xs leading-6 text-slate-400">Jméno, e-mail, předmět a obsah zprávy, které odešlete na stránce Kontakt.</p>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Účel:</span> Vyřízení dotazu, reklamace nebo žádosti zákazníka.</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Právní základ:</span> Jednání o smlouvě, plnění smlouvy nebo oprávněný zájem na zákaznické podpoře (čl. 6 odst. 1 písm. b) a f) GDPR).</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Doba uchování:</span> Po dobu vyřízení požadavku, nejdéle 12 měsíců od poslední komunikace; déle pouze vyžaduje-li to právní předpis nebo ochrana právních nároků.</div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <div className="mb-2 font-semibold text-slate-100">Newsletter (tipy a novinky)</div>
                <p className="mb-2 text-xs leading-6 text-slate-400">
                  Pouze pokud se v patičce webu výslovně přihlásíte, zaškrtnete souhlas a následně odběr potvrdíte odkazem zaslaným na uvedený e-mail (double opt-in).
                </p>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Účel:</span> Zasílání praktických tipů k dokumentům a informací o službě SmlouvaHned.</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Právní základ:</span> Souhlas (čl. 6 odst. 1 písm. a) GDPR).</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Doba uchování:</span> Do odvolání souhlasu nebo odhlášení z odběru (odkaz v každém e-mailu).</div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <div className="mb-2 font-semibold text-slate-100">Moje zakázka (pokračování případu)</div>
                <p className="mb-2 text-xs leading-6 text-slate-400">
                  Pouze pokud po zaplacení smlouvy o dílo zvolíte „Pokračovat jako zakázka“. Zakázka obsahuje váš e-mail z objednávky, název zakázky, vaši roli (objednatel/zhotovitel), termín, cenu a cenový režim ze smlouvy, fázi, úkoly, poznámky, historii a údaje, které doplníte do navazujících dokumentů (např. jména stran, popis vad). Obsah smlouvy ani kontaktní údaje protistrany se do zakázky nekopírují.
                </p>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Účel:</span> Vedení průběhu zakázky, zasílání návratových odkazů a funkčních připomínek termínu (jen pokud je zapnete), tvorba navazujících dokumentů.</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Právní základ:</span> Plnění smlouvy (čl. 6 odst. 1 písm. b) GDPR); připomínky jsou funkční upozornění k vaší zakázce, nikoli obchodní sdělení.</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Doba uchování:</span> 12 měsíců od poslední změny zakázky; zakázka označená jako uzavřená 6 měsíců od uzavření (pevný termín, který další úpravy neprodlužují); rozpracovaný navazující dokument, který nebyl zaplacen, 30 dní od vytvoření — poté se už nezobrazuje a nejpozději následující den jej odstraní automatický denní úklid. Do zakázky se neukládá obsah smlouvy ani identifikátor platby; z navazujících dokumentů se uchovává jen to, co do nich sami zapíšete. Zakázku můžete kdykoli exportovat (JSON) nebo smazat přímo ve svém přehledu; návratové odkazy (platnost 30 dní) můžete kdykoli zneplatnit.</div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <div className="mb-2 font-semibold text-slate-100">Poptávka navazující služby (commercial intent)</div>
                <p className="mb-2 text-xs leading-6 text-slate-400">
                  Pouze pokud výslovně požádáte o kontakt konkrétním partnerem: kategorie služby, stručný popis, naléhavost, cenové pásmo, kraj a kontaktní údaje, které sami zvolíte ke sdílení. K poptávce se ukládá záznam souhlasu (partner, účel, sdílená pole, verze textu, čas udělení a odvolání).
                </p>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Účel:</span> Předání vaší poptávky vámi zvolenému partnerovi. Bez připraveného partnera zůstává poptávka uložená a nikam se nepředává.</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Právní základ:</span> Souhlas (čl. 6 odst. 1 písm. a) GDPR) udělený konkrétně pro daného partnera; lze kdykoli odvolat.</div>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Doba uchování:</span> 6 měsíců od vytvoření, poté automatický výmaz. Po odvolání souhlasu se kontaktní údaje z poptávky odstraní ihned.</div>
                <div className="text-xs text-slate-400 mt-2">Tato funkce je v současnosti neaktivní; zapne se až se schváleným partnerem a jeho vlastním textem souhlasu.</div>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <div className="mb-2 font-semibold text-slate-100">Bezplatné nástroje (checklisty, průvodci)</div>
                <p className="mb-2 text-xs leading-6 text-slate-400">Stav checklistu se ukládá pouze ve vašem prohlížeči (localStorage). Na server se neodesílá žádný obsah — pouze anonymní událost „nástroj zahájen / dokončen“, a to jen se souhlasem s produktovou analytikou.</p>
              </div>
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
                <div className="mb-2 font-semibold text-slate-100">Platební údaje</div>
                <p className="mb-2 text-xs leading-6 text-slate-400">Čísla platebních karet a bankovní údaje jsou zpracovávány výhradně platební bránou <strong>Stripe</strong> (Stripe, Inc., USA). Správce k nim nemá přístup.</p>
                <div className="text-xs text-slate-400"><span className="font-semibold text-[#e3c57d]">Více o Stripe GDPR:</span> <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">stripe.com/privacy</a></div>
              </div>
            </div>
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              3. Příjemci osobních údajů
            </h2>
            <p className="mb-3">
              Osobní údaje mohou být předány těmto zpracovatelům:
            </p>
            <ul className="space-y-2 text-slate-400">
              <li className="flex gap-3"><span className="flex-shrink-0 font-semibold text-[#e3c57d]">→</span><span><strong className="text-white">Stripe, Inc.</strong> — zpracování plateb. Zpracovatel dle čl. 28 GDPR, certifikace PCI DSS Level 1.</span></li>
              <li className="flex gap-3"><span className="flex-shrink-0 font-semibold text-[#e3c57d]">→</span><span><strong className="text-white">Upstash (Redis)</strong> — dočasné uložení dat formuláře po dobu generování a stažení dokumentu (7–30 dní podle zakoupeného dokumentu, případně 90 dní s doplňkem archivace).</span></li>
              <li className="flex gap-3"><span className="flex-shrink-0 font-semibold text-[#e3c57d]">→</span><span><strong className="text-white">Resend</strong> — transakční e-maily, doručení odkazu k dokumentu, přenos zpráv z kontaktního formuláře a rozesílání newsletteru potvrzeným odběratelům.</span></li>
              <li className="flex gap-3"><span className="flex-shrink-0 font-semibold text-[#e3c57d]">→</span><span><strong className="text-white">Upstash (Redis)</strong> — dočasná evidence nepotvrzeného newsletteru po dobu 24 hodin a evidence potvrzeného souhlasu po dobu odběru.</span></li>
              <li className="flex gap-3"><span className="flex-shrink-0 font-semibold text-[#e3c57d]">→</span><span><strong className="text-white">Upstash (Redis)</strong> — dobrovolný zákaznický účet: profil, jednosměrný hash hesla, stav ověření e-mailu a hashované bezpečnostní tokeny relací a obnovy hesla.</span></li>
              <li className="flex gap-3"><span className="flex-shrink-0 font-semibold text-[#e3c57d]">→</span><span><strong className="text-white">Upstash (Redis)</strong> — údaje zakázky (Moje zakázka) po dobu 12 měsíců od poslední změny (uzavřená zakázka 6 měsíců), hash návratových tokenů a plán připomínek; poptávky navazujících služeb po dobu 6 měsíců.</span></li>
              <li className="flex gap-3"><span className="flex-shrink-0 font-semibold text-[#e3c57d]">→</span><span><strong className="text-white">Stripe, Inc.</strong> — také platba za navazující dokument zakázky (99 Kč); Stripe obdrží váš e-mail a název dokumentu, nikoli jeho obsah.</span></li>
              <li className="flex gap-3"><span className="flex-shrink-0 font-semibold text-[#e3c57d]">→</span><span><strong className="text-white">Vercel</strong> — hosting platformy. Údaje jsou zpracovávány v rámci EHP nebo za odpovídajících záruk.</span></li>
              {googleAnalyticsEnabled ? (
                <li className="flex gap-3"><span className="flex-shrink-0 font-semibold text-[#e3c57d]">→</span><span><strong className="text-white">Google Ireland Limited / Google LLC</strong> — statistika návštěvnosti přes Google Analytics&nbsp;4, pouze po vašem souhlasu s&nbsp;analytikou.</span></li>
              ) : null}
            </ul>
            <p className="mt-3 text-xs text-slate-400">
              Navazující partner není příjemcem obsahu smlouvy ani kontaktních údajů automaticky. Nabídka se vybírá z minimalizovaných kategorií. Teprve vědomým kliknutím uživatel přejde na web konkrétního poskytovatele; případné předání kontaktních údajů vyžaduje samostatný, konkrétní souhlas pro daného partnera.
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Správce neprodává osobní údaje třetím stranám. Marketingové e-maily (newsletter) zasíláme výhradně na základě
              dobrovolného souhlasu, který můžete kdykoli odvolat.
            </p>
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              4. Předávání údajů mimo EHP
            </h2>
            <p>
              Stripe, Inc. a Resend sídlí v USA. Předávání je zabezpečeno prostřednictvím standardních smluvních doložek (SCC) schválených Evropskou komisí a doplňkových technických opatření. Upstash a Vercel umožňují volbu regionu EU (platí pro naše nasazení).
            </p>
            {googleAnalyticsEnabled ? (
              <p className="mt-3">
                Při souhlasu s&nbsp;analytikou mohou být údaje z&nbsp;Google Analytics&nbsp;4 předány společnosti Google LLC do USA.
                Google LLC je certifikována podle rámce EU–USA pro ochranu osobních údajů (Data Privacy Framework).
              </p>
            ) : null}
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              5. Vaše práva
            </h2>
            <p className="mb-4">Jako subjekt údajů máte tato práva:</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { title: 'Právo na přístup', desc: 'Máte právo vědět, jaké osobní údaje o vás zpracováváme.' },
                { title: 'Právo na opravu', desc: 'Máte právo na opravu nepřesných osobních údajů.' },
                { title: 'Právo na výmaz', desc: 'Máte právo požádat o smazání vašich údajů za podmínek čl. 17 GDPR.' },
                { title: 'Právo na omezení', desc: 'Máte právo požadovat omezení zpracování vašich údajů.' },
                { title: 'Právo na přenositelnost', desc: 'Máte právo obdržet vaše údaje ve strojově čitelném formátu.' },
                { title: 'Právo vznést námitku', desc: 'Máte právo vznést námitku proti zpracování na základě oprávněného zájmu.' },
              ].map(r => (
                <div key={r.title} className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4">
                  <div className="mb-1 text-xs font-semibold text-slate-100">{r.title}</div>
                  <div className="text-xs text-slate-400">{r.desc}</div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Práva uplatňujte na: <a href="mailto:info@smlouvahned.cz" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">info@smlouvahned.cz</a>. Na vaši žádost odpovíme do 30 dnů.
            </p>
          </section>

          <section id="cookies" className="scroll-mt-24 lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              6. Cookies a analytika
            </h2>
            <p className="mb-3">
              SmlouvaHned nepoužívá marketingové ani profilující cookies třetích stran. Pro základní fungování aplikace mohou být použity technicky nezbytné session cookies. Na webu není nasazena žádná behaviorální reklamní platforma (Facebook Pixel, Google Ads remarketing apod.).
            </p>
            <p>
              Pro anonymizovanou statistiku návštěvnosti používáme{' '}
              <strong className="text-white">Vercel Web Analytics</strong> (agregované zobrazení stránek, bez
              identifikace konkrétní osoby). Vlastní produktové události (např. vstup do formuláře nebo klik na
              checkout) odesíláme pouze po vašem volitelném souhlasu a bez propojení s platební kartou; dokončené
              platby eviduje až server po potvrzení Stripe.
            </p>
            {googleAnalyticsEnabled ? (
              <p className="mt-3">
                Pouze pokud v&nbsp;liště cookies zvolíte „Přijmout analytiku“, načteme také{' '}
                <strong className="text-white">Google Analytics&nbsp;4</strong> (Google Ireland Limited). Před souhlasem
                se skript Google vůbec nestahuje. Po souhlasu ukládá do prohlížeče cookies <code>_ga</code> a&nbsp;<code>_ga_*</code>{' '}
                (platnost až 2&nbsp;roky) a&nbsp;měří zobrazení stránek, zdroj návštěvy a&nbsp;základní údaje o&nbsp;zařízení. Slouží
                nám ke statistice návštěvnosti a&nbsp;k&nbsp;propojení s&nbsp;Google Search Console. Google signály, reklamní funkce ani
                personalizaci reklam nezapínáme. Na stránkách po zaplacení, ke stažení dokumentu a&nbsp;v&nbsp;zákaznickém účtu se
                Google Analytics nespouští. Souhlas můžete kdykoli odvolat odkazem „Nastavení cookies“ v&nbsp;patičce nebo níže;
                po odvolání měření zastavíme a&nbsp;cookies <code>_ga</code> z&nbsp;prohlížeče smažeme.
              </p>
            ) : null}
            <p className="mt-3">
              Bez ohledu na tuto volbu může server evidovat nezbytné agregované bezpečnostní a provozní signály
              odmítnutých nebo neplatných požadavků, aby bylo možné chránit checkout a odhalit jeho výpadek. Tyto
              signály neobsahují obsah formuláře ani kontaktní údaje a nezapočítávají se jako tržba či dokončení.
            </p>
            <p className="mt-3">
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
            <p className="mt-3">
              Odvolání souhlasu zastaví další browserové produktové události a nové atribuce a ihned smaže atribuci
              z aktuálního panelu prohlížeče. Neodstraňuje zpětně již přijaté serverové události ani atribuci
              připojenou k dříve vytvořenému dokumentu; serverové dokončení či stažení tohoto dříve atribuovaného
              dokumentu se proto může evidovat po dobu jeho dostupnosti. U těchto záznamů můžete uplatnit svá práva
              postupem v části 5.
            </p>
            <AnalyticsConsentSettings />
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              7. Zabezpečení údajů
            </h2>
            <p>
              Veškerá komunikace je šifrována protokolem TLS (HTTPS). Data formulářů jsou ukládána v šifrovaném dočasném úložišti s automatickým výmazem po 7–30 dnech podle zakoupeného dokumentu, případně po 90 dnech s doplňkem archivace. Hesla účtů jsou ukládána pouze jako salted scrypt hash; bezpečnostní tokeny relací, ověření e-mailu a obnovy hesla jsou na serveru uloženy pouze v hashované podobě. Přístup k datům je omezen na technicky nezbytné osoby. Platební údaje nikdy neprocházejí našimi servery.
            </p>
          </section>

          <section className="lg-card rounded-3xl border border-white/[0.08] p-6 sm:p-8">
            <h2 className="mb-4 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">
              8. Právo podat stížnost
            </h2>
            <p>
              Máte právo podat stížnost u dozorového úřadu — <strong className="text-white">Úřad pro ochranu osobních údajů (ÚOOÚ)</strong>, se sídlem Pplk. Sochora 27, 170 00 Praha 7, <a href="https://www.uoou.cz" target="_blank" rel="noopener noreferrer" className="text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">www.uoou.cz</a>.
            </p>
          </section>

          <section className="flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 md:flex-row">
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">SmlouvaHned © 2026</p>
            <Link href="/" className="site-button-secondary justify-center">
              Zpět na úvodní stránku
            </Link>
          </section>

        </div>
      </div>
    </main>
  );
}
