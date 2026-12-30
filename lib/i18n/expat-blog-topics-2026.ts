import type { ExpatBlogArticle, ExpatBlogContractKey, ExpatBlogSection } from '@/lib/i18n/expat-blog-articles';
import { getExpatSeoHref } from '@/lib/i18n/expat-seo-landings';
import { withLocale } from '@/lib/locale';
import {
  DPC_MONTHLY_THRESHOLD_2026_CZK,
  DPC_MONTHLY_THRESHOLD_2027_CZK,
  DPP_MAX_HOURS_PER_YEAR,
} from '@/lib/legal-constants-2026';
import { DPP_THRESHOLD_2027_SOURCE, LABOR_RATES_2026, LABOR_RATES_2027 } from '@/lib/legal/labor-rates';

const FLEXINOVELA_MPSV_URL = 'https://mpsv.gov.cz/jake-zmeny-prinasi-flexibilni-novela-zakoniku-prace-';
const LABOUR_CODE_MPSV_URL = 'https://ppropo.mpsv.cz/zakon_262_2006';
const INSURANCE_VZP_URL = 'https://www.vzp.cz/o-nas/tiskove-centrum/otazky-tydne/zmeny-u-odvodu-na-zdravotnim-pojisteni-pro-dpp-a-dpc-2027';

const HUB_EN = 'foreigners-czech-contracts-guide-en';
const HUB_UA = 'foreigners-czech-contracts-guide-ua';
const DATE_EN = '29 May 2026';
const DATE_TIME = '2026-05-29';
const DATE_UA = '29. května 2026';

function topicEn(
  contractKey: ExpatBlogContractKey,
  opts: {
    slug: string;
    title: string;
    excerpt: string;
    intro: string;
    keywords: string[];
    readTime: string;
    builderHref: string;
    seoLandingHref?: string;
    sections: ExpatBlogSection[];
    primaryCta: ExpatBlogArticle['primaryCta'];
    finalCta?: ExpatBlogArticle['finalCta'];
    trust: ExpatBlogArticle['trustBox'];
    dateModified?: string;
    officialSources?: ExpatBlogArticle['officialSources'];
    relatedSlugs: string[];
  },
): ExpatBlogArticle {
  const sections =
    contractKey === 'lease'
      ? [
          ...opts.sections,
          {
            id: 'translation-annex',
            title: 'Czech contract + complete English translation',
            paragraphs: [
              'For rental agreements, the PDF contains the Czech lease first, then a complete English translation of every article.',
              'The translation helps you understand every clause before signing; it is not a certified translation for authorities.',
            ],
          },
        ]
      : opts.sections;
  return {
    slug: opts.slug,
    audience: 'en',
    contractKey,
    category: 'For foreigners (EN)',
    readTime: opts.readTime,
    dateLabel: DATE_EN,
    dateTime: DATE_TIME,
    title: opts.title,
    excerpt: opts.excerpt,
    intro: opts.intro,
    keywords: opts.keywords,
    builderHref: opts.builderHref,
    seoLandingHref: opts.seoLandingHref,
    expatHubHref: '/en',
    toc: sections.map((s, i) => ({ href: `#${s.id}`, label: `${i + 1}. ${s.title}` })),
    sections,
    primaryCta: opts.primaryCta,
    finalCta:
      opts.finalCta ?? {
        title: opts.primaryCta.title,
        body:
          opts.builderHref === '/spoluprace' || opts.builderHref === '/smlouva-o-dilo'
            ? 'The linked form interface is available only in Czech. Fill it in to generate a Czech PDF after payment.'
            : 'Open the English form, fill in your details, and download the Czech PDF with its complete English translation after payment.',
        buttonLabel: opts.primaryCta.buttonLabel,
      },
    trustBox: opts.trust,
    disclaimer: {
      heading: 'Informational content — not legal services',
      body:
        'This article explains typical Czech contract practice in plain language. SmlouvaHned does not provide legal services within the meaning of Czech Act No. 85/1996 Coll., on the legal profession. It is not a substitute for individual advice from a Czech attorney (advokát).',
      lawyerNote:
        'For disputes, complex employment, immigration filings or high-value transactions, consult a registered Czech attorney.',
    },
    ui: {
      breadcrumbBlog: 'Blog',
      readTime: 'read',
      tocTitle: 'Contents',
      relatedHub: 'All guides for foreigners',
      backToExpats: 'Expat contract overview',
      contractLinksTitle: 'Create this document',
    },
    dateModified: opts.dateModified,
    officialSources: opts.officialSources,
    relatedSlugs: opts.relatedSlugs,
  };
}

function topicUa(
  contractKey: ExpatBlogContractKey,
  opts: {
    slug: string;
    title: string;
    excerpt: string;
    intro: string;
    keywords: string[];
    readTime: string;
    builderHref: string;
    seoLandingHref?: string;
    sections: ExpatBlogSection[];
    primaryCta: ExpatBlogArticle['primaryCta'];
    finalCta?: ExpatBlogArticle['finalCta'];
    trust: ExpatBlogArticle['trustBox'];
    dateModified?: string;
    officialSources?: ExpatBlogArticle['officialSources'];
    relatedSlugs: string[];
  },
): ExpatBlogArticle {
  const sections =
    contractKey === 'lease'
      ? [
          ...opts.sections,
          {
            id: 'translation-annex',
            title: 'Чеський договір + повний український переклад',
            paragraphs: [
              'У PDF спочатку чеський договір оренди, потім повний український переклад кожної статті.',
              'Переклад допомагає зрозуміти кожну умову перед підписом; це не офіційний переклад для органів.',
            ],
          },
        ]
      : opts.sections;
  return {
    slug: opts.slug,
    audience: 'ua',
    contractKey,
    category: 'Для іноземців (UA)',
    readTime: opts.readTime,
    dateLabel: DATE_UA,
    dateTime: DATE_TIME,
    title: opts.title,
    excerpt: opts.excerpt,
    intro: opts.intro,
    keywords: opts.keywords,
    builderHref: opts.builderHref,
    seoLandingHref: opts.seoLandingHref,
    expatHubHref: '/ua',
    toc: sections.map((s, i) => ({ href: `#${s.id}`, label: `${i + 1}. ${s.title}` })),
    sections,
    primaryCta: opts.primaryCta,
    finalCta:
      opts.finalCta ?? {
        title: opts.primaryCta.title,
        body:
          opts.builderHref === '/spoluprace' || opts.builderHref === '/smlouva-o-dilo'
            ? 'Інтерфейс форми за посиланням доступний лише чеською. Після оплати ви отримаєте PDF чеською.'
            : 'Відкрийте форму українською, заповніть дані та завантажте PDF чеською після оплати.',
        buttonLabel: opts.primaryCta.buttonLabel,
      },
    trustBox: opts.trust,
    disclaimer: {
      heading: 'Інформаційний матеріал — не юридичні послуги',
      body:
        'Стаття пояснює типову чеську практику. SmlouvaHned не надає юридичних послуг у розумінні закону ЧР № 85/1996 Зб. про адвокатуру. Це не заміна індивідуальної консультації чеського адвоката (advokát).',
      lawyerNote:
        'При спорах, складному працевлаштуванні, імміграції або дорогих угодах зверніться до зареєстрованого чеського адвоката.',
    },
    ui: {
      breadcrumbBlog: 'Блог',
      readTime: 'читання',
      tocTitle: 'Зміст',
      relatedHub: 'Усі гіди для іноземців',
      backToExpats: 'Огляд договорів для іноземців',
      contractLinksTitle: 'Створити документ',
    },
    dateModified: opts.dateModified,
    officialSources: opts.officialSources,
    relatedSlugs: opts.relatedSlugs,
  };
}

/** EN + UA expat guides aligned with May 2026 Czech blog topics. */
export const EXPAT_BLOG_TOPICS_2026: ExpatBlogArticle[] = [
  topicEn('employment', {
    slug: 'flexinovela-labor-law-czechia-2026-guide-en',
    dateModified: '2026-12-30',
    title: 'Czech flexinovela and 2027 DPP/DPČ limits',
    excerpt:
      'Compare Czech DPP and DPČ insurance thresholds for 2026 and 2027. Check probation periods, working hours and remote work rules before signing.',
    intro:
      'If you work in Czechia, check which agreement you are signing. The flexinovela changed probation limits for employment contracts in 2025. The insurance thresholds for DPP and DPČ agreements change separately on 1 January 2027.',
    keywords: [
      'flexinovela Czech Republic',
      'labour code Czechia 2027',
      'DPP agreement foreigners',
      'employment contract Czechia',
    ],
    readTime: '8 min',
    builderHref: withLocale('/dpp', 'en'),
    seoLandingHref: getExpatSeoHref('en', 'employment'),
    sections: [
      {
        id: 'timeline',
        title: 'What changed and when',
        paragraphs: [
          'For probation periods agreed from 1 June 2025, the maximum you can agree in an employment contract is four months, or eight months for a managerial employee. For fixed-term employment, the agreed probation period also cannot exceed half the contract term.',
          'For example, on a six-month employment contract you can agree to at most three months of probation.',
        ],
      },
      {
        id: 'dpp-dpc',
        title: 'DPP and DPČ in practice',
        paragraphs: [
          `The standard DPP limit is ${DPP_MAX_HOURS_PER_YEAR} hours of work per calendar year across all your DPP agreements with one employer. On a DPČ you can work up to half the standard weekly hours on average, measured over the agreement term or a maximum of 52 weeks.`,
          'For either agreement, the employer normally has to share the written schedule or any change at least three days before the shift or scheduled period starts. You can agree on a different notice period.',
          'For Czech health insurance, add up your gross earnings for the calendar month from agreements of the same type with the same employer. Check DPP and DPČ separately.',
        ],
        bullets: [
          `DPP – social and public health insurance apply from CZK ${LABOR_RATES_2026.dppMonthlyThreshold.toLocaleString('en-GB')} in 2026 and from CZK ${LABOR_RATES_2027.dppMonthlyThreshold.toLocaleString('en-GB')} starting 1 January 2027.`,
          `DPČ – the public health insurance threshold is CZK ${DPC_MONTHLY_THRESHOLD_2026_CZK.toLocaleString('en-GB')} in 2026 and CZK ${DPC_MONTHLY_THRESHOLD_2027_CZK.toLocaleString('en-GB')} from 1 January 2027. Reaching the threshold is enough.`,
        ],
      },
      {
        id: 'remote-work',
        title: 'Home office and remote work',
        paragraphs: [
          'Remote work generally requires a written agreement. Include the workplace, schedule, communication, expenses and how to end the arrangement.',
          'If you are pregnant or care for a child under nine, for example, your employer must give written reasons for refusing your written request to work remotely.',
        ],
      },
    ],
    primaryCta: {
      title: 'Create a DPP agreement (agreement to perform work)',
      body: 'Complete the DPP form in English and receive a Czech PDF with an English translation.',
      buttonLabel: 'Open DPP form (EN) →',
    },
    finalCta: {
      title: 'Need a standard employment contract instead?',
      body: 'Full-time or part-time employment — English guidance, Czech PDF output.',
      buttonLabel: 'Open employment contract form (EN) →',
      href: withLocale('/pracovni', 'en'),
    },
    trust: {
      generatorSuitable:
        'Standard employment contracts and DPP for typical hiring — short assignments, part-time help, ordinary full-time roles.',
      lawyerSuitable:
        'Labour inspections, suspected dependent work, collective issues, international assignments or disputed terminations.',
    },
    officialSources: [
      { label: 'MPSV – flexinovela and probation periods', href: FLEXINOVELA_MPSV_URL },
      { label: 'MPSV – Czech Labour Code, §§ 74–76, 241a and 317', href: LABOUR_CODE_MPSV_URL },
      { label: 'e-Sbírka – 2027 DPP insurance threshold', href: DPP_THRESHOLD_2027_SOURCE },
      { label: 'VZP – DPP and DPČ thresholds in 2026 and 2027', href: INSURANCE_VZP_URL },
    ],
    relatedSlugs: [HUB_EN, 'employment-contract-czech-republic-guide-en', 'dpp-agreement-czech-republic-guide-en'],
  }),

  topicUa('employment', {
    slug: 'flexinovela-labor-law-czechia-2026-guide-ua',
    dateModified: '2026-12-30',
    title: 'Flexinovela й ліміти DPP/DPČ у Чехії 2027',
    excerpt:
      'Порівняйте пороги страхових внесків за DPP і DPČ у Чехії у 2026 та 2027 роках. Перевірте випробувальний строк, графік і умови дистанційної роботи.',
    intro:
      'Якщо працюєте в Чехії, перевірте, який договір підписуєте. У 2025 році реформа трудового кодексу (flexinovela) змінила граничний випробувальний строк за трудовими договорами. Окремо з 1 січня 2027 року змінюються пороги страхових внесків за DPP і DPČ.',
    keywords: ['flexinovela Чехія', 'трудовий кодекс 2027', 'DPP іноземці', 'трудовий договір Чехія'],
    readTime: '8 хв',
    builderHref: withLocale('/dpp', 'ua'),
    seoLandingHref: getExpatSeoHref('ua', 'employment'),
    sections: [
      {
        id: 'timeline',
        title: 'Що змінилося і коли',
        paragraphs: [
          'З 1 червня 2025 року сторони трудового договору можуть погодити випробувальний строк до чотирьох місяців, а для керівників — до восьми. За строковим договором погоджений випробувальний строк також не може перевищувати половини строку договору.',
          'Наприклад, за трудовим договором на шість місяців можна погодити щонайбільше три місяці випробування.',
        ],
      },
      {
        id: 'dpp-dpc',
        title: 'DPP та DPČ на практиці',
        paragraphs: [
          `Стандартний ліміт за всіма DPP в одного роботодавця становить ${DPP_MAX_HOURS_PER_YEAR} годин роботи за календарний рік. За DPČ можна працювати в середньому до половини встановленої тижневої норми. Середнє обчислюють за строк дії угоди, але щонайбільше за 52 тижні.`,
          'За обома видами угод роботодавець зазвичай має ознайомити вас із письмовим графіком або його змінами щонайменше за три дні до початку зміни чи запланованого періоду. Можна домовитися про інший строк повідомлення.',
          'Для чеського медичного страхування підсумуйте дохід брутто за календарний місяць за всіма угодами одного типу в одного роботодавця. DPP і DPČ рахуйте окремо.',
        ],
        bullets: [
          `DPP — соціальне та державне медичне страхування діють від ${LABOR_RATES_2026.dppMonthlyThreshold.toLocaleString('uk-UA')} Kč у 2026 році та від ${LABOR_RATES_2027.dppMonthlyThreshold.toLocaleString('uk-UA')} Kč з 1 січня 2027 року.`,
          `DPČ — поріг державного медичного страхування становить ${DPC_MONTHLY_THRESHOLD_2026_CZK.toLocaleString('uk-UA')} Kč у 2026 році та ${DPC_MONTHLY_THRESHOLD_2027_CZK.toLocaleString('uk-UA')} Kč з 1 січня 2027 року. Достатньо досягти цієї суми.`,
        ],
      },
      {
        id: 'remote-work',
        title: 'Home office та віддалена робота',
        paragraphs: [
          'Дистанційна робота за загальним правилом потребує письмової угоди. Вкажіть місце, графік, спосіб зв’язку, відшкодування витрат та умови припинення такої роботи.',
          'Наприклад, якщо ви вагітні або доглядаєте за дитиною до дев’яти років, роботодавець має письмово обґрунтувати відмову у відповідь на вашу письмову заяву про дистанційну роботу.',
        ],
      },
    ],
    primaryCta: {
      title: 'Створити DPP (договір про виконання роботи)',
      body: 'Заповніть форму DPP українською, щоб отримати PDF чеською мовою.',
      buttonLabel: 'Форма DPP (UA) →',
    },
    finalCta: {
      title: 'Потрібен класичний трудовий договір?',
      body: 'Повна або неповна зайнятість — підказки українською, PDF чеською.',
      buttonLabel: 'Форма трудового договору (UA) →',
      href: withLocale('/pracovni', 'ua'),
    },
    trust: {
      generatorSuitable: 'Типовий трудовий договір або DPP для звичайного найму.',
      lawyerSuitable: 'Перевірки інспекції праці, спори про звільнення, міжнародні відрядження.',
    },
    officialSources: [
      { label: 'MPSV – flexinovela та випробувальний строк', href: FLEXINOVELA_MPSV_URL },
      { label: 'MPSV – Трудовий кодекс Чехії, §§ 74–76, 241a і 317', href: LABOUR_CODE_MPSV_URL },
      { label: 'e-Sbírka – поріг страхування за DPP на 2027 рік', href: DPP_THRESHOLD_2027_SOURCE },
      { label: 'VZP – пороги для DPP і DPČ у 2026 та 2027 роках', href: INSURANCE_VZP_URL },
    ],
    relatedSlugs: [HUB_UA, 'employment-contract-czech-republic-guide-ua', 'dpp-agreement-czech-republic-guide-ua'],
  }),

  topicEn('lease', {
    slug: 'energy-certificate-rental-czechia-2026-guide-en',
    title: 'Energy Performance Certificate (PENB) and Renting in Czechia 2026',
    excerpt:
      'When landlords must show the energy label, how classes A–G affect running costs, and narrow exceptions when PENB is replaced by energy bills.',
    intro:
      'The energy performance certificate (PENB) is standard in Czech rental listings and handovers. For 2026, landlords should know when it is mandatory, how to pass it to tenants, and when a narrow statutory alternative applies instead of a full certificate.',
    keywords: ['PENB Czech Republic', 'energy certificate rental Prague', 'rental apartment Czechia 2026'],
    readTime: '7 min',
    builderHref: withLocale('/najem', 'en'),
    seoLandingHref: getExpatSeoHref('en', 'lease'),
    sections: [
      {
        id: 'what-is-penb',
        title: 'What is PENB',
        paragraphs: [
          'PENB describes the building’s energy efficiency class (A–G). It is usually valid for about ten years unless a major renovation changes the rating.',
          'For rentals, the class must appear in advertisements and the certificate must be handed to the tenant when the lease is signed.',
        ],
      },
      {
        id: 'exceptions',
        title: 'When bills can replace PENB (narrow cases)',
        paragraphs: [
          'For a unit in a building, the owner may sometimes comply by showing energy bills for the last three years — especially if they requested PENB from the HOA/SVJ in writing and did not receive it in time.',
          'For buildings built before 1947, the law allows an agreement between landlord and tenant to use bills instead — if both parties agree in writing. This is not a general exemption for all older buildings.',
        ],
      },
      {
        id: 'tenant-view',
        title: 'Why it matters for expats',
        paragraphs: [
          'Class F or G often means much higher heating costs than class B — compare total monthly cost (rent + utilities), not rent alone.',
          'Your lease should state how utilities are billed and confirm PENB handover where required.',
        ],
      },
    ],
    primaryCta: {
      title: 'Create a Czech rental agreement',
      body: 'English lease form with space for energy class and utility rules — Czech PDF for signing + complete English translation.',
      buttonLabel: 'Open rental form (EN) →',
    },
    trust: {
      generatorSuitable: 'Standard apartment lease where PENB or a lawful alternative is available.',
      lawyerSuitable: 'Disputes over missing PENB, SVJ restrictions, or commercial leases.',
    },
    relatedSlugs: [HUB_EN, 'rental-agreement-czech-republic-guide-en'],
  }),

  topicUa('lease', {
    slug: 'energy-certificate-rental-czechia-2026-guide-ua',
    title: 'Енергетичний сертифікат (PENB) та оренда в Чехії 2026',
    excerpt:
      'Коли потрібен енергетичний štítek, як класи A–G впливають на витрати та вузькі винятки з рахунками за енергію.',
    intro:
      'Průkaz energetické náročnosti budovy (PENB) — стандарт у чеських оголошеннях про оренду. У 2026 році орендодавець має знати, коли сертифікат обов’язковий, як передати його орендарю та коли застосовується вузький законний замінник.',
    keywords: ['PENB Чехія', 'енергетичний сертифікат оренда', 'оренда квартири Прага'],
    readTime: '7 хв',
    builderHref: withLocale('/najem', 'ua'),
    seoLandingHref: getExpatSeoHref('ua', 'lease'),
    sections: [
      {
        id: 'what-is-penb',
        title: 'Що таке PENB',
        paragraphs: [
          'PENB показує клас енергоефективності будівлі (A–G). Зазвичай дійсний близько 10 років.',
          'При оренді клас має бути в оголошенні, а сертифікат — переданий орендарю при підписанні договору.',
        ],
      },
      {
        id: 'exceptions',
        title: 'Коли можуть вистачити рахунків (вузькі випадки)',
        paragraphs: [
          'Для квартири в будинку власник іноді може виконати обов’язок рахунками за енергію за три роки — зокрема якщо письмово вимагав PENB від SVJ і не отримав його вчасно.',
          'Для будівель до 1947 року можлива письмова домовленість сторін про рахунки замість PENB — це не загальна заміна для всіх старих будинків.',
        ],
      },
      {
        id: 'tenant-view',
        title: 'Чому це важливо для іноземців',
        paragraphs: [
          'Клас F або G часто означає значно вищі витрати на опалення — порівнюйте повну місячну суму (оренда + комунальні).',
          'У договорі варто зафіксувати передачу PENB та порядок нарахування комунальних послуг.',
        ],
      },
    ],
    primaryCta: {
      title: 'Створити договір оренди',
      body: 'Форма українською → чеський PDF з місцем для енергетичного класу та комунальних.',
      buttonLabel: 'Форма оренди (UA) →',
    },
    trust: {
      generatorSuitable: 'Типова оренда квартири, коли є PENB або законна альтернатива.',
      lawyerSuitable: 'Спори через відсутній PENB, обмеження SVJ, комерційна оренда.',
    },
    relatedSlugs: [HUB_UA, 'rental-agreement-czech-republic-guide-ua'],
  }),

  topicEn('hub', {
    slug: 'dependent-work-b2b-czechia-2026-guide-en',
    title: '“Schwarz System” and B2B in Czechia 2026: Risks for Foreign Freelancers',
    excerpt:
      'How Czech authorities assess disguised employment when invoicing as a sole trader (OSVČ) — indicators, fines up to CZK 10 million, and how to structure real B2B work.',
    intro:
      'Invoicing as a sole trader while working like an employee is a long-standing enforcement priority in Czechia. One major client alone is not automatically illegal — inspectors look at the full picture: instructions, schedule, integration into the team, and economic dependence.',
    keywords: ['Schwarz system Czech Republic', 'OSVČ vs employee Czechia', 'dependent work Czech labour law'],
    readTime: '8 min',
    builderHref: withLocale('/spoluprace', 'en'),
    sections: [
      {
        id: 'what-it-is',
        title: 'What inspectors are looking for',
        paragraphs: [
          'Dependent work performed outside an employment relationship is prohibited. Signs include fixed personal performance, employer-like control over hours and place, use of employer equipment, and economic dependence on one client.',
          'A genuine B2B relationship usually means defined deliverables, ability to refuse tasks, own tools, multiple clients over time, and invoicing tied to results rather than a fixed monthly “salary”.',
        ],
      },
      {
        id: 'sanctions',
        title: 'Sanctions',
        paragraphs: [
          'Allowing illegal work can lead to a fine of up to CZK 10,000,000 for a legal entity or self-employed person, with a minimum of CZK 50,000, plus retrospective social security and tax assessments.',
        ],
      },
      {
        id: 'contracts',
        title: 'What to put in writing',
        paragraphs: [
          'A cooperation or service agreement should describe scope, deliverables, acceptance, IP, liability and termination — not just a monthly invoice template.',
          'If the relationship is actually employment, use an employment contract or DPP/DPČ instead of pretending it is pure B2B.',
        ],
      },
    ],
    primaryCta: {
      title: 'Structure B2B cooperation in writing',
      body: 'The cooperation agreement covers scope, deliverables, acceptance and liability. The linked form interface is available only in Czech.',
      buttonLabel: 'Open Czech-only cooperation form →',
    },
    finalCta: {
      title: 'Is it actually employment?',
      body: 'If the relationship looks like dependent work, use an employment contract or DPP instead of invoicing as OSVČ.',
      buttonLabel: 'Open DPP form (EN) →',
      href: withLocale('/dpp', 'en'),
    },
    trust: {
      generatorSuitable: 'Clear B2B cooperation with defined outputs; standard employment or DPP where appropriate.',
      lawyerSuitable: 'Ongoing labour inspection, reclassification, large back payments of insurance.',
    },
    relatedSlugs: [HUB_EN, 'employment-contract-czech-republic-guide-en', 'dpp-agreement-czech-republic-guide-en'],
  }),

  topicUa('hub', {
    slug: 'dependent-work-b2b-czechia-2026-guide-ua',
    title: '«Шварц-система» та B2B у Чехії 2026: ризики для іноземних ФОП',
    excerpt:
      'Як інспекція праці оцінює залежну працю під виглядом OSVČ — ознаки, штрафи до 10 млн Kč і як будувати справжню B2B співпрацю.',
    intro:
      'Фактування як OSVČ при фактичному режимі найму — пріоритет перевірок у Чехії. Один клієнт сам по собі не означає автоматично порушення; оцінюється сукупність ознак: інструкції, графік, інтеграція в команду, економічна залежність.',
    keywords: ['шварц-система Чехія', 'OSVČ чи найм', 'залежна праця Чехія'],
    readTime: '8 хв',
    builderHref: withLocale('/spoluprace', 'ua'),
    sections: [
      {
        id: 'what-it-is',
        title: 'На що дивиться інспекція',
        paragraphs: [
          'Заборонено виконувати залежну працю поза трудовим правовідношенням. Ознаки: особисте виконання, контроль часу та місця, обладнання замовника, залежність від одного клієнта.',
          'Справжній B2B — конкретні результати, можливість відмовитися, власні інструменти, кілька клієнтів, оплата за результат, а не фіксована «зарплата» щомісяця.',
        ],
      },
      {
        id: 'sanctions',
        title: 'Санкції',
        paragraphs: [
          'За допущення незаконної праці — штраф до 10 000 000 Kč (мінімум 50 000 Kč), плюс донарахування соціального страхування та податків.',
        ],
      },
      {
        id: 'contracts',
        title: 'Що зафіксувати письмово',
        paragraphs: [
          'Договір про співпрацю або надання послуг має описувати обсяг, приймання результату, IP, відповідальність та розірвання.',
          'Якщо це фактично найм — оформлюйте трудовий договір або DPP/DPČ, а не лише рахунки-фактури.',
        ],
      },
    ],
    primaryCta: {
      title: 'Оформити B2B співпрацю письмово',
      body: 'Договір описує обсяг, результат, приймання та відповідальність. Інтерфейс форми за посиланням доступний лише чеською.',
      buttonLabel: 'Відкрити форму співпраці лише чеською →',
    },
    finalCta: {
      title: 'Це фактично найм?',
      body: 'Якщо відносини схожі на залежну працю — трудовий договір або DPP замість рахунків OSVČ.',
      buttonLabel: 'Форма DPP (UA) →',
      href: withLocale('/dpp', 'ua'),
    },
    trust: {
      generatorSuitable: 'Чітка B2B співпраця з результатом; типовий найм або DPP за потреби.',
      lawyerSuitable: 'Перевірка інспекції, перекваліфікація, великі донарахування.',
    },
    relatedSlugs: [HUB_UA, 'employment-contract-czech-republic-guide-ua', 'dpp-agreement-czech-republic-guide-ua'],
  }),

  topicEn('hub', {
    slug: 'work-contract-variations-czechia-2026-guide-en',
    title: 'Extra Work and Price Changes in Czech Work Contracts (Smlouva o dílo) 2026',
    excerpt:
      'How to contract for variations, binding vs non-binding budgets, and change orders — so price disputes do not destroy your project.',
    intro:
      '“Extra work” (vícepráce) is the most common source of disputes in Czech work contracts — construction, IT, design. The Civil Code distinguishes fixed price, budget-based price, budget with reservation of completeness, and non-binding budget. Wording matters.',
    keywords: ['work contract Czech Republic', 'construction contract Czechia', 'price variation smlouva o dílo'],
    readTime: '7 min',
    builderHref: withLocale('/smlouva-o-dilo', 'en'),
    sections: [
      {
        id: 'budget-types',
        title: 'Budget wording is decisive',
        paragraphs: [
          'If price is based on a budget, state explicitly whether it is binding, non-binding, or with a reservation that quantities are not guaranteed.',
          'Without clear wording, you cannot assume the contractor may unilaterally increase the price — the legal category controls when increases are allowed.',
        ],
      },
      {
        id: 'change-process',
        title: 'Change orders in practice',
        paragraphs: [
          'Use written change orders before extra work starts: scope, price impact, time impact, signatures.',
          'If the contractor must warn you before exceeding a budget, put that duty and a price cap in the contract.',
        ],
      },
    ],
    primaryCta: {
      title: 'Create a Czech work contract (smlouva o dílo)',
      body: 'Describe the work, price model, milestones and handover. The linked form interface and generated PDF are available only in Czech.',
      buttonLabel: 'Open Czech-only work contract form →',
    },
    trust: {
      generatorSuitable: 'Typical freelance or trade projects with a defined deliverable and price model.',
      lawyerSuitable: 'High-value construction, public procurement, major defect claims.',
    },
    relatedSlugs: [HUB_EN, 'freelancer-copyright-czechia-2026-guide-en'],
  }),

  topicUa('hub', {
    slug: 'work-contract-variations-czechia-2026-guide-ua',
    title: 'Додаткові роботи та зміна ціни в чеському договорі підряду (smlouva o dílo) 2026',
    excerpt:
      'Як оформити vícepráce, зобов’язальний чи незобов’язальний кошторис і змінові листи, щоб уникнути спорів про ціну.',
    intro:
      'Додаткові роботи (vícepráce) — найчастіша причина спорів у договорах підряду в Чехії. Цивільний кодекс розрізняє тверду ціну, ціну за кошторисом, кошторис з застереженням незабезпеченої повноти та незобов’язальний кошторис. Формулювання має значення.',
    keywords: ['договір підряду Чехія', 'vícepráce', 'зміна ціни договір'],
    readTime: '7 хв',
    builderHref: withLocale('/smlouva-o-dilo', 'ua'),
    sections: [
      {
        id: 'budget-types',
        title: 'Тип кошторису вирішує',
        paragraphs: [
          'Якщо ціна за кошторисом — письмово вкажіть: зобов’язальний, незобов’язальний або з застереженням незабезпеченої повноти.',
          'Без чіткої умови не можна автоматично очікувати одностороннього підвищення ціни підрядником.',
        ],
      },
      {
        id: 'change-process',
        title: 'Змінові листи',
        paragraphs: [
          'Письмовий зміновий лист до початку додаткових робіт: обсяг, ціна, термін, підписи.',
          'Зафіксуйте обов’язок попередження та стелю ціни, якщо це важливо для проєкту.',
        ],
      },
    ],
    primaryCta: {
      title: 'Створити smlouva o dílo',
      body: 'Опишіть роботи, модель ціни та передачу результату. Інтерфейс форми та PDF доступні лише чеською.',
      buttonLabel: 'Відкрити форму договору підряду лише чеською →',
    },
    trust: {
      generatorSuitable: 'Типовий підряд з визначеним результатом і моделлю ціни.',
      lawyerSuitable: 'Великі будівельні проєкти, публічні закупівлі, серйозні рекламації.',
    },
    relatedSlugs: [HUB_UA, 'freelancer-copyright-czechia-2026-guide-ua'],
  }),

  topicEn('hub', {
    slug: 'freelancer-copyright-czechia-2026-guide-en',
    title: 'Copyright in Czech Freelancer Contracts 2026: Who Owns the Deliverable',
    excerpt:
      'Licence vs transfer, software created to order, and typical mistakes when hiring developers, designers or copywriters in Czechia.',
    intro:
      'Invoices alone do not transfer copyright. Under Czech law economic copyright cannot be transferred, so the client needs a licence; agree its scope in writing. Software ordered from an individual author may fall under special rules similar to employee work — but a clear licence clause is still essential in practice.',
    keywords: ['copyright Czech Republic', 'freelancer contract Czechia', 'software licence Czech law'],
    readTime: '8 min',
    builderHref: withLocale('/smlouva-o-dilo', 'en'),
    sections: [
      {
        id: 'licence-vs-transfer',
        title: 'Licence vs “I transfer copyright”',
        paragraphs: [
          'Colloquial “transfer of copyright” is often implemented as an exclusive licence in Czech documents. Specify territory, duration, exclusive/non-exclusive use, modifications and sublicensing.',
          'For marketing assets, define channels (web, ads, social) and whether the client may edit files.',
        ],
      },
      {
        id: 'software',
        title: 'Software ordered from a freelancer',
        paragraphs: [
          'A computer program created by an individual author on commission may be treated similarly to employee work if statutory conditions are met — but you should still regulate source code delivery, updates, open-source components and documentation.',
          'If the supplier is a company, confirm who holds rights from subcontractors.',
        ],
      },
    ],
    primaryCta: {
      title: 'Work contract with IP clauses',
      body: 'Use smlouva o dílo for defined deliverables; add cooperation/NDA where needed. The linked form interface is available only in Czech.',
      buttonLabel: 'Open Czech-only work contract form →',
    },
    finalCta: {
      title: 'Agency or ongoing collaboration?',
      body: 'Use a cooperation agreement when the relationship is broader than one deliverable. The linked form interface is available only in Czech.',
      buttonLabel: 'Open Czech-only cooperation form →',
      href: withLocale('/spoluprace', 'en'),
    },
    trust: {
      generatorSuitable: 'Websites, graphics, copy, standard software modules with clear deliverables.',
      lawyerSuitable: 'Mass distribution, music/stock assets, disputes over additional author remuneration.',
    },
    relatedSlugs: [HUB_EN, 'work-contract-variations-czechia-2026-guide-en'],
  }),

  topicUa('hub', {
    slug: 'freelancer-copyright-czechia-2026-guide-ua',
    title: 'Авторське право у договорах з фрілансерами в Чехії 2026',
    excerpt:
      'Ліцензія чи передача прав, програмне забезпечення на замовлення та типові помилки при наймі розробників і дизайнерів.',
    intro:
      'Рахунок-фактура сам по собі не передає авторські права. За чеським правом майнові авторські права передати не можна, тому замовнику потрібна ліцензія; її обсяг погодьте письмово. Програма, створена фізичною особою на замовлення, може підпадати під особливий режим — але чітка ліцензійна умова в договорі все одно необхідна.',
    keywords: ['авторське право Чехія', 'фрілансер договір', 'ліцензія програмне забезпечення'],
    readTime: '8 хв',
    builderHref: withLocale('/smlouva-o-dilo', 'ua'),
    sections: [
      {
        id: 'licence-vs-transfer',
        title: 'Ліцензія vs «передаю авторські права»',
        paragraphs: [
          'Фраза «передаю авторські права» часто означає виключну ліцензію. Вкажіть територію, строк, виключність, право на зміни та субліцензії.',
          'Для маркетингових матеріалів — канали використання (сайт, реклама).',
        ],
      },
      {
        id: 'software',
        title: 'Програмне забезпечення на замовлення',
        paragraphs: [
          'Програма, створена фізичною особою на замовлення, може оцінюватися подібно до твору найманого працівника за певних умов — але все одно регулюйте код, оновлення, open-source та документацію.',
          'Якщо постачальник — компанія, перевірте права субпідрядників.',
        ],
      },
    ],
    primaryCta: {
      title: 'Договір підряду з IP',
      body: 'Smlouva o dílo для чіткого результату; за потреби — співпраця та NDA. Інтерфейс форми доступний лише чеською.',
      buttonLabel: 'Відкрити форму договору підряду лише чеською →',
    },
    finalCta: {
      title: 'Співпраця з агентством?',
      body: 'Договір про співпрацю для відносин, ширших за один результат. Інтерфейс форми доступний лише чеською.',
      buttonLabel: 'Відкрити форму співпраці лише чеською →',
      href: withLocale('/spoluprace', 'ua'),
    },
    trust: {
      generatorSuitable: 'Сайти, дизайн, тексти, стандартні IT-модулі з чітким результатом.',
      lawyerSuitable: 'Масове поширення, музика/stock, спори про додаткову винагороду автора.',
    },
    relatedSlugs: [HUB_UA, 'work-contract-variations-czechia-2026-guide-ua'],
  }),

  topicEn('lease', {
    slug: 'short-term-rental-airbnb-czechia-2026-guide-en',
    title: 'Short-Term Rentals and Airbnb in Czechia 2026: What to Put in the Lease',
    excerpt:
      'Short-term letting via Airbnb is not always “just sublease” — lease vs accommodation service, purpose of use, and why oral agreements fail.',
    intro:
      'Letting your flat to guests through Airbnb or Booking may be treated as subletting, breach of the purpose of the lease, or an accommodation-type arrangement — depending on who lets, to whom, and how. The contract with your landlord (or tenant) should say explicitly whether short-term paid letting is allowed.',
    keywords: ['Airbnb Czech Republic lease', 'short term rental Prague', 'sublease foreigners Czechia'],
    readTime: '7 min',
    builderHref: withLocale('/najem', 'en'),
    seoLandingHref: getExpatSeoHref('en', 'lease'),
    sections: [
      {
        id: 'not-always-sublease',
        title: 'Airbnb is not always just sublease',
        paragraphs: [
          'From the landlord–tenant angle, passing the flat to paying guests may be subletting under the Civil Code (usually requiring the owner’s consent unless the lease allows otherwise).',
          'The host–guest relationship may resemble accommodation services rather than a classic lease. Czech case law has addressed tenants using flats for short-term platform letting — outcome depends on facts and contract wording.',
        ],
      },
      {
        id: 'lease-clauses',
        title: 'Clauses to include',
        paragraphs: [
          'Explicitly allow or prohibit short-term paid letting (including platforms).',
          'Rules on number of guests, noise, keys, cleaning, liability for damage, and compliance with house rules / SVJ.',
          'For OAMP residence proof, a standard lease (nájem) with the owner is usually safer than an undocumented sublease chain.',
        ],
      },
    ],
    primaryCta: {
      title: 'Lease with Airbnb clause',
      body: 'Toggle allow/prohibit short-term subletting in the English rental form — Czech PDF + complete English translation.',
      buttonLabel: 'Open rental form (EN) →',
    },
    trust: {
      generatorSuitable: 'Standard lease where you need clear rules on subletting and guests.',
      lawyerSuitable: 'SVJ disputes, OAMP rejection over housing proof, commercial short-term operations.',
    },
    relatedSlugs: [HUB_EN, 'rental-agreement-czech-republic-guide-en', 'sublease-vs-lease-czechia-guide-en'],
  }),

  topicUa('lease', {
    slug: 'short-term-rental-airbnb-czechia-2026-guide-ua',
    title: 'Короткострокова оренда та Airbnb в Чехії 2026: що прописати в договорі',
    excerpt:
      'Короткострокова здача через Airbnb — не завжди «просто піднайм»; оренда, послуги проживання та ризики для візи.',
    intro:
      'Здача квартири гостям через Airbnb або Booking може оцінюватися як піднайм, порушення мети оренди або режим проживання/послуг — залежно від ситуації. У договорі з власником (або орендарем) варто чітко дозволити або заборонити платне короткострокове розміщення.',
    keywords: ['Airbnb Чехія оренда', 'короткострокова оренда Прага', 'піднайм іноземці'],
    readTime: '7 хв',
    builderHref: withLocale('/najem', 'ua'),
    seoLandingHref: getExpatSeoHref('ua', 'lease'),
    sections: [
      {
        id: 'not-always-sublease',
        title: 'Airbnb — не завжди лише піднайм',
        paragraphs: [
          'З боку відносин орендодавець–орендар передача квартири платним гостям може бути піднаймом (зазвичай потрібна згода власника, якщо договір не дозволяє інше).',
          'Відносини хост–гість можуть наближатися до послуг проживання. Судова практика вже розглядала короткострокову здачу через платформи — результат залежить від обставин і тексту договору.',
        ],
      },
      {
        id: 'lease-clauses',
        title: 'Що прописати',
        paragraphs: [
          'Явно дозволити або заборонити платне короткострокове розміщення (включно з платформами).',
          'Правила щодо гостей, шуму, ключів, прибирання, відповідальності за шкоду, дотримання правил будинку / SVJ.',
          'Для підтвердження проживання в OAMP зазвичай безпечніший прямий договір оренди (nájem) з власником, ніж ланцюжок без документів.',
        ],
      },
    ],
    primaryCta: {
      title: 'Оренда з пунктом про Airbnb',
      body: 'У формі можна дозволити або заборонити короткостроковий піднайм — PDF чеською.',
      buttonLabel: 'Форма оренди (UA) →',
    },
    trust: {
      generatorSuitable: 'Типовий договір оренди з чіткими правилами щодо гостей і піднайму.',
      lawyerSuitable: 'Спори з SVJ, відмова OAMP через житло, комерційна короткострокова здача.',
    },
    relatedSlugs: [HUB_UA, 'rental-agreement-czech-republic-guide-ua', 'sublease-vs-lease-czechia-guide-ua'],
  }),
];
