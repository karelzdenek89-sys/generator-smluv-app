import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import Link from 'next/link';
import ArticleInlineCta from '@/app/components/blog/ArticleInlineCta';
import ArticleTrustBox from '@/app/components/blog/ArticleTrustBox';
import RelatedContracts from '@/app/components/RelatedContracts';
import BlogArticleSchemas from '@/app/components/seo/BlogArticleSchemas';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { ArticleBreadcrumb, ArticleCta, ArticleLinks, ArticleMeta, ArticleToc } from '@/app/components/blog/ArticleParts';
import RelatedArticles from '@/app/components/blog/RelatedArticles';

export const metadata = blogArticlePageMetadata("podnajemni-smlouva-2026", {
  title: "Podnájemní smlouva 2026: obsah a souhlas pronajímatele",
  description: "Průvodce podnájemní smlouvou pro rok 2026. Kdy potřebujete souhlas pronajímatele, co musí smlouva obsahovat, práva podnájemce a nejčastější chyby při podnájmu bytu.",
  keywords: ['podnájemní smlouva',
    'podnájem bytu 2026',
    'podnájemní smlouva vzor',
    'souhlas pronajímatele podnájem',
    'podnájem práva podnájemce',
    'podnájemní smlouva chyby',],
});

export default function PodnajemniSmlouvaPage() {
  return (
    <article className="site-frame post">
      <BlogArticleSchemas slug="podnajemni-smlouva-2026" />
      {/* Breadcrumb */}
      <ArticleBreadcrumb current="Podnájemní smlouva 2026" />
      {/* Article header */}
      <header>
        <h1>
          Podnájemní smlouva 2026: obsah a souhlas pronajímatele
        </h1>
        <p className="post-lead">
          Podnájem je situace, kdy nájemce přenechá byt nebo jeho část třetí osobě — podnájemci.
          Bez správně sepsané smlouvy a (zpravidla) souhlasu pronajímatele riskujete výpověď z nájmu.
          Přečtěte si, na co si dát pozor, než podnájem uzavřete.
        </p>
        <ArticleMeta
          category="Bydlení"
          readTime="8 min čtení"
          dateTime="2026-04-02"
          dateLabel="2. dubna 2026"
        />
        <ArticleCta title="Potřebujete podnájemní smlouvu?">
          <p>Vytvořte podnájemní smlouvu online — s právem podnájemce, povinnostmi, výší podnájemného a výpovědními podmínkami. PDF ihned.</p>
          <p className="post-cta__action">
            <Link
              href="/podnajem"
              className="site-button-primary w-full sm:w-auto"
            >
              Vytvořit podnájemní smlouvu
            </Link>
          </p>
        </ArticleCta>
      </header>
      {/* Table of contents */}
      <div className="post-folds">
        <ArticleToc
          items={[
            { href: '#co-je-podnajem', label: 'Co je podnájem a jak se liší od nájmu' },
            { href: '#souhlas-pronajimatele', label: 'Souhlas pronajímatele — kdy je povinný' },
            { href: '#co-musi-obsahovat', label: 'Co musí podnájemní smlouva obsahovat' },
            { href: '#prava-podnajemce', label: 'Práva a povinnosti podnájemce' },
            { href: '#skonceni-podnajem', label: 'Ukončení podnájmu' },
            { href: '#nejcastejsi-chyby', label: 'Nejčastější chyby' },
            { href: '#zaver', label: 'Shrnutí' },
          ]}
        />
        <InformativeDisclaimer />
      </div>
      {/* ── SECTION 1 ───────────────────────────── */}
      <section id="co-je-podnajem">
        <h2>1. Co je podnájem a jak se liší od nájmu</h2>
        <p>
          Podnájem bytu je upraven zejména § 2274 až 2276 občanského zákoníku. Nájemce (ten, kdo má byt pronajatý
          od vlastníka) přenechá byt nebo jeho část podnájemci za úplatu. Vlastník nemovitosti se
          podnájemního vztahu přímo neúčastní — smluvní vztah je pouze mezi nájemcem a podnájemcem.
        </p>
        <div className="post-table" role="region" aria-label="Co je podnájem a jak se liší od nájmu" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Vlastnost</th>
                <th scope="col">Nájem</th>
                <th scope="col">Podnájem</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Pronajímatel</td>
                <td>Vlastník nemovitosti</td>
                <td>Nájemce (ne vlastník)</td>
              </tr>
              <tr>
                <td>Právní základ</td>
                <td>§ 2201 OZ</td>
                <td>§ 2274 až 2276 OZ</td>
              </tr>
              <tr>
                <td>Souhlas třetí strany</td>
                <td>Nepotřebný</td>
                <td>Zpravidla souhlas vlastníka</td>
              </tr>
              <tr>
                <td>Ochrana</td>
                <td>Silná (OZ + zákon)</td>
                <td>Slabší než u nájmu</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="post-note">
          <strong>Důležité:</strong> Podnájemní smlouva nemůže dát podnájemci větší práva, než má nájemce
          sám ze své nájemní smlouvy. Pokud nájemní smlouva podnájem zakazuje nebo omezuje, platí tato omezení i pro podnájemce.
        </p>
      </section>
      {/* ── SECTION 2 ───────────────────────────── */}
      <section id="souhlas-pronajimatele">
        <h2>2. Souhlas pronajímatele — kdy je povinný</h2>
        <p>
          Zákon rozlišuje dvě situace podle toho, zda nájemce v bytě sám bydlí:
        </p>
        <div className="rows">
          <div>
            <p><strong>Nájemce v bytě bydlí</strong></p>
            <p>
              Nájemce přijme do bytu další osobu (podnájemce), ale sám v bytě nadále bydlí.
              V tomto případě <strong>souhlas pronajímatele není ze zákona nutný</strong>,
              ale nájemce musí pronajímatele o záměru informovat.
            </p>
            <p className="post-small">§ 2274 OZ</p>
          </div>
          <div>
            <p><strong>Nájemce v bytě nebydlí</strong></p>
            <p>
              Nájemce přenechá celý byt podnájemci a sám tam nebydlí.
              V tomto případě <strong>je souhlas pronajímatele povinný</strong>.
              Podnájem bez souhlasu může vést k výpovědi nájemní smlouvy.
            </p>
            <p className="post-small">§ 2275 OZ</p>
          </div>
        </div>
        <p className="post-note">
          <strong>Doporučení:</strong> Vždy si vyžádejte souhlas pronajímatele písemně — i v případech,
          kde zákon výslovně nevyžaduje. Chrání to nájemce i podnájemce před budoucími spory.
        </p>
      </section>
      {/* ── SECTION 3 ───────────────────────────── */}
      <section id="co-musi-obsahovat">
        <h2>3. Co musí podnájemní smlouva obsahovat</h2>
        <div className="rows">
          {[
            { t: 'Identifikace stran', d: 'Nájemce (jako „pronajímatel" v podnájemní smlouvě) a podnájemce — jméno, adresa, datum narození nebo IČO.' },
            { t: 'Přesné označení předmětu', d: 'Adresa, číslo bytu, podlaží, velikost. Pokud se podnajímá jen část — přesný popis pokoje nebo místnosti.' },
            { t: 'Výše podnájemného', d: 'Měsíční částka podnájemného a způsob úhrady. Zálohy na energie — jejich výše a způsob vyúčtování.' },
            { t: 'Doba podnájmu', d: 'Na dobu určitou (datum začátku a konce) nebo neurčitou. Délka nesmí překročit dobu nájemní smlouvy nájemce.' },
            { t: 'Stav předmětu podnájmu', d: 'Předávací protokol s popisem stavu bytu a vybavení. Fotodokumentace jako příloha chrání obě strany.' },
            { t: 'Výpovědní podmínky', d: 'Výpovědní doba, důvody výpovědi. Podnájemce nemá zákonnou ochranu před výpovědí jako nájemce.' },
          ].map(i => (
            <div key={i.t}>
              <p><strong>{i.t}</strong></p>
              <p>{i.d}</p>
            </div>
          ))}
        </div>
        <p>
          <Link href="/podnajem" className="link-gold-elegant post-cta__link">
            Vytvořit podnájemní smlouvu se všemi náležitostmi
          </Link>
        </p>
      </section>
      {/* ── SECTION 4 ───────────────────────────── */}
      <section id="prava-podnajemce">
        <h2>4. Práva a povinnosti podnájemce</h2>
        <p>
          Podnájemce má výrazně slabší právní ochranu než nájemce. Klíčové rozdíly:
        </p>
        <div className="rows">
          <div>
            <p><strong>Podnájemce nemá zákonnou ochranu před výpovědí</strong></p>
            <p>
              Na rozdíl od nájemce nemá podnájemce zákonem chráněné výpovědní důvody. Nájemce
              může podnájem vypovědět podle podmínek sjednaných ve smlouvě — proto je důležité
              výpovědní podmínky přesně sjednat.
            </p>
          </div>
          <div>
            <p><strong>Skončení nájmu = skončení podnájmu</strong></p>
            <p>
              Pokud skončí nájemní smlouva nájemce (výpověď od vlastníka, konec doby určité),
              automaticky zaniká i podnájem — bez ohledu na to, jak je podnájemní smlouva sepsána.
              Podnájemce nemá vůči vlastníkovi žádný nárok na pokračování bydlení.
            </p>
          </div>
          <div>
            <p><strong>Kauce (jistota)</strong></p>
            <p>
              Nájemce může po podnájemci požadovat kauci (jistotu) — maximálně trojnásobek
              měsíčního podnájemného. Kauci musí vrátit při skončení podnájmu, pokud nevznikly
              škody nebo dluhy.
            </p>
          </div>
        </div>
      </section>
      {/* ── MID CTA ─────────────────────────────── */}
      <ArticleInlineCta
        title="Chcete mít podnájem právně v pořádku?"
        body="Podnájemní smlouva na SmlouvaHned obsahuje přesné označení předmětu, výši podnájemného, kauce a výpovědní podmínky. Připraveno dle OZ 2026."
        buttonLabel="Vytvořit podnájemní smlouvu"
        href="/podnajem"
      />
      {/* ── SECTION 5 ───────────────────────────── */}
      <section id="skonceni-podnajem">
        <h2>5. Ukončení podnájmu</h2>
        <p>
          Podnájem lze ukončit několika způsoby:
        </p>
        <ul>
          {[
            { t: 'Uplynutí doby', d: 'Podnájem na dobu určitou skončí automaticky uplynutím sjednané doby. Nevyžaduje výpověď.' },
            { t: 'Výpověď nájemce', d: 'Nájemce může dát podnájemci výpověď dle podmínek smlouvy. Výpovědní dobu si strany sjednají — zákon ji výslovně nestanoví.' },
            { t: 'Výpověď podnájemce', d: 'Podnájemce může smlouvu vypovědět dle sjednaných podmínek nebo dohodou.' },
            { t: 'Dohoda', d: 'Kdykoliv se strany dohodnou na ukončení — doporučujeme písemnou formu.' },
            { t: 'Zánik nájemní smlouvy', d: 'Skončí-li nájemní smlouva nájemce (výpověď od vlastníka), zanikne automaticky i podnájem.' },
          ].map(i => (
            <li key={i.t}>
              <strong>{i.t}:</strong>{' '}
              <span>{i.d}</span>
            </li>
          ))}
        </ul>
      </section>
      {/* ── SECTION 6 ───────────────────────────── */}
      <section id="nejcastejsi-chyby">
        <h2>6. Nejčastější chyby</h2>
        <div className="rows">
          {[
            { n: '1', title: 'Podnájem bez souhlasu pronajímatele', body: 'Nájemce přenechá celý byt podnájemci bez souhlasu vlastníka. Výsledek: výpověď z nájmu, která automaticky ukončí i podnájem — a podnájemce skončí na ulici bez právní ochrany.' },
            { n: '2', title: 'Žádná předávací dokumentace', body: 'Byt se předá bez protokolu a fotodokumentace. Při skončení podnájmu nastane spor o stav bytu a vrácení kauce — bez důkazů se těžko hájí nájemce i podnájemce.' },
            { n: '3', title: 'Podnájem na delší dobu než nájemní smlouva', body: 'Nájemní smlouva nájemce je do 31. 12. 2026 a podnájemní smlouva je uzavřena do 30. 6. 2027. Podnájem přesto skončí nejpozději s nájmem (§ 2278 OZ), i když je sjednán na delší dobu.' },
            { n: '4', title: 'Žádná výpovědní podmínka', body: 'Smlouva výpovědní podmínky neobsahuje. Zvláštní pravidla pro výpověď podnájmu bytu zákon nemá, takže bez ujednání může vzniknout spor o to, jak a kdy podnájem skončí.' },
            { n: '5', title: 'Podnájemné vyšší než nájemné', body: 'Nájemce si chce na podnájmu vydělat více, než platí vlastníkovi. To samo o sobě zákon nezakazuje, ale může být v rozporu s nájemní smlouvou — vždy zkontrolujte, co nájemní smlouva říká.' },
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
            'Podnájem celého bytu (bez nájemce) vyžaduje písemný souhlas pronajímatele',
            'Podnájemní smlouva nemůže dát podnájemci více práv, než má nájemce sám',
            'Podnájem skončí nejpozději s nájmem, i když je sjednán na delší dobu',
            'Vždy sepište předávací protokol s fotodokumentací',
            'Sjednejte výpovědní podmínky — zvláštní pravidla pro výpověď podnájmu bytu zákon nemá',
            'Skončením nájmu nájemce automaticky zaniká i podnájem — podnájemce nemá ochranu vůči vlastníkovi',
          ].map(t => (
            <li key={t}>
              {t}
            </li>
          ))}
        </ul>
      </section>
      {/* ── TRUST BOX ───────────────────────────── */}
      <ArticleTrustBox
        generatorSuitable="Standardní podnájem bytu nebo pokoje mezi fyzickými osobami, kde nájemní smlouva podnájem nezakazuje a pronajímatel dal souhlas. Pokrývá předmět, podnájemné, kauci a výpovědní podmínky."
        lawyerSuitable="Podnájem komerčních prostor, spory s pronajímatelem o platnost podnájmu, situace kde nájemní smlouva obsahuje omezení nebo zákaz podnájmu."
      />
      {/* ── FINAL CTA ───────────────────────────── */}
      <ArticleCta title="Vytvořte podnájemní smlouvu online">
        <p>
          Formulář vás provede každou částí smlouvy — od předmětu podnájmu po výpovědní podmínky. PDF ihned.
        </p>
        <p className="post-cta__action">
          <Link
            href="/podnajem"
            className="site-button-primary w-full sm:w-auto"
          >
            Vytvořit podnájemní smlouvu
          </Link>
        </p>
        <p className="post-small">Od 99 Kč · Dle OZ · Platné pro 2026</p>
      </ArticleCta>
      {/* ── RELATED ─────────────────────────────── */}
      <ArticleLinks
        links={[
          { href: '/podnajemni-smlouva', label: 'Podnájemní smlouva — přehled' },
          { href: '/blog/najemni-smlouva-vzor-2026', label: 'Nájemní smlouva' },
          { href: '/najem', label: 'Vytvořit nájemní smlouvu' },
          { href: '/', label: 'Všechny smlouvy' },
        ]}
      />
      <RelatedContracts currentHref="/blog/podnajemni-smlouva-2026" cluster="bydleni" />
      <RelatedArticles currentSlug="podnajemni-smlouva-2026" />
    </article>
  );
}
