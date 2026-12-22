import { blogArticlePageMetadata } from '@/lib/seo/blog-page-metadata';
import ArticlePageLayout from '@/app/components/blog/ArticlePageLayout';

export const metadata = blogArticlePageMetadata('smlouva-o-dilo-freelancer-2026');

export default function SmlouvaODiloFreelancer2026Page() {
  return (
    <ArticlePageLayout
      category="Podnikání a zakázky"
      readTime="9 min"
      dateTime="2026-07-01"
      dateLabel="1. července 2026"
      breadcrumbLabel="Smlouva o dílo pro freelancera"
      slug="smlouva-o-dilo-freelancer-2026"
      title="Smlouva o dílo pro freelancera 2026: Ochrana před nezaplacením a licence k výsledku"
      intro="Freelancer nebo OSVČ bez smlouvy spoléhá na ústní dohodu — a ta se při sporu špatně dokazuje. Smlouva o dílo by měla jasně popsat, co se dodá, kdy se platí, kdo vlastní výsledek a jak se řeší změny rozsahu. Tento průvodce shrnuje praktické body pro rok 2026."
      toc={[
        { href: '#proc-smlouva', label: 'Proč freelancer potřebuje smlouvu o dílo' },
        { href: '#predmet-cena', label: 'Předmět díla a cena' },
        { href: '#autorska-prava', label: 'Autorská práva a licence' },
        { href: '#viceprace', label: 'Vícepráce a změny' },
        { href: '#chyby', label: 'Nejčastější chyby' },
      ]}
      primaryAction={{
        title: 'Potřebujete smlouvu o dílo?',
        body: 'Generátor SmlouvaHned vás provede popisem díla, cenou, termíny a předáním — včetně ustanovení o autorských právech.',
        buttonLabel: 'Vytvořit smlouvu o dílo',
        href: '/smlouva-o-dilo',
      }}
      trustBox={{
        generatorSuitable:
          'Jednorázové zakázky pro OSVČ — web, design, text, fotografie, drobné stavební práce, konzultace s konkrétním výstupem.',
        lawyerSuitable:
          'Velké IT projekty s komplexními licencemi, stavební díla s vysokou hodnotou, spory o švarcsystém nebo mezinárodní B2B smlouvy.',
      }}
      finalAction={{
        title: 'Spolupráce bez konkrétního výsledku?',
        body: 'Pro průběžné služby nebo spolupráci OSVČ zvažte smlouvu o spolupráci nebo smlouvu o poskytování služeb.',
        buttonLabel: 'Vytvořit smlouvu o spolupráci',
        href: '/spoluprace',
      }}
      relatedLinks={[
        { href: '/smlouva-o-dilo', label: 'Smlouva o dílo — formulář' },
        { href: '/blog/smlouva-o-dilo-2026', label: 'Průvodce smlouvou o dílo' },
        { href: '/blog/autorska-prava-smlouva-o-dilo-2026', label: 'Autorská práva' },
        { href: '/blog/viceprace-smlouva-o-dilo-2026', label: 'Vícepráce' },
        { href: '/blog/svarcsystem-osvc-2026', label: 'Švarcsystém' },
      ]}
    >
      <section id="proc-smlouva">
        <h2>
          1. Proč freelancer potřebuje smlouvu o dílo
        </h2>
        <p>
          Smlouva o dílo (§ 2586 a násl. OZ) se hodí tam, kde zhotovitel dodává konkrétní
          výsledek — ne průběžnou činnost. Freelancer tak má písemně zachyceno, co přesně
          dodá, za kolik a do kdy. Objednatel zase ví, kdy a za jakých podmínek přebírá dílo.
        </p>
        <p>
          Bez smlouvy hrozí nejasnosti u rozsahu práce, termínu platby i vlastnictví výsledku.
          U opakované spolupráce může inspekce práce posuzovat vztah jako závislou práci —
          proto je důležité správně zvolit typ smlouvy.
        </p>
      </section>
      <section id="predmet-cena">
        <h2>2. Předmět díla a cena</h2>
        <p>
          Předmět díla musí být popsán tak, aby bylo možné posoudit, zda byl výsledek dodán.
          U webu jde o konkrétní funkcionalitu, u designu o počet návrhů a formáty, u textu o
          rozsah a účel. Cena může být pevná, položková nebo s milníky — důležité je, aby
          odpovídala dohodnutému rozsahu.
        </p>
        <ul>
          {[
            'Záloha a doplatek — kdy se platí a co spouští fakturaci.',
            'Splatnost faktury — typicky 14–30 dnů od předání díla.',
            'Akceptace díla — jak objednatel potvrdí, že výsledek odpovídá smlouvě.',
            'Sankce za prodlení — smluvní pokuta nebo úrok z prodlení.',
          ].map((item) => (
            <li key={item}>
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section id="autorska-prava">
        <h2>
          3. Autorská práva a licence
        </h2>
        <p>
          Autor díla je zpravidla zhotovitel — freelancer. Majetková autorská práva
          převést nelze, objednatel proto získává licenci, tedy oprávnění dílo užít. U běžných
          zakázek stačí nevýhradní licence pro daný účel; u exkluzivního užití je třeba
          výslovně sjednat výhradní licenci.
        </p>
        <p>
          Bez ujednání platí, že autor díla na objednávku poskytl licenci k účelu smlouvy
          (§ 61 autorského zákona). Užití k jinému účelu, úpravy nebo předání dalším osobám
          pak mohou být sporné, proto rozsah licence sjednejte výslovně. Pro počítačové programy
          na objednávku platí zvláštní pravidlo (§ 58 odst. 7 autorského zákona).
        </p>
      </section>
      <section id="viceprace">
        <h2>4. Vícepráce a změny</h2>
        <p>
          Změny rozsahu jsou běžné — klient chce navíc stránku, další kolo úprav nebo
          rozšíření funkcionality. Ve smlouvě by mělo být, jak se vícepráce oceňují a kdo je
          musí písemně schválit. Bez toho hrozí spor o cenu i termín dokončení.
        </p>
      </section>
      <section id="chyby">
        <h2>5. Nejčastější chyby</h2>
        <ul>
          {[
            'Neurčitý popis díla — „vytvoření webu" bez specifikace rozsahu.',
            'Chybějící ustanovení o autorských právech.',
            'Platba až po akceptaci bez definice, co akceptace znamená.',
            'Použití DPP místo smlouvy o dílo u projektového výstupu.',
            'Absence pravidel pro vícepráce a změny zadání.',
          ].map((item) => (
            <li key={item}>
              {item}
            </li>
          ))}
        </ul>
      </section>
    </ArticlePageLayout>
  );
}
