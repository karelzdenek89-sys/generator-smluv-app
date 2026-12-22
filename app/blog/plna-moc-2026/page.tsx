import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import Link from 'next/link';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleCta, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';

export const metadata = blogArticlePageMetadata("plna-moc-2026", {
  title: "Plná moc 2026: vzor, náležitosti a ověření podpisu",
  description: "Plná moc 2026 přehledně: co musí obsahovat, generální vs. speciální plná moc a kdy potřebujete ověřený podpis. Vzor vytvoříte online v PDF.",
  keywords: ['plná moc vzor 2026',
    'plná moc náležitosti',
    'generální plná moc',
    'speciální plná moc',
    'plná moc notář',
    'plná moc ověřený podpis',],
});

export default function PlnaMoc2026Page() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="plna-moc-2026" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Plná moc 2026" />
      {/* Article header */}
      <header>
        <h1>
          Plná moc 2026: vzor, náležitosti a ověření podpisu
        </h1>
        <p className="post-lead">
          Plná moc umožňuje jednat jménem jiné osoby — vyřídit úřad, zastoupit při podpisu smlouvy
          nebo spravovat nemovitost. Ale pozor: špatně sepsaná nebo nesprávně ověřená plná moc je
          neplatná. Přečtěte si, kdy stačí jednoduchá plná moc a kdy musíte k notáři.
        </p>
        <ArticleMeta
          category="Osobní a právní"
          readTime="7 min čtení"
          dateTime="2026-04-02"
          dateLabel="2. dubna 2026"
        />
        <ArticleCta title="Potřebujete plnou moc?">
          <p>Vytvořte plnou moc online — pro úřady, soudy, správu nemovitostí nebo zastoupení při podpisu smlouvy. PDF ihned.</p>
          <p className="post-cta__action">
            <Link
              href="/plna-moc"
              className="site-button-primary w-full sm:w-auto"
            >
              Vytvořit plnou moc
            </Link>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-je-plna-moc', label: 'Co je plná moc a jak funguje' },
            { href: '#typy-plne-moci', label: 'Generální vs. speciální plná moc' },
            { href: '#co-musi-obsahovat', label: 'Co musí plná moc obsahovat' },
            { href: '#overeni-podpisu', label: 'Kdy je nutné ověření podpisu nebo notář' },
            { href: '#odvolani-zaniku', label: 'Odvolání a zánik plné moci' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby' },
            { href: '#zaver', label: 'Shrnutí' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-je-plna-moc">
        <h2>1. Co je plná moc a jak funguje</h2>
        <p>
          Plná moc (zmocnění) je jednostranné právní jednání, kterým zmocnitel (ten, kdo plnou moc
          uděluje) opravňuje zmocněnce (toho, kdo jedná) jednat svým jménem. Upravena je § 441 a násl.
          občanského zákoníku.
        </p>
        <p>
          Zmocněnec jedná jménem zmocnitele — důsledky jeho jednání dopadají přímo na zmocnitele.
          Pokud zmocněnec překročí rozsah plné moci a zmocnitel s tím nesouhlasí, musí to druhé straně
          oznámit bez zbytečného odkladu poté, co se o jednání dozvěděl. Jinak platí, že překročení
          schválil (§ 446 OZ).
        </p>
        <div className="rows">
          {[
            { t: 'Zastoupení na úřadě', d: 'Vyřízení agendy na katastru, finančním úřadě, živnostenském úřadě nebo cizinecké policii.' },
            { t: 'Zastoupení při podpisu', d: 'Podpis smlouvy o koupi bytu, nájemní smlouvy nebo obchodní smlouvy jménem zmocnitele.' },
            { t: 'Správa majetku', d: 'Spravování nemovitosti, vybírání nájmu nebo jednání se správcem domu po dobu nepřítomnosti.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="typy-plne-moci">
        <h2>2. Generální vs. speciální plná moc</h2>
        <div className="rows">
          <div>
            <p><strong>Speciální plná moc</strong></p>
            <p>
              Opravňuje zmocněnce k jedné konkrétní věci nebo skupině věcí — podpis konkrétní
              smlouvy, zastoupení na konkrétním úřadním řízení, prodej konkrétní nemovitosti.
            </p>
            <p className="post-small">Doporučená forma pro většinu situací — omezuje riziko zneužití.</p>
          </div>
          <div>
            <p><strong>Generální plná moc</strong></p>
            <p>
              Opravňuje zmocněnce jednat ve všech věcech zmocnitele — komplexní správa majetku,
              zastoupení ve všech právních věcech. Velmi silný nástroj, vyžaduje vysokou důvěru
              ve zmocněnce.
            </p>
            <p className="post-small">Vhodná pro dlouhodobou nepřítomnost (zahraničí, nemoc). Musí být písemná (§ 441 odst. 2 OZ), notářský zápis zákon nevyžaduje.</p>
          </div>
        </div>
        <p className="post-note">
          <strong>Upozornění:</strong> Generální plná moc nenahrazuje opatrovnictví ani
          správu dědictví. Pro dispozici s nemovitostmi (prodej, zástavní právo) doporučujeme speciální plnou moc
          s přesným označením nemovitosti a úředně ověřeným podpisem.
        </p>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>3. Co musí plná moc obsahovat</h2>
        <div className="rows">
          {[
            { t: 'Identifikace zmocnitele', d: 'Jméno, příjmení, datum narození, adresa trvalého bydliště (nebo IČO u firem).' },
            { t: 'Identifikace zmocněnce', d: 'Jméno, příjmení, datum narození, adresa. U právníka nebo notáře také číslo průkazu.' },
            { t: 'Rozsah zmocnění', d: 'Přesné vymezení, k čemu je zmocněnec oprávněn jednat. U speciální plné moci: konkrétní úkon, nemovitost, řízení.' },
            { t: 'Doba platnosti', d: 'Plná moc může být časově omezená (do konkrétního data) nebo neurčitá. Bez data platí do odvolání.' },
            { t: 'Datum a podpis zmocnitele', d: 'Plná moc musí být datována a podepsána zmocnitelem. Bez podpisu je neplatná.' },
            { t: 'Ověření podpisu', d: 'Kde to vyžaduje zákon nebo protistrany — úředně ověřený podpis nebo notářsky ověřená plná moc.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <p>
          <Link href="/plna-moc" className="link-gold-elegant post-cta__link">
            Vytvořit plnou moc s přesným vymezením zmocnění
          </Link>
        </p>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="overeni-podpisu">
        <h2>4. Kdy je nutné ověření podpisu nebo notář</h2>
        <p>
          Ne každá plná moc potřebuje ověřený podpis. Zákon a praxe rozlišují tři úrovně:
        </p>
        <div className="rows">
          <div>
            <p><strong>Prostá písemná plná moc (bez ověření)</strong></p>
            <p>
              Postačuje pro většinu běžných úkonů — zastoupení na úřadě, podpis nájemní smlouvy,
              vyřízení agend na živnostenském úřadě, zastoupení v bankovním řízení (pokud banka nevyžaduje víc).
            </p>
          </div>
          <div>
            <p><strong>Úředně ověřený podpis (Czech POINT, notář)</strong></p>
            <p>
              Potřebujete ho zpravidla pro vklad do katastru nemovitostí, u řady správních úřadů a bank.
              Soud ho vyžaduje, jen stanoví-li to zákon nebo rozhodne-li tak předseda senátu. Ověření provede Czech POINT nebo notář.
            </p>
          </div>
          <div>
            <p><strong>Notářsky ověřená (notářská) plná moc</strong></p>
            <p>
              Občanský zákoník ji obecně nevyžaduje, ani u generální plné moci. I pro jednání, které
              musí mít formu veřejné listiny, stačí písemná plná moc s úředně ověřeným podpisem (§ 441
              odst. 2 OZ). Pro použití v zahraničí si požadovanou formu ověřte předem.
            </p>
          </div>
        </div>
      </section>
      {/* ── MID CTA ─────────────────────────────── */}
      <ArticleInlineCta
        title="Potřebujete plnou moc rychle?"
        body="Vytvořte plnou moc online za pár minut — speciální nebo generální, pro úřady i soukromé úkony. Formulář vás provede každou částí. PDF ihned."
        buttonLabel="Vytvořit plnou moc"
        href="/plna-moc"
      />
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="odvolani-zaniku">
        <h2>5. Odvolání a zánik plné moci</h2>
        <p>
          Plná moc zaniká v těchto případech:
        </p>
        <ul>
          {[
            { t: 'Odvolání zmocnitelem', d: 'Zmocnitel může plnou moc kdykoli odvolat — i bez udání důvodu. Odvolání musí být sděleno zmocněnci.' },
            { t: 'Výpověď zmocněncem', d: 'Zmocněnec může zmocnění odmítnout nebo vypovědět (§ 448 OZ).' },
            { t: 'Splnění účelu', d: 'Speciální plná moc zanikne splněním úkonu, ke kterému byla udělena.' },
            { t: 'Uplynutí doby', d: 'Časově omezená plná moc zanikne uplynutím sjednané doby.' },
            { t: 'Smrt nebo zánik', d: 'Smrtí zmocnitele nebo zmocněnce (nebo zánikem právnické osoby) plná moc zaniká — pokud smlouva nestanoví jinak.' },
          ].map(i => (
            <li key={i.t}>
              <strong>{i.t}:</strong> {i.d}
            </li>
          ))}
        </ul>
        <p className="post-note">
          <strong>Poznámka:</strong> Pokud zmocněnec jednal v dobré víře (nevěděl o odvolání plné moci),
          jeho jednání je vůči třetím osobám stále platné. Proto oznamte odvolání plné moci nejen zmocněnci,
          ale i protistranám, se kterými zmocněnec jednal.
        </p>
      </section>
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>6. Nejčastější chyby</h2>
        <div className="rows">
          {[
            { n: '1', title: 'Příliš obecné vymezení rozsahu', body: 'Plná moc říká „zastupuji v právních věcech" bez bližší specifikace. Třetí osoby nebo úřady ji odmítnou přijmout, protože není jasné, k čemu konkrétně zmocněnec oprávněn je.' },
            { n: '2', title: 'Chybí ověření podpisu', body: 'Plná moc pro katastr nemovitostí nebo jiný úřad nemá požadovaný úředně ověřený podpis a úřad ji nepřijme. Vždy předem ověřte, jakou formu přijímá konkrétní úřad nebo instituce.' },
            { n: '3', title: 'Plná moc bez data', body: 'Plná moc není datována. Třetí osoby nevědí, zda je aktuální, a mohou ji odmítnout. Vždy datum udělení uveďte.' },
            { n: '4', title: 'Generální plná moc bez ověřeného podpisu', body: 'Zmocnitel vystaví generální plnou moc bez úředně ověřeného podpisu. Zákon ho obecně nevyžaduje, ale tam, kde ho úřad, banka nebo povaha jednání vyžaduje (typicky nemovitosti), ji zmocněnec nebude moci použít.' },
            { n: '5', title: 'Zapomenutá plná moc stále platí', body: 'Zmocnitel vystaví plnou moc bez časového omezení a zapomene na ni. Plná moc pro jedno jednání zanikne jeho vykonáním, generální nebo opakovaně použitelná plná moc ale platí, dokud ji neodvoláte.' },
          ].map(c => (
            <div key={c.n}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </section>
      {/* ── SECTION 7: ZÁVĚR ────────────────────── */}
      <section id="zaver">
        <h2>7. Shrnutí</h2>
        <ul>
          {[
            'Speciální plná moc je bezpečnější — přesně vymezuje, k čemu zmocněnec oprávněn je',
            'Pro katastr nemovitostí a řadu úřadů: úředně ověřený podpis (Czech POINT nebo notář)',
            'Pro generální plnou moc: písemná forma, notářský zápis zákon nevyžaduje',
            'Vždy uveďte datum udělení — bez data je plná moc zpochybnitelná',
            'Plnou moc, kterou už nepotřebujete, písemně odvolejte',
            'Odvolání oznamte nejen zmocněnci, ale i protistranám, se kterými jednal',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Speciální plná moc pro zastoupení na úřadě, podpis smlouvy nebo správu majetku — kde stačí prostá písemná forma nebo úředně ověřený podpis."
        lawyerSuitable="Generální plná moc, dispozice s nemovitostmi (prodej, zástavní právo), zastoupení v soudním řízení nebo mezinárodní plná moc pro použití v zahraničí."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte plnou moc online">
        <p>
          Formulář vás provede každou částí plné moci — od rozsahu zmocnění po dobu platnosti. PDF ihned.
        </p>
        <p className="post-cta__action">
          <Link
            href="/plna-moc"
            className="site-button-primary w-full sm:w-auto"
          >
            Vytvořit plnou moc
          </Link>
        </p>
        <p className="post-small">Od 99 Kč · Dle OZ · Platné pro 2026</p>
      </ArticleCta>
      {/* ── RELATED ─────────────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/plna-moc-online', label: 'Plná moc — přehled' },
          { href: '/blog/darovaci-smlouva-2026', label: 'Darovací smlouva' },
          { href: '/blog/kupni-smlouva-movita-vec', label: 'Kupní smlouva' },
          { href: '/blog/smlouva-o-zapujcce-2026', label: 'Smlouva o půjčce' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/plna-moc-2026" cluster="zastoupeni" />
      <RelatedArticles currentSlug="plna-moc-2026" />
    </article>
  );
}
