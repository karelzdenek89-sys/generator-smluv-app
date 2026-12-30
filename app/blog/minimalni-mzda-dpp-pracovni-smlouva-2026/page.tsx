import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ArticlePageLayout from '@/app/components/blog/ArticlePageLayout';
import { DPP_MAX_HOURS_PER_YEAR } from '@/lib/legal-constants-2026';
import {
  DPP_THRESHOLD_2027_SOURCE,
  LABOR_RATES_2026,
  LABOR_RATES_2027,
  MINIMUM_WAGE_2027_SOURCE,
  formatHourlyMinimum,
} from '@/lib/legal/labor-rates';
import { getBlogHreflangAlternates } from '@/lib/seo/blog-hreflang-clusters';
import { canonicalUrl } from '@/lib/seo/site';

const SLUG = 'minimalni-mzda-dpp-pracovni-smlouva-2026';

export const metadata = {
  ...blogArticlePageMetadata(SLUG, {
    title: 'Minimální mzda 2026 a 2027: DPP a pracovní smlouva',
    description:
      `Minimální mzda v roce 2027 při 40 hodinách týdně činí ${LABOR_RATES_2027.monthlyMinimum.toLocaleString('cs-CZ')} Kč měsíčně nebo ${formatHourlyMinimum(LABOR_RATES_2027.hourlyMinimum)} Kč za hodinu. Porovnejte sazby a hranice pojištění u DPP s rokem 2026.`,
  }),
  alternates: {
    canonical: canonicalUrl(`/blog/${SLUG}`),
    languages: getBlogHreflangAlternates(SLUG),
  },
};

export default function MinimalniMzdaDppPracovniSmlouva2026Page() {
  return (
    <ArticlePageLayout
      category="Práce a zaměstnání"
      readTime="7 min"
      dateTime="2026-06-13"
      dateLabel="13. června 2026"
      dateModified="2026-12-30"
      dateModifiedLabel="30. prosince 2026"
      breadcrumbLabel="Minimální mzda 2026 a 2027"
      slug="minimalni-mzda-dpp-pracovni-smlouva-2026"
      title="Minimální mzda 2026 a 2027: DPP a pracovní smlouva"
      intro={`Od 1. ledna 2027 činí minimální mzda při stanovené pracovní době 40 hodin týdně ${LABOR_RATES_2027.monthlyMinimum.toLocaleString('cs-CZ')} Kč hrubého měsíčně nebo ${formatHourlyMinimum(LABOR_RATES_2027.hourlyMinimum)} Kč za hodinu. U dohody o provedení práce (DPP) rozhoduje pro doplatek hodinové minimum. Platí i pro krátkou brigádu s odměnou pod hranicí pojištění.`}
      toc={[
        { href: '#castky-2026', label: 'Měsíční a hodinové minimum v letech 2026 a 2027' },
        { href: '#dpp-brigady', label: 'Co to znamená pro DPP a krátké brigády' },
        { href: '#pracovni-smlouva', label: 'Co zkontrolovat v pracovní smlouvě' },
        { href: '#kontrolni-seznam', label: 'Kontrolní seznam před podpisem' },
        { href: '#oficialni-zdroje', label: 'Oficiální zdroje' },
      ]}
      primaryAction={{
        title: 'Připravujete dohodu o provedení práce?',
        body: 'Ve formuláři vyplníte druh práce, dobu trvání dohody, rozsah práce a odměnu.',
        buttonLabel: 'Vytvořit DPP',
        href: '/dpp',
      }}
      trustBox={{
        generatorSuitable:
          'Běžná DPP nebo pracovní smlouva s jasným rozsahem práce a způsobem odměňování.',
        lawyerSuitable:
          'Složité mzdové struktury, více zaměstnavatelů u jednoho dohodáře, spory o doplatek do minimální mzdy nebo kontrola inspekce práce.',
      }}
      finalAction={{
        title: 'Potřebujete i pracovní smlouvu?',
        body: 'Ve formuláři pracovní smlouvy vyplníte druh práce, místo výkonu a den nástupu.',
        buttonLabel: 'Vytvořit pracovní smlouvu',
        href: '/pracovni',
      }}
      relatedLinks={[
        { href: '/dpp', label: 'DPP — formulář online' },
        { href: '/pracovni', label: 'Pracovní smlouva' },
        { href: '/blog/flexinovela-zakoniku-prace-2026', label: 'Flexinovela zákoníku práce' },
        { href: '/blog/dpp-dpc-porovnani-2026', label: 'DPP nebo DPČ' },
        { href: '/blog/dpp-dohoda-provedeni-prace', label: 'Průvodce DPP' },
        { href: '/blog/expat/minimum-wage-dpp-czechia-2026-guide-en', label: 'English guide (expats)' },
        { href: '/blog/expat/minimum-wage-dpp-czechia-2026-guide-ua', label: 'Гід українською' },
      ]}
    >
      <section id="castky-2026">
        <h2>
          1. Měsíční a hodinové minimum v letech 2026 a 2027
        </h2>
        <p>Pro stanovenou pracovní dobu 40 hodin týdně platí tyto hrubé částky.</p>
        <ul>
          {[LABOR_RATES_2026, LABOR_RATES_2027].map((rates) => (
            <li key={rates.year}>
              <strong>Rok {rates.year}</strong> — {rates.monthlyMinimum.toLocaleString('cs-CZ')} Kč měsíčně
              nebo {formatHourlyMinimum(rates.hourlyMinimum)} Kč za hodinu.
            </li>
          ))}
        </ul>
        <p>
          Při sjednaném kratším úvazku se měsíční minimum poměrně snižuje. Například při 20 hodinách
          týdně místo 40 a odpracování celého měsíce činí v roce 2027{' '}
          {(LABOR_RATES_2027.monthlyMinimum / 2).toLocaleString('cs-CZ')} Kč. Hodinové minimum
          zůstává {formatHourlyMinimum(LABOR_RATES_2027.hourlyMinimum)} Kč. Pokud je však pro daný
          provoz stanovena kratší týdenní pracovní doba přímo zákonem, hodinové minimum se úměrně zvýší.
        </p>
      </section>
      <section id="dpp-brigady">
        <h2>
          2. Co to znamená pro DPP a krátké brigády
        </h2>
        <p>
          U DPP přepočítejte odměnu na jednu odpracovanou hodinu, i když jste sjednali částku za celý úkol.
          Pokud odměna nedosáhne příslušného hodinového minima, zaměstnavatel musí rozdíl doplatit.
          Do porovnání se nezahrnují například příplatky za noční práci, práci ve svátek nebo o víkendu.
        </p>
        <ul>
          <li>
            <strong>Hodiny za kalendářní rok.</strong> U stejného zaměstnavatele se sčítají hodiny práce ze všech
            DPP. Běžný limit je {DPP_MAX_HOURS_PER_YEAR} hodin. Doba čerpání dovolené se do něj nezapočítává.
          </li>
          <li>
            <strong>Příjmy za kalendářní měsíc.</strong> Sečtěte započitatelné hrubé příjmy ze všech DPP
            u stejného zaměstnavatele. Účast na sociálním a zdravotním pojištění vzniká už při dosažení{' '}
            {LABOR_RATES_2026.dppMonthlyThreshold.toLocaleString('cs-CZ')} Kč v roce 2026 nebo{' '}
            {LABOR_RATES_2027.dppMonthlyThreshold.toLocaleString('cs-CZ')} Kč od 1. ledna 2027.
            Příjmy z DPP u různých zaměstnavatelů se pro tento účel nesčítají.
          </li>
        </ul>
        <p>
          Do písemné DPP uveďte sjednané práce, dobu trvání dohody, výši odměny a podmínky jejího poskytování.
          U dohody přes přelom roku ověřte, že odměna za lednovou práci splní nové minimum.
        </p>
      </section>
      <section id="pracovni-smlouva">
        <h2>
          3. Co zkontrolovat v pracovní smlouvě
        </h2>
        <p>
          Písemná pracovní smlouva musí obsahovat druh práce, místo nebo místa výkonu práce a den nástupu.
          Mzdu lze sjednat ve smlouvě, stanovit vnitřním předpisem nebo určit mzdovým výměrem.
          Musí být jasná před začátkem práce, za kterou přísluší.
        </p>
        <p>
          Pro případný doplatek ke mzdě se předem sjedná, stanoví nebo určí, zda se použije měsíční,
          nebo hodinové minimum. Pokud se způsob porovnání předem neurčí, použije se hodinové minimum.
          Zaměstnavatel musí případný rozdíl doplatit.
        </p>
      </section>
      <section id="kontrolni-seznam">
        <h2>
          4. Kontrolní seznam před podpisem
        </h2>
        <ul>
          {[
            'Je jasné, jaká je výše mzdy nebo odměny a jak se počítá?',
            'Odpovídá částka minimu platnému v měsíci, kdy práci vykonáváte?',
            'Vejdete se se všemi DPP u stejného zaměstnavatele do ročního limitu hodin?',
            'Dosáhne součet příjmů z těchto DPP v daném měsíci hranice pojištění?',
            'Obsahuje smlouva nebo dohoda povinné údaje?',
            'Víte, jak se eviduje pracovní doba a kdy dostanete zaplaceno?',
          ].map((item) => (
            <li key={item}>
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section id="oficialni-zdroje">
        <h2>5. Oficiální zdroje</h2>
        <ul>
          <li>
            <a href="https://ppropo.mpsv.cz/XVIII1Minimalnimzdaanejnizsiurov" rel="noopener noreferrer" target="_blank">
              MPSV — minimální mzda v letech 2026 a 2027 a pravidla doplatku
            </a>
          </li>
          <li>
            <a href="https://ppropo.mpsv.cz/zakon_262_2006" rel="noopener noreferrer" target="_blank">
              Zákoník práce — zejména § 34, 75, 77, 111, 113 a 138
            </a>
          </li>
          <li>
            <a href={MINIMUM_WAGE_2027_SOURCE} rel="noopener noreferrer" target="_blank">
              e-Sbírka — minimální mzda pro rok 2027 (č. 171/2026 Sb.)
            </a>
          </li>
          <li>
            <a href={DPP_THRESHOLD_2027_SOURCE} rel="noopener noreferrer" target="_blank">
              e-Sbírka — rozhodný příjem u DPP pro rok 2027 (č. 184/2026 Sb.)
            </a>
          </li>
          <li>
            <a
              href="https://www.vzp.cz/o-nas/tiskove-centrum/otazky-tydne/zmeny-u-odvodu-na-zdravotnim-pojisteni-pro-dpp-a-dpc-2027"
              rel="noopener noreferrer"
              target="_blank"
            >
              VZP — hranice zdravotního pojištění v letech 2026 a 2027
            </a>
          </li>
        </ul>
      </section>
    </ArticlePageLayout>
  );
}
