import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleCta, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';
import TrackedLink from '@/app/components/analytics/TrackedLink';

export const metadata = blogArticlePageMetadata("smlouva-o-sluzbach-2026", {
  title: "Smlouva o poskytování služeb 2026: vzor a náležitosti",
  description: "Průvodce smlouvou o poskytování služeb pro rok 2026. Povinné náležitosti, rozdíl oproti smlouvě o dílo, odpovědnost za vady a výpovědní podmínky.",
  keywords: ['smlouva o poskytování služeb',
    'smlouva o službách vzor 2026',
    'smlouva o dílo vs smlouva o službách',
    'smlouva o poskytování služeb náležitosti',
    'smlouva o službách freelancer',
    'smlouva o poskytování služeb reklamace',],
});

export default function SmlouvaOSluzbach2026Page() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="smlouva-o-sluzbach-2026" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Smlouva o poskytování služeb 2026" />
      {/* Article header */}
      <header>
        <h1>
          Smlouva o poskytování služeb 2026: vzor a náležitosti
        </h1>
        <p className="post-lead">
          Poskytujete nebo objednáváte služby? Bez písemné smlouvy riskujete spory o rozsah, cenu
          i odpovědnost za výsledek. Přečtěte si, co musí smlouva o poskytování služeb obsahovat
          a v čem se liší od smlouvy o dílo.
        </p>
        <ArticleMeta
          category="Podnikání a OSVČ"
          readTime="8 min čtení"
          dateTime="2026-04-02"
          dateLabel="2. dubna 2026"
        />
        <ArticleCta title="Potřebujete smlouvu o službách?">
          <p>Připravte si údaje poskytovatele a objednatele, rozsah služeb, odměnu a dobu spolupráce. Vyplnění a náhled jsou bez platby; stažení hotového dokumentu je placené. Standard od 99 Kč · Rozšířená varianta od 199 Kč. Konkrétní doporučení podle zadané situace uvidíte před objednávkou. Bez registrace a předplatného.</p>
          <p className="post-cta__action">
            <TrackedLink
              href="/sluzby#formular"
              eventName="blog_cta_click"
              eventParams={{ surface: 'blog_article', cta_type: 'hero_primary', destination: '/sluzby#formular', variant: 'article_entry_v1' }}
              className="site-button-primary w-full sm:w-auto"
            >
              Vyplnit smlouvu o službách
            </TrackedLink>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#sluzby-vs-dilo', label: 'Smlouva o službách vs. smlouva o dílo' },
            { href: '#co-musi-obsahovat', label: 'Co musí smlouva o službách obsahovat' },
            { href: '#cena-platby', label: 'Cena a platební podmínky' },
            { href: '#odpovědnost-vady', label: 'Odpovědnost a reklamace' },
            { href: '#ukonceni', label: 'Ukončení smlouvy' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby' },
            { href: '#zaver', label: 'Shrnutí' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="sluzby-vs-dilo">
        <h2>1. Smlouva o službách vs. smlouva o dílo</h2>
        <p>
          Smlouva o poskytování služeb (§ 1746 odst. 2 OZ, inominátní smlouva) a smlouva o dílo
          (§ 2586 OZ) jsou si podobné, ale mají zásadní rozdíl v předmětu plnění.
        </p>
        <div className="post-table" role="region" aria-label="Smlouva o službách vs. smlouva o dílo" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Vlastnost</th>
                <th scope="col">Smlouva o službách</th>
                <th scope="col">Smlouva o dílo</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Předmět</td>
                <td>Proces (výkon činnosti)</td>
                <td>Výsledek (konkrétní dílo)</td>
              </tr>
              <tr>
                <td>Závazek</td>
                <td>Vynaložit odbornou péči</td>
                <td>Dodat funkční dílo</td>
              </tr>
              <tr>
                <td>Příklady</td>
                <td>Správa sítí, účetnictví, poradenství</td>
                <td>Web, rekonstrukce, software</td>
              </tr>
              <tr>
                <td>Záruky</td>
                <td>Odpovědnost za péči, ne výsledek</td>
                <td>Záruční doba za vady díla</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="post-note">
          <strong>Jak vybrat správný typ:</strong> Pokud objednáváte konkrétní výstup (nový web, projekt),
          zvolte smlouvu o dílo. Pokud objednáváte průběžnou péči nebo opakující se výkony (správa, konzultace),
          zvolte smlouvu o poskytování služeb.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>2. Co musí smlouva o službách obsahovat</h2>
        <div className="rows">
          {[
            { t: 'Identifikace stran', d: 'Poskytovatel a objednatel — jméno/název, IČO, sídlo, zastoupení.' },
            { t: 'Popis služeb', d: 'Přesný popis poskytovaných služeb, jejich rozsah a způsob plnění. Co patří do smlouvy a co je mimo.' },
            { t: 'Cena a způsob fakturace', d: 'Měsíční paušál nebo hodinová sazba, způsob fakturace, splatnost. DPH status poskytovatele.' },
            { t: 'Místo a způsob poskytnutí', d: 'Kde se služby poskytují — remote, na místě objednatele, kombinace. Požadavky na součinnost objednatele.' },
            { t: 'Délka trvání', d: 'Na dobu určitou nebo neurčitou. Výpovědní podmínky pro oba případy.' },
            { t: 'Mlčenlivost a data', d: 'Povinnost mlčenlivosti, pravidla pro nakládání s daty objednatele (zvláště pokud jde o osobní údaje).' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <p>
          <TrackedLink
            href="/sluzby"
            eventName="blog_cta_click"
            eventParams={{ surface: 'blog_article', cta_type: 'inline_text', destination: '/sluzby' }}
            className="link-gold-elegant post-cta__link"
          >
            Vytvořit smlouvu o poskytování služeb
          </TrackedLink>
        </p>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="cena-platby">
        <h2>3. Cena a platební podmínky</h2>
        <div className="rows">
          <div>
            <p><strong>Paušální měsíční cena</strong></p>
            <p>
              Pevná částka za sjednaný rozsah výkonů měsíčně. Výhoda: předvídatelný cash flow pro obě strany.
              Nevýhoda: pokud objednatel využije víc, než je sjednáno, musí smlouva definovat, jak se přesčas účtuje.
            </p>
          </div>
          <div>
            <p><strong>Hodinová sazba</strong></p>
            <p>
              Výkon se účtuje dle skutečně odpracovaných hodin. Nutný reporting — výkaz hodin k faktuře.
              Objednatel platí jen za skutečný výkon, ale nemá předvídatelné náklady.
            </p>
          </div>
          <div>
            <p><strong>Sankce za pozdní platbu</strong></p>
            <p>
              Sjednejte úrok z prodlení nebo smluvní pokutu za pozdní platbu. Zákonný úrok z prodlení
              platí automaticky, ale smluvně sjednaný může být vyšší a motivuje k včasnému placení.
            </p>
          </div>
        </div>
      </section>
      {/* ── MID CTA ─────────────────────────────── */}
      <ArticleInlineCta
        title="Chcete smlouvu o službách na míru?"
        body="Formulář na SmlouvaHned pokrývá popis služeb, cenu, reklamační podmínky i výpověď. Připraveno pro OSVČ, agentury i firmy dle OZ 2026."
        buttonLabel="Vytvořit smlouvu o službách"
        href="/sluzby"
        articleSlug="smlouva-o-sluzbach-2026"
      />
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="odpovědnost-vady">
        <h2>4. Odpovědnost a reklamace</h2>
        <p>
          U smlouvy o poskytování služeb se zavazuje poskytovatel ke <strong>
          kvalitní péči</strong> (standardu odborníka v daném oboru) — ne ke konkrétnímu výsledku.
          Odpovědnost za výsledek musí být ve smlouvě výslovně sjednána.
        </p>
        <div className="rows">
          <div>
            <p><strong>Co řešit ve smlouvě</strong></p>
            <ul>
              <li>Standard kvality (dle best practices, dle pokynů objednatele)</li>
              <li>Postup při reklamaci (lhůta, forma, způsob řešení)</li>
              <li>Omezení odpovědnosti poskytovatele (cap na náhradu škody)</li>
              <li>Vyloučení odpovědnosti za výsledky mimo kontrolu poskytovatele</li>
            </ul>
          </div>
          <div>
            <p><strong>Součinnost objednatele</strong></p>
            <ul>
              <li>Pokud objednatel neposkytne součinnost, poskytovatel nenese odpovědnost za prodlení</li>
              <li>Sjednejte povinnosti objednatele výslovně — přístupy, podklady, schvalování</li>
            </ul>
          </div>
        </div>
      </section>
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="ukonceni">
        <h2>5. Ukončení smlouvy</h2>
        <ul>
          {[
            { t: 'Výpověď (smlouva na dobu neurčitou)', d: 'Sjednejte výpovědní dobu — typicky 1–3 měsíce. Bez sjednání lze průběžný závazek vypovědět ke konci kalendářního čtvrtletí, a to alespoň tři měsíce předem (§ 1999 odst. 1 OZ).' },
            { t: 'Uplynutí doby (smlouva na dobu určitou)', d: 'Automatické ukončení bez výpovědi. Lze sjednat automatické prodloužení, pokud žádná strana nevypoví.' },
            { t: 'Odstoupení od smlouvy', d: 'Možné při podstatném porušení smlouvy — definujte ve smlouvě, co je podstatné porušení (neplacení, opakovaná nekvalita).' },
            { t: 'Dohoda', d: 'Kdykoliv se strany dohodnou — doporučujeme písemnou formu s vyrovnáním závazků (nedokončené výkony, neuhrazené faktury).' },
          ].map(i => (
            <li key={i.t}>
              <strong>{i.t}:</strong> {i.d}
            </li>
          ))}
        </ul>
      </section>
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>6. Nejčastější chyby</h2>
        <div className="rows">
          {[
            { n: '1', title: 'Vágní popis služeb', body: 'Smlouva říká „správa sociálních sítí" bez konkrétního počtu příspěvků, platforem nebo reportingového formátu. Objednatel čeká víc, poskytovatel méně. Výsledek: spor o rozsah a odměnu.' },
            { n: '2', title: 'Žádná odpovědnost objednatele za součinnost', body: 'Poskytovatel nemůže pracovat, protože objednatel nedodá podklady nebo schválení. Smlouva mlčí o povinnostech objednatele. Poskytovatel fakturuje, objednatel odmítá platit.' },
            { n: '3', title: 'Neošetřeno nakládání s daty', body: 'Poskytovatel zpracovává osobní údaje zákazníků objednatele. Smlouva neobsahuje zpracovatelskou smlouvu dle GDPR. Objednatel i poskytovatel riskují pokutu od ÚOOÚ.' },
            { n: '4', title: 'Žádná výpovědní podmínka', body: 'Spolupráce se pokazí a ani jedna strana neví, jak ji legálně ukončit. Bez výpovědní doby může být ukončení smlouvy soudním sporem.' },
            { n: '5', title: 'Smlouva o dílo místo smlouvy o službách', body: 'Marketingová agentura uzavře smlouvu o dílo na „průběžnou správu sociálních sítí". Na dílo platí přísnější záruky a akceptační povinnosti — agentura pak odpovídá za výsledky, které nemá plně pod kontrolou.' },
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
            'Přesně popište rozsah služeb — co patří do smlouvy a co je mimo (a za příplatek)',
            'Sjednejte povinnosti objednatele — bez součinnosti nejde pracovat',
            'Pokud zpracováváte osobní údaje: přidejte zpracovatelskou smlouvu dle GDPR',
            'Sjednejte výpovědní podmínky pro případ ukončení spolupráce',
            'Vyberte správný smluvní typ: průběžné výkony = smlouva o službách, konkrétní výstup = smlouva o dílo',
            'Smlouva musí být písemná — e-mailová korespondence je nejistý důkaz při sporu',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Smlouva o průběžném poskytování služeb — správa sítí, účetnictví, IT podpora, poradenství nebo jiné opakující se výkony mezi podnikateli."
        lawyerSuitable="Služby s vysokou odpovědností (právní, finanční, lékařské poradenství), mezinárodní smlouvy o službách, smlouvy obsahující komplexní zpracování osobních údajů nebo exkluzivitu."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte smlouvu o službách online">
        <p>
          Formulář vás provede popisem služeb, cenou i výpovědí. PDF ke stažení ihned.
        </p>
        <p className="post-cta__action">
          <TrackedLink
            href="/sluzby"
            eventName="blog_cta_click"
            eventParams={{ surface: 'blog_article', cta_type: 'final_primary', destination: '/sluzby' }}
            className="site-button-primary w-full sm:w-auto"
          >
            Vytvořit smlouvu o službách
          </TrackedLink>
        </p>
        <p className="post-small">Od 99 Kč · Dle OZ · Platné pro 2026</p>
      </ArticleCta>
      {/* ── RELATED ─────────────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/smlouva-o-sluzbach', label: 'Smlouva o službách — přehled' },
          { href: '/blog/smlouva-o-dilo-2026', label: 'Smlouva o dílo' },
          { href: '/blog/smlouva-o-spolupraci-2026', label: 'Smlouva o spolupráci' },
          { href: '/blog/nda-smlouva-mlcenlivost', label: 'NDA smlouva' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/smlouva-o-sluzbach-2026" cluster="prace" />
      <RelatedArticles currentSlug="smlouva-o-sluzbach-2026" />
    </article>
  );
}
