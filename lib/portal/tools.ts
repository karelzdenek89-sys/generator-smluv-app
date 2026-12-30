import { DPC_MONTHLY_THRESHOLD_2027_CZK } from '@/lib/legal-constants-2026';
import type { PortalSituationKey } from '@/lib/analytics';
import { DPP_THRESHOLD_2027_SOURCE, formatHourlyMinimum, LABOR_RATES_2026, LABOR_RATES_2027, MINIMUM_WAGE_2027_SOURCE } from '@/lib/legal/labor-rates';
import { workOrderPackageLinks, type PortalLink } from './situations';

/**
 * Bezplatné nástroje portálu. Každý nástroj dává použitelný výsledek bez
 * zadání e-mailu: checklist se dá projít a vytisknout, průvodce vrátí
 * doporučení s vysvětlením. Uložení / pokračování do dokumentu je až za tím.
 */

export type ChecklistItem = {
  key: string;
  label: string;
  detail?: string;
  /** Odkaz na dokument nebo návod, který položku vyřeší. */
  link?: PortalLink;
};

export type ChecklistSection = {
  title: string;
  items: readonly ChecklistItem[];
};

export type WizardOption = {
  label: string;
  /** Klíč další otázky, nebo klíč výsledku (prefix `result:`). */
  next: string;
};

export type WizardQuestion = {
  key: string;
  question: string;
  help?: string;
  options: readonly WizardOption[];
};

export type WizardOutcome = {
  key: string;
  title: string;
  summary: string;
  explanation: readonly string[];
  /** Kdy zobrazit doporučení individuálního posouzení. */
  caution?: string;
  documents: readonly PortalLink[];
  related: readonly PortalLink[];
};

export type ToolBase = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  situation: PortalSituationKey;
  /** Stručná odpověď na začátku stránky (answer-first). */
  answer: string;
  legalNote?: string;
  sources: readonly { label: string; href: string }[];
  /** Dokument, ke kterému nástroj přirozeně vede. */
  primaryDocument: PortalLink;
  related: readonly PortalLink[];
  faq?: readonly { question: string; answer: string }[];
  updatedAt: string;
};

export type ChecklistTool = ToolBase & { kind: 'checklist'; sections: readonly ChecklistSection[] };
export type WizardTool = ToolBase & {
  kind: 'wizard';
  start: string;
  questions: readonly WizardQuestion[];
  outcomes: readonly WizardOutcome[];
};
export type PortalTool = ChecklistTool | WizardTool;

const hourly2026 = formatHourlyMinimum(LABOR_RATES_2026.hourlyMinimum);
const hourly2027 = formatHourlyMinimum(LABOR_RATES_2027.hourlyMinimum);
const dppThreshold2026 = LABOR_RATES_2026.dppMonthlyThreshold.toLocaleString('cs-CZ');
const dppThreshold2027 = LABOR_RATES_2027.dppMonthlyThreshold.toLocaleString('cs-CZ');
const OZ = { label: 'Občanský zákoník (zákon č. 89/2012 Sb.) — e-Sbírka', href: 'https://e-sbirka.gov.cz/sb/2012/89' };
const ZP = { label: 'Zákoník práce (zákon č. 262/2006 Sb.) — e-Sbírka', href: 'https://e-sbirka.gov.cz/sb/2006/262' };
const STAVEBNI_ZAKON = { label: 'Stavební zákon od 1. 1. 2027 (§ 166, stavební deník) — e-Sbírka', href: 'https://e-sbirka.gov.cz/sb/2021/283/2027-01-01' };
const DPH_STAVBY = { label: 'Uplatňování DPH u nemovitých věcí — Finanční správa', href: 'https://financnisprava.gov.cz/cs/dane/dane/dan-z-pridane-hodnoty/informace-stanoviska-a-sdeleni/dph-u-stavebnich-cinnosti-pri-prevodu/informace-k-uplatnovani-dph-u-nemovit-veci-od-01072025' };
const ZDPH = { label: 'Zákon o dani z přidané hodnoty (zákon č. 235/2004 Sb., § 37, § 47–49, § 92a a § 92e) — e-Sbírka', href: 'https://e-sbirka.gov.cz/sb/2004/235' };

export const PORTAL_TOOLS: readonly PortalTool[] = [
  // ── Zakázka ─────────────────────────────────────────────────────────────
  {
    kind: 'checklist',
    slug: 'checklist-pred-smlouvou-o-dilo',
    title: 'Checklist před smlouvou o dílo',
    shortTitle: 'Před smlouvou o dílo',
    description: 'Co si ujasnit a dohodnout, než podepíšete smlouvu o dílo s řemeslníkem, dodavatelem nebo klientem.',
    metaTitle: 'Checklist před smlouvou o dílo: co ohlídat před podpisem',
    metaDescription:
      'Bezplatný checklist před podpisem smlouvy o dílo: rozsah, cena, termín, platby, vícepráce, záruka, předání. Projděte body a pokračujte rovnou k dokumentu.',
    situation: 'zakazka',
    answer:
      'Dobrá smlouva o dílo má jasně popsané dílo, cenu a její režim, termín, platební podmínky, pravidla pro změny a vícepráce, způsob předání a řešení vad. Záruku za jakost uveďte, pokud ji zhotovitel poskytuje.',
    legalNote: 'Smlouva o dílo se řídí § 2586 a násl. občanského zákoníku. Písemná forma se obecně nevyžaduje, usnadní však prokázání obsahu dohody.',
    sources: [OZ],
    primaryDocument: { href: '/smlouva-o-dilo', label: 'Vytvořit smlouvu o dílo' },
    related: [
      { href: '/zakazka/smlouva-s-remeslnikem', label: 'Smlouva s řemeslníkem — co si ohlídat' },
      { href: '/nastroje/pruvodce-vicepracemi', label: 'Průvodce vícepracemi' },
      ...workOrderPackageLinks('Zakázka Plus — celá dokumentace'),
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Strany a dílo',
        items: [
          { key: 'parties', label: 'Mám přesnou identifikaci obou stran (jméno/název, adresa, IČO u podnikatelů).' },
          { key: 'scope', label: 'Dílo je popsané tak, aby šlo poznat, co je a co není v ceně.', detail: 'Rozsah, materiál, kdo co dodává, technické parametry, místo plnění.' },
          { key: 'docs', label: 'Podklady (projekt, výkaz výměr, nabídka) jsou přílohou smlouvy nebo se na ně smlouva odkazuje.', link: { href: '/nastroje/podklady-k-zakazce', label: 'Seznam podkladů' } },
        ],
      },
      {
        title: 'Cena a platby',
        items: [
          { key: 'price', label: 'Je jasné, zda je cena pevná, podle rozpočtu, nebo odhadem — a zda včetně DPH.' },
          { key: 'payments', label: 'Platební režim: po dokončení, záloha, nebo milníky s podmínkami vzniku nároku.' },
          { key: 'invoice', label: 'Splatnost faktur a bankovní účet zhotovitele.' },
          { key: 'penalty', label: 'Smluvní pokuta za prodlení s platbou i s dokončením — přiměřená a vzájemná.' },
        ],
      },
      {
        title: 'Termín a změny',
        items: [
          { key: 'deadline', label: 'Termín zahájení a dokončení, případně milníky.' },
          { key: 'changes', label: 'Změny rozsahu a vícepráce jen písemně a předem — změnový list / potvrzení víceprací.', link: { href: '/blog/viceprace-smlouva-o-dilo-2026', label: 'Vícepráce' } },
          { key: 'delays', label: 'Co se stane při zpoždění (posun, pokuta, právo odstoupit).' },
        ],
      },
      {
        title: 'Předání, záruka a spory',
        items: [
          { key: 'handover', label: 'Předání díla protokolem s možností výhrad.', link: { href: '/blog/predavaci-protokol-vzor-2026', label: 'Předávací protokol' } },
          { key: 'warranty', label: 'Způsob uplatnění vad a délka případné záruky za jakost (§ 2615–2619 OZ).' },
          { key: 'insurance', label: 'Pojištění odpovědnosti zhotovitele u větších zakázek.' },
          { key: 'ip', label: 'U tvůrčích děl sjednat rozsah licence, případné úpravy výstupu a odměnu.', link: { href: '/blog/autorska-prava-smlouva-o-dilo-2026', label: 'Autorská práva' } },
        ],
      },
    ],
  },
  {
    kind: 'checklist',
    slug: 'checklist-predani-zakazky',
    title: 'Checklist předání zakázky',
    shortTitle: 'Předání zakázky',
    description: 'Jak převzít nebo předat dílo, zaznamenat vady a určit začátek případné záruky.',
    metaTitle: 'Checklist předání zakázky: převzetí díla bez sporů',
    metaDescription:
      'Bezplatný checklist k předání a převzetí díla: prohlídka, výhrady, protokol, lhůty k odstranění vad, doplatek a záruka. Předávací protokol rovnou v zakázce.',
    situation: 'zakazka',
    answer:
      'Dílo si společně prohlédněte a výhrady zapište do protokolu. Ten obecně není povinný, může ho však vyžadovat smlouva. Při převzetí bez výhrad soud nepřizná právo ze zjevné vady, pokud zhotovitel namítne pozdní uplatnění.',
    legalNote: 'Podle § 2604–2606 a § 2628 OZ u stavby nelze odmítnout převzetí pro ojedinělé drobné vady, které ani společně nebrání funkčnímu či estetickému užívání a podstatně ho neomezují. U staveb vyžadujících povolení ověřte předání stavebního deníku nebo jednoduchého záznamu. U elektronické evidence lze namísto předání ve strojově čitelném formátu zajistit uchování a přístup podle § 166 stavebního zákona.',
    sources: [OZ, STAVEBNI_ZAKON],
    primaryDocument: { href: '/zakazka#moje-zakazka', label: 'Připravit předávací protokol v zakázce' },
    related: [
      { href: '/blog/predavaci-protokol-vzor-2026', label: 'Předávací protokol — průvodce' },
      { href: '/zakazka/reklamace-dila', label: 'Reklamace díla a vady po předání' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Před prohlídkou',
        items: [
          { key: 'date', label: 'Domluvený termín a místo předání, obě strany přítomné nebo zastoupené.' },
          { key: 'contract', label: 'Mám u sebe smlouvu, odsouhlasené změny a vícepráce.' },
          { key: 'checklist', label: 'Seznam, co má dílo obsahovat (podle smlouvy a příloh).' },
        ],
      },
      {
        title: 'Při prohlídce',
        items: [
          { key: 'inspect', label: 'Projít celé dílo, vyzkoušet funkčnost, porovnat s rozsahem.' },
          { key: 'photos', label: 'Fotografie stavu a případných vad s datem.' },
          { key: 'defects', label: 'Soupis vad a nedodělků, u každé lhůta k odstranění.' },
          { key: 'decision', label: 'Rozhodnutí: převzít bez výhrad / s výhradami / nepřevzít pro podstatné vady.' },
        ],
      },
      {
        title: 'Po předání',
        items: [
          { key: 'protocol', label: 'Podepsaný protokol má každá strana.' },
          { key: 'payment', label: 'Doplatek a fakturace podle smlouvy (případně zádržné do odstranění vad).' },
          { key: 'warranty', label: 'Uložit dokumentaci a zaznamenat začátek případné záruky za jakost.' },
          { key: 'reminder', label: 'Nastavit si připomínku kontroly odstranění vad.' },
        ],
      },
    ],
  },
  {
    kind: 'checklist',
    slug: 'pruvodce-vicepracemi',
    title: 'Průvodce vícepracemi',
    shortTitle: 'Vícepráce',
    description: 'Kdy má zhotovitel nárok na úhradu prací navíc a jak vícepráce správně odsouhlasit.',
    metaTitle: 'Vícepráce ve smlouvě o dílo: kdy je platit a jak odsouhlasit',
    metaDescription:
      'Průvodce vícepracemi: pevná cena vs. rozpočet, oznamovací povinnost, písemné odsouhlasení, dopad na termín. Potvrzení víceprací nebo změnový list v zakázce.',
    situation: 'zakazka',
    answer:
      'U nově objednaných prací si předem písemně potvrďte rozsah, cenu a termín. U zdražení původního díla záleží na sjednané ceně. Hranice 10 % pro odstoupení se týká rozpočtu s výhradou neúplnosti nebo nezávaznosti.',
    legalNote: 'Cena díla se řídí § 2612 a § 2620–2622 OZ. U změn dodržte vyžadovanou formu (§ 564 OZ) a evidujte je ve stavebním deníku, pokud se vede (§ 166 stavebního zákona). Výpočet DPH z ceny bez daně vychází z § 37 a § 47–49 zákona o DPH. Přenesení daňové povinnosti upravují § 92a a § 92e.',
    sources: [OZ, STAVEBNI_ZAKON, ZDPH, DPH_STAVBY],
    faq: [
      {
        question: 'Kdy má řemeslník nebo zhotovitel nárok na proplacení víceprací?',
        answer:
          'Vyšší náklady na původní dílo samy neumožňují zvýšit pevnou cenu (§ 2620–2621 OZ). U výhrady neúplnosti musí jít o nepředvídatelné práce mimo rozpočet. U výhrady nezávaznosti musí účelně vynaložené náklady nevyhnutelně převýšit rozpočet. Zhotovitel musí nutnost překročení i výši zvýšení oznámit bez zbytečného odkladu, jakmile se ukáže nevyhnutelnost překročení. Jinak nárok zaniká. Při nesouhlasu rozhoduje na návrh zhotovitele soud (§ 2622 OZ).',
      },
      {
        question: 'Kdy může objednatel odstoupit od smlouvy o dílo kvůli navýšení rozpočtu?',
        answer:
          'Podle § 2622 odst. 3 občanského zákoníku může objednatel bez zbytečného odkladu odstoupit od smlouvy, požaduje-li zhotovitel zvýšení o více než 10 % ceny podle původního rozpočtu s výhradou neúplnosti nebo nezávaznosti. Při přesně 10 % toto právo nevzniká. Při odstoupení hradí objednatel část ceny odpovídající rozsahu provedeného díla podle rozpočtu.',
      },
      {
        question: 'Jaká sazba DPH (12 % vs. 21 % nebo přenesená daňová povinnost) platí u stavebních víceprací?',
        answer:
          'V roce 2027 je základní sazba 21 %. Snížených 12 % se vztahuje například na opravy dokončené stavby pro bydlení, pokud se nemění na nebytovou, nebo na výstavbu sociálního bydlení (§ 48a a § 49 ZDPH). U smíšených staveb ověřte účel dotčených částí a případné rozdělení základu podle podlahových ploch. U tuzemských prací CZ-CPA 41–43 mezi plátci za podmínek § 92a a § 92e přiznává daň objednatel. Přenesení se neuplatní, pokud objednatel jedná výhradně soukromě.',
      },
    ],
    primaryDocument: { href: '/zakazka#moje-zakazka', label: 'Připravit potvrzení víceprací v zakázce' },
    related: [
      { href: '/blog/viceprace-smlouva-o-dilo-2026', label: 'Vícepráce — podrobný článek' },
      { href: '/blog/smlouva-o-dilo-cena-a-platby', label: 'Cena a platby ve smlouvě o dílo' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Zjistěte, jaký cenový režim máte',
        items: [
          { key: 'fixed', label: 'Vyšší náklady samy nemění pevnou cenu. Mimořádné okolnosti může posoudit soud (§ 2620 odst. 2 OZ).' },
          { key: 'budget', label: 'Rozpočet zaručený jako úplný: totéž — překročení jde k tíži zhotovitele.' },
          { key: 'estimate', label: 'Rozpočet s výhradou neúplnosti či nezávaznosti vyžaduje včas oznámit důvod i částku zvýšení.' },
          { key: 'priceEstimate', label: 'U ceny určené odhadem musí zhotovitel podstatné překročení bez zbytečného odkladu oznámit a zdůvodnit novou cenu (§ 2612 OZ).' },
        ],
      },
      {
        title: 'Než se práce navíc provedou',
        items: [
          { key: 'describe', label: 'Popsat, co je nad rámec smlouvy a proč (požadavek objednatele / zjištěná skutečnost).' },
          { key: 'price', label: 'Cena víceprací včetně informace o DPH.' },
          { key: 'time', label: 'Dopad na termín dokončení a nový termín.' },
          { key: 'sign', label: 'Podpis obou stran — potvrzení víceprací nebo změnový list.' },
        ],
      },
      {
        title: 'Po odsouhlasení',
        items: [
          { key: 'invoice', label: 'Vícepráce fakturovat samostatně nebo je doplnit do platebního harmonogramu.' },
          { key: 'deadline', label: 'Aktualizovat termín a připomínky v zakázce.' },
        ],
      },
    ],
  },
  {
    kind: 'checklist',
    slug: 'podklady-k-zakazce',
    title: 'Seznam podkladů k zakázce',
    shortTitle: 'Podklady k zakázce',
    description: 'Co si připravit, aby smlouva o dílo vznikla rychle a bez dohadování.',
    metaTitle: 'Podklady k zakázce: co připravit před smlouvou o dílo',
    metaDescription:
      'Seznam podkladů před sepsáním smlouvy o dílo: identifikace stran, popis díla, rozpočet, termíny, platební podmínky. Odškrtejte a pokračujte k dokumentu.',
    situation: 'zakazka',
    answer:
      'Připravte si identifikaci stran, popis díla s podklady, cenu a platební režim, termíny a informaci o materiálu. S těmito údaji vyplníte smlouvu o dílo během několika minut.',
    sources: [OZ],
    primaryDocument: { href: '/smlouva-o-dilo', label: 'Vytvořit smlouvu o dílo' },
    related: [{ href: '/nastroje/checklist-pred-smlouvou-o-dilo', label: 'Checklist před smlouvou o dílo' }],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Identifikace',
        items: [
          { key: 'client', label: 'Objednatel: jméno/název, adresa, IČO, e-mail.' },
          { key: 'contractor', label: 'Zhotovitel: jméno/název, adresa, IČO, e-mail, bankovní účet.' },
        ],
      },
      {
        title: 'Dílo',
        items: [
          { key: 'title', label: 'Název a stručný popis díla.' },
          { key: 'spec', label: 'Technická specifikace, projekt nebo nabídka (příloha).' },
          { key: 'place', label: 'Místo plnění.' },
          { key: 'material', label: 'Kdo dodává materiál.' },
        ],
      },
      {
        title: 'Cena, platby, termíny',
        items: [
          { key: 'price', label: 'Výše ceny, způsob jejího určení a režim DPH. U zálohy i výše a splatnost doplatku.' },
          { key: 'payment', label: 'Platební režim (po dokončení / záloha / milníky) a splatnost.' },
          { key: 'dates', label: 'Datum zahájení a dokončení.' },
          { key: 'warranty', label: 'Podmínky případné záruky za jakost a pojištění.' },
        ],
      },
    ],
  },

  // ── Zaměstnávání ────────────────────────────────────────────────────────
  {
    kind: 'wizard',
    slug: 'jaky-vztah-potrebuji',
    title: 'Jaký vztah potřebuji?',
    shortTitle: 'Jaký vztah potřebuji',
    description: 'Pracovní smlouva, DPP, DPČ, nebo spolupráce s OSVČ? Několik otázek a doporučení s vysvětlením.',
    metaTitle: 'Pracovní smlouva, DPP, nebo OSVČ? Průvodce výběrem vztahu',
    metaDescription:
      'Bezplatný průvodce pro zaměstnavatele: podle délky spolupráce, řízení práce a rozsahu hodin doporučí pracovní smlouvu, DPP, DPČ nebo smlouvu s OSVČ.',
    situation: 'zamestnavam',
    answer:
      'Pokud člověk osobně pracuje vaším jménem, podle vašich pokynů a v podřízeném postavení, jde o závislou práci i u krátké výpomoci. Podle rozsahu zvažte pracovní smlouvu, DPP nebo DPČ. Na obchodní smlouvu lze objednat samostatnou zakázku na vlastní odpovědnost dodavatele.',
    legalNote: 'Závislou práci definuje § 2 zákoníku práce a smí být vykonávána jen v pracovněprávním vztahu (§ 3 ZP). Skrytý pracovní poměr („švarcsystém“) je nelegální prací podle zákona o zaměstnanosti.',
    sources: [
      ZP,
      { label: 'Zákon o zaměstnanosti (zákon č. 435/2004 Sb.) — e-Sbírka', href: 'https://e-sbirka.gov.cz/sb/2004/435' },
      { label: 'MPSV – minimální mzda pro rok 2027', href: MINIMUM_WAGE_2027_SOURCE },
      { label: 'VZP – zdravotní pojištění u DPP a DPČ v roce 2027', href: 'https://www.vzp.cz/o-nas/tiskove-centrum/otazky-tydne/zmeny-u-odvodu-na-zdravotnim-pojisteni-pro-dpp-a-dpc-2027' },
    ],
    primaryDocument: { href: '/zamestnavam', label: 'Zaměstnávám — přehled řešení' },
    related: [
      { href: '/nastroje/dpp-vs-pracovni-smlouva', label: 'DPP vs. pracovní smlouva' },
      { href: '/blog/svarcsystem-osvc-2026', label: 'Švarcsystém — rizika' },
    ],
    updatedAt: '2026-12-30',
    start: 'duration',
    questions: [
      {
        key: 'duration',
        question: 'Potřebujete člověka dlouhodobě a pravidelně?',
        help: 'Dlouhodobě = měsíce až roky, práce se opakuje každý týden.',
        options: [
          { label: 'Ano, dlouhodobě a pravidelně', next: 'control' },
          { label: 'Ne, jde o jednorázovou nebo omezenou spolupráci', next: 'hours' },
        ],
      },
      {
        key: 'control',
        question: 'Pracuje osobně vaším jménem, pod vaším vedením a podle vašich pokynů?',
        help: 'Rozhodující je skutečný způsob práce. Ani práce z domova nebo pružná pracovní doba sama o sobě závislou práci nevylučuje.',
        options: [
          { label: 'Ano', next: 'result:employment' },
          { label: 'Ne — pracuje samostatně a odpovídá za výsledek', next: 'independent' },
          { label: 'Nejsem si jistý', next: 'result:employment_caution' },
        ],
      },
      {
        key: 'independent',
        question: 'Nese vlastní podnikatelské riziko a fakturuje jako podnikatel (IČO)?',
        options: [
          { label: 'Ano', next: 'result:cooperation' },
          { label: 'Ne / nejsem si jistý', next: 'result:employment_caution' },
        ],
      },
      {
        key: 'hours',
        question: 'Kolik hodin u vás odpracuje pod vaším vedením?',
        help: 'Pro limit DPP sečtěte všechny hodiny práce na DPP u vás v jednom kalendářním roce. U samostatného dodavatele zvolte zakázku bez ohledu na počet hodin.',
        options: [
          { label: 'Nejvýše 300 hodin za rok', next: 'result:dpp' },
          { label: 'Více než 300 hodin za rok, v průměru nejvýše polovina stanovené týdenní pracovní doby', next: 'result:dpc' },
          { label: 'Více než 300 hodin za rok i více než polovina stanovené týdenní pracovní doby v průměru', next: 'result:employment' },
          { label: 'Rozsah hodin zatím neznám', next: 'result:employment_caution' },
          { label: 'Jde o samostatnou zakázku', next: 'oneoff' },
        ],
      },
      {
        key: 'oneoff',
        question: 'Objednáváte konkrétní výsledek (dílo, projekt), který dodá samostatně a na vlastní odpovědnost?',
        options: [
          { label: 'Ano', next: 'result:work_contract' },
          { label: 'Ne, potřebuji, aby pracoval podle mých pokynů', next: 'result:employment_caution' },
        ],
      },
    ],
    outcomes: [
      {
        key: 'employment',
        title: 'Pro tuto situaci pravděpodobně hledáte pracovní smlouvu',
        summary: 'Pro pravidelnou závislou práci nebo rozsah přesahující limity dohod zvažte pracovní poměr. Můžete sjednat i kratší úvazek.',
        explanation: [
          'Sjednejte druh práce, místo výkonu a den nástupu. Zkušební doba je volitelná, nejvýše 4 měsíce, u vedoucích 8 měsíců. U doby určité nejvýše polovina sjednaného trvání.',
          'Údaje podle § 37 ZP, které ve smlouvě chybějí, předejte písemně do 7 dnů od vzniku pracovního poměru.',
          'Nezapomeňte na přihlášení k pojištění a jednotné měsíční hlášení zaměstnavatele.',
        ],
        documents: [
          { href: '/pracovni', label: 'Pracovní smlouva online' },
          { href: '/balicek-zamestnavatel', label: 'Zaměstnavatel Start 2026 (smlouva + § 37 + nástup)' },
        ],
        related: [{ href: '/zamestnavam/pracovni-smlouva', label: 'Pracovní smlouva — kdy a jak' }],
      },
      {
        key: 'employment_caution',
        title: 'Nejdřív upřesněte způsob práce a rozsah hodin',
        summary: 'Bez znalosti rozsahu nelze potvrdit, že se vejdete do limitu DPP nebo DPČ. U řízené práce zvažte i pracovní poměr na kratší úvazek.',
        explanation: [
          'Fakturace „na IČO“ za práci pod vaším vedením může být posouzena jako nelegální práce s pokutou pro obě strany.',
          'Pro DPP platí nejvýše 300 hodin za kalendářní rok u jednoho zaměstnavatele. Pro DPČ ověřte průměrně nejvýše polovinu stanovené týdenní pracovní doby za trvání dohody, nejdéle za 52 týdnů.',
        ],
        caution: 'Pokud se vztah nachází na hranici, může vyžadovat individuální posouzení podle skutečného fungování spolupráce.',
        documents: [
          { href: '/pracovni', label: 'Pracovní smlouva online' },
          { href: '/dpp', label: 'Dohoda o provedení práce' },
        ],
        related: [{ href: '/blog/svarcsystem-osvc-2026', label: 'Švarcsystém — rizika a hranice' }],
      },
      {
        key: 'cooperation',
        title: 'Pro tuto situaci pravděpodobně hledáte smlouvu o spolupráci nebo o dílo',
        summary: 'Samostatný podnikatel s vlastními prostředky, riziky a klienty může spolupracovat na obchodní smlouvě.',
        explanation: [
          'Popište výsledek nebo službu, odměnu, termíny, mlčenlivost a ukončení spolupráce.',
          'Vyhněte se prvkům závislé práce: pevná pracovní doba, docházka, pokyny jako u zaměstnance.',
        ],
        caution: 'Hranice mezi spoluprací a závislou prací závisí na skutečném průběhu vztahu, nikoli na názvu smlouvy.',
        documents: [
          { href: '/spoluprace', label: 'Smlouva o spolupráci online' },
          { href: '/sluzby', label: 'Smlouva o poskytování služeb' },
        ],
        related: [{ href: '/zamestnavam/osvc', label: 'Spolupráce s OSVČ bez švarcsystému' }],
      },
      {
        key: 'dpp',
        title: 'Pro tuto situaci pravděpodobně hledáte dohodu o provedení práce (DPP)',
        summary: 'DPP je možná do 300 hodin práce za kalendářní rok. Sečtěte všechny DPP téhož pracovníka u vás.',
        explanation: [
          `Při stanovené týdenní pracovní době 40 hodin je minimální hodinová odměna ${hourly2026} Kč v roce 2026 a ${hourly2027} Kč v roce 2027.`,
          `Pojistné se odvádí od měsíčního úhrnu započitatelných příjmů ze všech DPP u vás ve výši ${dppThreshold2026} Kč v roce 2026 a ${dppThreshold2027} Kč v roce 2027.`,
          'DPP uzavřete písemně, evidujte hodiny a zaměstnance přihlaste u ČSSZ i při odměně pod hranicí pojištění.',
        ],
        documents: [{ href: '/dpp', label: 'Dohoda o provedení práce online' }],
        related: [
          { href: '/zamestnavam/dpp', label: 'DPP — limity a povinnosti' },
          { href: '/nastroje/dpp-vs-pracovni-smlouva', label: 'DPP vs. pracovní smlouva' },
        ],
      },
      {
        key: 'dpc',
        title: 'Pro tuto situaci pravděpodobně hledáte dohodu o pracovní činnosti (DPČ)',
        summary: 'DPČ lze sjednat i pod 300 hodin. Práce smí v průměru dosáhnout nejvýše poloviny stanovené týdenní pracovní doby, například 20 hodin při 40hodinovém týdnu.',
        explanation: [
          'Průměr počítejte za dobu, na kterou je DPČ uzavřena, nejdéle za 52 týdnů (§ 76 ZP).',
          `U zdravotního pojištění v roce 2027 činí hranice pro DPČ ${DPC_MONTHLY_THRESHOLD_2027_CZK.toLocaleString('cs-CZ')} Kč měsíčně v součtu z DPČ u téhož zaměstnavatele.`,
          'Pokud rozsah roste k plnému úvazku, zvažte pracovní smlouvu.',
        ],
        caution: 'Generátor DPČ zatím nenabízíme; pro pravidelnou práci ve větším rozsahu doporučujeme pracovní smlouvu.',
        documents: [{ href: '/pracovni', label: 'Pracovní smlouva online' }],
        related: [{ href: '/blog/dpp-dpc-porovnani-2026', label: 'DPP vs. DPČ — porovnání' }],
      },
      {
        key: 'work_contract',
        title: 'Pro tuto situaci pravděpodobně hledáte smlouvu o dílo',
        summary: 'Objednáváte konkrétní výsledek, který dodavatel provede samostatně a na vlastní odpovědnost.',
        explanation: [
          'Popište dílo, cenu, termín, předání a záruku.',
          'Dodavatel pracuje vlastními prostředky a nese riziko výsledku.',
        ],
        documents: [{ href: '/smlouva-o-dilo', label: 'Smlouva o dílo online' }],
        related: [{ href: '/blog/smlouva-o-dilo-vs-dpp-2026', label: 'Smlouva o dílo vs. DPP' }],
      },
    ],
    faq: [
      {
        question: 'Kdy musím uzavřít pracovní smlouvu místo spolupráce s OSVČ (švarcsystém)?',
        answer:
          'Pokud je práce vykonávána osobně, ve vztahu nadřízenosti a podřízenosti, jménem zaměstnavatele a podle jeho pokynů (§ 2 a § 3 zákoníku práce), jde o závislou práci. I u krátké výpomoci je třeba pracovněprávní vztah (pracovní poměr, DPP nebo DPČ).',
      },
      {
        question: 'Kdy se vyplatí dohoda o provedení práce (DPP) a jaké má limity?',
        answer:
          `Limit 300 hodin za kalendářní rok se vztahuje na všechny DPP u jednoho zaměstnavatele (§ 75 ZP). Při stanovené týdenní pracovní době 40 hodin činí hodinové minimum ${hourly2026} Kč v roce 2026 a ${hourly2027} Kč od 1. 1. 2027. Hranice pojištění pro součet započitatelných měsíčních příjmů z těchto DPP je ${dppThreshold2026} Kč v roce 2026 a ${dppThreshold2027} Kč v roce 2027.`,
      },
      {
        question: 'Kdy použít smlouvu o dílo nebo smlouvu o spolupráci s OSVČ?',
        answer:
          'Smlouva o dílo (§ 2586 OZ) nebo smlouva o spolupráci (§ 1746 OZ) je vhodná tehdy, když samostatný podnikatel nebo řemeslník dodává konkrétní výsledek či službu samostatně, vlastními prostředky, na vlastní podnikatelské riziko a bez pevné pracovní doby řízené objednatelem.',
      },
    ],
  },
  {
    kind: 'checklist',
    slug: 'dpp-vs-pracovni-smlouva',
    title: 'DPP vs. pracovní smlouva',
    shortTitle: 'DPP vs. pracovní smlouva',
    description: 'Porovnání limitů, odvodů a povinností. Zaškrtněte, co platí pro vaši situaci, a uvidíte, kam to vede.',
    metaTitle: 'DPP vs. pracovní smlouva 2027 – limity, odvody a povinnosti',
    metaDescription:
      `Porovnání DPP a pracovní smlouvy: 300 hodin, rozhodná částka ${dppThreshold2026} Kč (od 1. 1. 2027 ${dppThreshold2027} Kč), minimální mzda, dovolená, výpověď. Vyberte správný dokument.`,
    situation: 'zamestnavam',
    answer:
      `U DPP sečtěte všechny dohody jednoho pracovníka u stejného zaměstnavatele. Za kalendářní rok smí odpracovat nejvýše 300 hodin. Pojištění vzniká od měsíčního úhrnu započitatelných příjmů z DPP ${dppThreshold2027} Kč v roce 2027 (${dppThreshold2026} Kč v roce 2026). Pro pravidelnou práci ve větším rozsahu zvažte pracovní poměr.`,
    legalNote: 'Podmínky DPP upravují § 74–77a zákoníku práce, pracovní poměr § 33 a násl. U souběhu DPP se při výpočtu pojistného příjmy od různých zaměstnavatelů nesčítají.',
    sources: [
      ZP,
      { label: 'MPSV – minimální mzda a kratší pracovní doba', href: 'https://ppropo.mpsv.cz/XVIII1Minimalnimzdaanejnizsiurov' },
      { label: 'Rozhodná částka u DPP pro rok 2027 – sdělení č. 184/2026 Sb.', href: DPP_THRESHOLD_2027_SOURCE },
      { label: 'ČSSZ – pojištění zaměstnanců v roce 2027', href: 'https://www.cssz.gov.cz/web/cz/-/prehled-nejdulezitejsich-udaju-pro-socialni-zabezpeceni-v-roce-2027' },
    ],
    primaryDocument: { href: '/dpp', label: 'Vytvořit DPP' },
    related: [
      { href: '/pracovni', label: 'Pracovní smlouva online' },
      { href: '/blog/dpp-dohoda-provedeni-prace', label: 'DPP – limit 300 hodin a odvody' },
      { href: '/nastroje/jaky-vztah-potrebuji', label: 'Průvodce: Jaký vztah potřebuji?' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Rozsah práce',
        items: [
          { key: 'hours', label: 'Práce nepřesáhne 300 hodin za kalendářní rok u jednoho zaměstnavatele → DPP je možná.' },
          { key: 'regular', label: 'Práce je pravidelná a dlouhodobá (každý týden, celý rok) → spíše pracovní smlouva.' },
        ],
      },
      {
        title: 'Odměna a odvody',
        items: [
          {
            key: 'minwage',
            label: `Při stanovené týdenní pracovní době 40 hodin je hodinové minimum ${hourly2027} Kč v roce 2027 a ${hourly2026} Kč v roce 2026.`,
            detail: 'U kratšího sjednaného úvazku se měsíční minimum poměrně snižuje. Při kratší stanovené týdenní době, například u dvousměnného režimu, se hodinové minimum úměrně zvýší.',
          },
          { key: 'threshold', label: `Započitatelné příjmy z DPP u vás v měsíci dosáhnou ${dppThreshold2027} Kč v roce 2027 (${dppThreshold2026} Kč v roce 2026). Od této částky vzniká účast na pojištění.` },
          { key: 'salary', label: `Měsíční minimální mzda pro plný úvazek v roce 2027 je ${LABOR_RATES_2027.monthlyMinimum.toLocaleString('cs-CZ')} Kč. U zaměstnání malého rozsahu posuzujte účast na nemocenském pojištění podle příjmu v daném měsíci.` },
        ],
      },
      {
        title: 'Povinnosti zaměstnavatele',
        items: [
          { key: 'written', label: 'Písemná forma (DPP i pracovní smlouva).' },
          { key: 'info37', label: 'Údaje podle § 37 ZP, které v pracovní smlouvě chybějí, sdělit písemně do 7 dnů od vzniku pracovního poměru.', link: { href: '/balicek-zamestnavatel', label: 'Zaměstnavatel Start 2026' } },
          { key: 'info77a', label: 'DPP: údaje podle § 77a ZP, které v dohodě chybějí, sdělit písemně do 7 dnů od začátku práce.' },
          { key: 'vacation', label: 'U obou vztahů ověřit v daném roce alespoň 4 týdny nepřetržitého trvání a čtyřnásobek týdenní pracovní doby započtený pro dovolenou. U DPP jde o 28 dní a 80 hodin.', link: { href: '/blog/dovolena-dpp-2026', label: 'Dovolená u DPP' } },
          { key: 'notice', label: 'Pokud si strany nesjednají jiný způsob zrušení DPP, lze ji písemně vypovědět s 15denní výpovědní dobou ode dne doručení. U pracovního poměru je běžná výpovědní doba nejméně 2 měsíce (§ 51 ZP).' },
          { key: 'jmhz', label: 'Jednotné měsíční hlášení zaměstnavatele (od 2026) — pro pracovní poměr i dohody.', link: { href: '/zmeny-2027/zamestnavatele', label: 'Změny 2027 pro zaměstnavatele' } },
        ],
      },
    ],
  },
  {
    kind: 'checklist',
    slug: 'checklist-nastupu-zamestnance',
    title: 'Checklist nástupu zaměstnance',
    shortTitle: 'Nástup zaměstnance',
    description: 'Dokumenty a povinnosti při nástupu nového zaměstnance od podpisu pracovní smlouvy po první měsíční hlášení.',
    metaTitle: 'Checklist nástupu zaměstnance 2027 – dokumenty a povinnosti',
    metaDescription:
      'Bezplatný checklist nástupu zaměstnance: pracovní smlouva, informace podle § 37 ZP, přihlášení k pojištění, lékařská prohlídka, BOZP a měsíční hlášení.',
    situation: 'zamestnavam',
    answer:
      'Před zahájením práce uzavřete pracovní smlouvu, zajistěte případnou povinnou prohlídku a přihlaste zaměstnance u ČSSZ. Při nástupu proveďte školení BOZP. Chybějící údaje podle § 37 ZP sdělte do 7 dnů od vzniku pracovního poměru. Nástup oznamte zdravotní pojišťovně do 8 dnů. Měsíční hlášení podejte v následujícím měsíci.',
    legalNote: 'Informace o obsahu pracovního poměru: § 37 ZP (do 7 dnů od vzniku). Přihlášení u ČSSZ: před zahájením práce. JMHZ: zákon č. 323/2025 Sb.',
    sources: [
      ZP,
      { label: 'ČSSZ – přihlášení zaměstnance', href: 'https://www.cssz.gov.cz/evidence-zamestnancu-prihlaseni-zmena-odhlaseni-' },
      { label: 'ČSSZ – lhůty měsíčního hlášení', href: 'https://www.cssz.gov.cz/web/cz/kdo-podava-jmh-' },
      { label: 'VZP – oznamovací povinnost zaměstnavatele', href: 'https://www.vzp.cz/platci/informace/zamestnavatel/povinnosti-zamestnavatele/oznamovaci-povinnost' },
      { label: 'MPSV – hlášení nástupu cizinců', href: 'https://mpsv.gov.cz/hlaseni-nastupu-do-zamestnani-nebo-k-vykonu-prace-cizich-statnich-prislusniku-pres-jmhz-od-1-dubna-2026-1' },
      { label: 'MPSV – povinné vstupní prohlídky', href: 'https://mpsv.gov.cz/od-30-zari-2025-je-zrusena-povinnost-povinnych-pracovnelekarskych-prohlidek-u-praci-na-dpp-dpc-v-druhe-nerizikove-kategorii' },
    ],
    primaryDocument: { href: '/balicek-zamestnavatel', label: 'Připravit balíček Zaměstnavatel Start' },
    related: [
      { href: '/pracovni', label: 'Pracovní smlouva online' },
      { href: '/zamestnavam/pracovni-smlouva', label: 'Pracovní smlouva — kdy a jak' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Před nástupem',
        items: [
          { key: 'contract', label: 'Písemně sjednat druh práce, místo výkonu a den nástupu. Případnou zkušební dobu sjednat písemně nejpozději v den vzniku pracovního poměru.', link: { href: '/pracovni', label: 'Pracovní smlouva' } },
          { key: 'medical', label: 'Ověřit povinnost vstupní prohlídky podle kategorie práce a zvláštních předpisů. U mladistvých zajistit prohlídku i v první kategorii.' },
          { key: 'docs', label: 'Ověřit totožnost, dohodnout způsob výplaty a podle situace vyžádat zápočtový list či nabídnout podpis prohlášení poplatníka.' },
          { key: 'foreigner', label: 'U cizince ověřit právo pobytu a práce. Nástup zahraničního zaměstnance hlásit přes registraci zaměstnance v JMHZ (REGZEC).' },
          {
            key: 'cssz',
            label: 'Přihlášení zaměstnance u ČSSZ ještě před zahájením práce (nejdříve 8 dnů předem).',
            detail: 'U občana ČR stačí předregistrace a zbývající údaje doplníte do 8 dnů od nástupu; zahraniční zaměstnanec musí být plně přihlášen před nástupem.',
          },
        ],
      },
      {
        title: 'V den nástupu',
        items: [
          { key: 'bozp', label: 'Školení BOZP a PO, seznámení s vnitřními předpisy.' },
          { key: 'info37', label: 'Písemně doplnit údaje podle § 37 ZP, které chybějí ve smlouvě, do 7 dnů od vzniku pracovního poměru.' },
          { key: 'equipment', label: 'Předání vybavení protokolem; u home office dohoda o práci na dálku.' },
        ],
      },
      {
        title: 'Do 8 dnů a průběžně',
        items: [
          { key: 'zp', label: 'Oznámení zdravotní pojišťovně do 8 dnů.' },
          { key: 'jmhz', label: 'Podat jednotné měsíční hlášení za první měsíc od 1. do 20. dne následujícího kalendářního měsíce.' },
          { key: 'payroll', label: 'Založit mzdový list a evidenci pracovní doby.' },
        ],
      },
    ],
  },
  {
    kind: 'checklist',
    slug: 'kontrola-pripravenosti-2027',
    title: 'Kontrola připravenosti na změny 2027',
    shortTitle: 'Připravenost 2027',
    description: 'Projděte, zda máte vyřešené změny, které se zaměstnavatelů a podnikatelů týkají v přechodu na rok 2027.',
    metaTitle: 'Kontrola připravenosti na změny 2027: zaměstnavatel a OSVČ',
    metaDescription:
      'Bezplatná kontrola připravenosti: minimální mzda 2027, jednotné měsíční hlášení, limity DPP, zálohy OSVČ, paušální daň. Každý bod s oficiálním zdrojem.',
    situation: 'zamestnavam',
    answer:
      'Projděte body, které se vás týkají. U zaměstnanců rozhoduje období práce, u OSVČ druh činnosti a režim plateb. Počítadlo ukazuje počet označených bodů, samo o sobě nepotvrzuje splnění zákonných povinností.',
    sources: [
      { label: 'Minimální mzda pro rok 2027 — sdělení MPSV č. 171/2026 Sb.', href: MINIMUM_WAGE_2027_SOURCE },
      { label: 'Rozhodná částka u DPP — sdělení MPSV č. 184/2026 Sb.', href: DPP_THRESHOLD_2027_SOURCE },
      { label: 'ČSSZ — JMHZ', href: 'https://www.cssz.gov.cz/co-je-jmhz-' },
      { label: 'ČSSZ – zálohy OSVČ na důchodové pojištění', href: 'https://www.cssz.gov.cz/zalohy-na-pojistne-na-duchodove-pojisteni' },
      { label: 'VZP – zdravotní pojištění pro rok 2027', href: 'https://www.vzp.cz/o-nas/tiskove-centrum/otazky-tydne/platby-zdravotniho-pojisteni-v-roce-2027' },
      { label: 'PSP ČR – stav projednávání zákona o účetnictví', href: 'https://www.psp.cz/sqw/historie.sqw?o=10&t=63' },
      { label: 'Ochrana spotřebitele – zákon č. 271/2026 Sb.', href: 'https://e-sbirka.gov.cz/sb/2026/271' },
      { label: 'ČOI – odstoupení od smlouvy online', href: 'https://coi.gov.cz/tlacitko-usnadni-odstoupeni-od-smlouvy/' },
      { label: 'Elektronické podpisy – čl. 25 nařízení eIDAS', href: 'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX%3A02014R0910-20241018' },
      ZP,
      { label: 'Finanční správa — Zálohy a lhůty paušální daně pro rok 2027', href: 'https://financnisprava.gov.cz/cs/financni-sprava/media-a-verejnost/tiskove-zpravy-gfr/tiskove-zpravy-2026/pausalni-dan-2027-nove-zalohy-a-moznost-eet-off' },
    ],
    primaryDocument: { href: '/zmeny-2027', label: 'Otevřít legislativní radar 2027' },
    related: [
      { href: '/zmeny-2027/zamestnavatele', label: 'Změny 2027 pro zaměstnavatele' },
      { href: '/zmeny-2027/osvc-a-podnikatele', label: 'Změny 2027 pro OSVČ' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Zaměstnavatel',
        items: [
          { key: 'jmhz', label: 'Jednotné měsíční hlášení podáváme od 1. do 20. dne následujícího měsíce. Kontrolujeme i výsledek zpracování.', link: { href: '/zmeny-2027/zamestnavatele#jmhz-jednotne-mesicni-hlaseni', label: 'JMHZ' } },
          { key: 'minwage', label: `Pro práci od 1. ledna 2027 zkontrolujeme minimum ${LABOR_RATES_2027.monthlyMinimum.toLocaleString('cs-CZ')} Kč měsíčně nebo ${formatHourlyMinimum(LABOR_RATES_2027.hourlyMinimum)} Kč/h při stanovené době 40 hodin týdně.`, link: { href: '/zmeny-2027/zamestnavatele#minimalni-mzda-2027', label: 'Minimální mzda 2027' } },
          { key: 'dpp', label: `U stejného zaměstnavatele sčítáme měsíční příjmy ze všech DPP. Od ledna 2027 vzniká účast na pojištění už při dosažení ${dppThreshold2027} Kč.`, link: { href: '/zmeny-2027/zamestnavatele#dpp-rozhodna-castka-2026', label: 'DPP 2026 a 2027' } },
          { key: 'flexi', label: 'Vzory pracovních smluv odpovídají flexinovele (zkušební doba, doručování).', link: { href: '/zmeny-2027/zamestnavatele#flexinovela-zakoniku-prace', label: 'Flexinovela' } },
        ],
      },
      {
        title: 'OSVČ a podnikatel',
        items: [
          { key: 'osvc-social-2027', label: 'Mimo paušální režim mám ověřený předpis důchodového pojištění. Od ledna 2027 je běžná minimální záloha při hlavní činnosti 5 281 Kč měsíčně.',
            detail: 'Pro vedlejší činnost s povinností platit zálohy je minimum 1 660 Kč. Pro některé začínající OSVČ platí nižší základ nebo dočasné zproštění od záloh.', link: { href: '/zmeny-2027/osvc-a-podnikatele#osvc-minimalni-zalohy-35-procent', label: 'Zálohy OSVČ' } },
          { key: 'osvc-health-2027', label: 'Ověřil jsem, zda pro mě platí minimální záloha na zdravotní pojištění 3 488 Kč měsíčně.',
            detail: 'Mimo paušální režim je záloha za leden 2027 splatná do 8. února. Při souběhu se zaměstnáním nebo u státních pojištěnců mohou platit výjimky.' },
          { key: 'pausal-2027', label: 'V paušálním režimu mám nastavenou jednu měsíční platbu podle pásma. V roce 2027 činí 9 661 Kč, 16 745 Kč nebo 27 139 Kč.',
            detail: 'Pro vstup či změnu pásma od začátku roku připadá termín na 11. ledna, běžná lednová platba je splatná 20. ledna. Při platné volbě EET OFF v I. pásmu činí platba 11 061 Kč včetně přirážky.', link: { href: '/zmeny-2027/osvc-a-podnikatele#pausalni-dan-2027', label: 'Paušální daň' } },
          { key: 'accounting', label: 'Sleduji projednávání nového zákona o účetnictví (zatím beze změny povinností).', link: { href: '/zmeny-2027/osvc-a-podnikatele#novy-zakon-o-ucetnictvi', label: 'Zákon o účetnictví' } },
        ],
      },
      {
        title: 'Smlouvy a spotřebitelé',
        items: [
          { key: 'consumer-repair-2027', label: 'Při prodeji zboží spotřebitelům od 1. ledna 2027 počítáme s delší dobou pro vytknutí vady po opravě.',
            detail: 'U běžného zboží jde po odstranění vady opravou o tři roky od převzetí. U použité věci se sjednanou kratší dobou se při první opravě tato doba prodlouží o rok.', link: { href: '/zmeny-2027/spotrebitele', label: 'Změny pro spotřebitele' } },
          { key: 'withdrawal-2027', label: 'U smluv uzavřených přes online rozhraní zajišťujeme od 1. ledna 2027 funkci pro odstoupení, pokud má spotřebitel právo odstoupit.', link: { href: '/zmeny-2027/smlouvy-online#online-odstoupeni-2027', label: 'Odstoupení online' } },
          { key: 'esign', label: 'Máme jasno, kdy stačí prostý elektronický podpis a kdy potřebujeme ověřený.', link: { href: '/zmeny-2027/smlouvy-online', label: 'Smlouvy online' } },
        ],
      },
    ],
  },

  // ── Auto ────────────────────────────────────────────────────────────────
  {
    kind: 'checklist',
    slug: 'checklist-prodeje-auta',
    title: 'Checklist prodeje auta',
    shortTitle: 'Prodej auta',
    description: 'Od inzerátu po přepis: co připravit, co uvést do smlouvy a co si pohlídat při předání.',
    metaTitle: 'Checklist prodeje auta 2027 – smlouva, předání, přepis',
    metaDescription:
      'Doklady, popis vad, smlouva s VIN a stavem tachometru, pojištění a žádost o přepis do 10 pracovních dnů od převodu vlastnictví.',
    situation: 'auto',
    answer:
      'Připravte osvědčení o registraci, technický průkaz, pokud byl vydán, a doklad totožnosti. Do smlouvy uveďte VIN, stav tachometru, cenu, známé vady a okamžik převodu vlastnictví. Od převodu máte 10 pracovních dnů na podání společné žádosti o zápis změny vlastníka.',
    legalNote: 'Při úhradě v hotovosti se do limitu 270 000 Kč sčítají platby téhož plátce stejnému příjemci za kalendářní den. Od 10. 7. 2027 musí obchodníci dodržet i limit 10 000 EUR nebo jeho ekvivalent za jednu či více zjevně souvisejících operací. Unijní limit se nevztahuje na platby mezi fyzickými osobami mimo jejich profesní činnost.',
    sources: [
      OZ,
      { label: 'Zákon o podmínkách provozu vozidel č. 56/2001 Sb.', href: 'https://e-sbirka.gov.cz/sb/2001/56' },
      { label: 'Pojištění odpovědnosti z provozu vozidla – Portál veřejné správy', href: 'https://portal.gov.cz/informace/pojisteni-motoroveho-vozidla-INF-299' },
      { label: 'Zákon o omezení plateb v hotovosti (§ 4)', href: 'https://e-sbirka.gov.cz/sb/2004/254' },
      { label: 'Nařízení EU 2024/1624 (čl. 80 a 90)', href: 'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX%3A32024R1624' },
    ],
    primaryDocument: { href: '/auto', label: 'Vytvořit kupní smlouvu na vozidlo' },
    related: [
      { href: '/blog/prodej-auta-prodavajici-2026', label: 'Prodej auta z pohledu prodávajícího' },
      { href: '/blog/doklady-pri-prodeji-auta-2026', label: 'Doklady při prodeji auta' },
      { href: '/balicek-prodej-vozidla', label: 'Balíček pro prodej vozidla' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Před prodejem',
        items: [
          { key: 'docs', label: 'Připravit osvědčení o registraci, případný technický průkaz, servisní knihu a údaje o STK.' },
          { key: 'condition', label: 'Popsat stav a známé vady včetně vad, které nejsou při prohlídce patrné.' },
          { key: 'history', label: 'Připravená historie: nájezd, nehody, počet majitelů.' },
        ],
      },
      {
        title: 'Smlouva',
        items: [
          { key: 'vin', label: 'VIN, SPZ, stav tachometru, datum první registrace.' },
          { key: 'price', label: 'Dohodnout cenu a způsob úhrady. Při překročení některého z příslušných limitů zvolit převod.' },
          { key: 'defects', label: 'Výslovně uvedené vady a prohlášení o stavu.' },
          { key: 'transfer', label: 'Dohodnout postup podání žádosti. Při zastoupení připravit platnou plnou moc.', link: { href: '/plna-moc', label: 'Plná moc' } },
        ],
      },
      {
        title: 'Předání a po prodeji',
        items: [
          { key: 'protocol', label: 'Předávací protokol s klíči, doklady a stavem tachometru.', link: { href: '/blog/predani-vozidla-kupujicimu-2026', label: 'Předání vozidla' } },
          { key: 'registry', label: 'Podat společnou žádost do 10 pracovních dnů od převodu vlastnictví na úřadě nebo přes Portál dopravy.', link: { href: '/nastroje/prepis-vozidla-co-potrebuji', label: 'Přepis vozidla' } },
          { key: 'insurance', label: 'Oznámit prodej pojišťovně bez zbytečného odkladu. S novým provozovatelem předem zajistit návaznost povinného ručení.' },
        ],
      },
    ],
  },
  {
    kind: 'checklist',
    slug: 'checklist-koupe-auta',
    title: 'Checklist koupě auta',
    shortTitle: 'Koupě auta',
    description: 'Co prověřit před koupí ojetého auta a jak zaznamenat jeho stav pro případ reklamace.',
    metaTitle: 'Koupě ojetého auta 2027 – prověření, smlouva, vady',
    metaDescription:
      'Bezplatný checklist pro kupujícího: prověření VIN a historie, prohlídka, zkušební jízda, smlouva s tachometrem a vadami, přepis a pojištění.',
    situation: 'auto',
    answer:
      'Porovnejte VIN na vozidle a v dokladech, zkontrolujte historii a technický stav. Ve smlouvě zachyťte i stav tachometru a známé vady. Zajistěte návaznost povinného ručení a podejte s prodávajícím žádost o přepis do 10 pracovních dnů od převodu vlastnictví.',
    legalNote: 'Při koupi od podnikatele jako spotřebitel máte zvláštní ochranu (§ 2158 a násl. OZ). U použité věci lze dohodou zkrátit dvouletou dobu pro projevení vady až na jeden rok (§ 2168 OZ). Mezi soukromými osobami platí obecná pravidla § 2099 a násl. OZ.',
    sources: [
      OZ,
      { label: 'Zákon o podmínkách provozu vozidel č. 56/2001 Sb.', href: 'https://e-sbirka.gov.cz/sb/2001/56' },
      { label: 'Pojištění odpovědnosti z provozu vozidla – Portál veřejné správy', href: 'https://portal.gov.cz/informace/pojisteni-motoroveho-vozidla-INF-299' },
    ],
    primaryDocument: { href: '/auto', label: 'Vytvořit kupní smlouvu na vozidlo' },
    related: [
      { href: '/blog/kupni-smlouva-auto-kupujici-2026', label: 'Kupní smlouva z pohledu kupujícího' },
      { href: '/prodej-vozidla/vady-ojeteho-auta', label: 'Vady ojetého auta' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Prověření',
        items: [
          { key: 'vin', label: 'Porovnat VIN v dokladech a na autě. Zvlášť prověřit nájezd, nehody a případná zástavní práva.' },
          { key: 'owner', label: 'Prodávající je zapsaný vlastník, nebo má plnou moc.' },
          { key: 'inspection', label: 'Prohlídka v servisu nebo s nezávislým technikem, zkušební jízda.' },
        ],
      },
      {
        title: 'Smlouva',
        items: [
          { key: 'mileage', label: 'Stav tachometru a prohlášení o původnosti nájezdu.' },
          { key: 'defects', label: 'Vyjmenované vady; obecné „prodává se jak stojí a leží“ nezbavuje odpovědnosti za zamlčené vady.' },
          { key: 'price', label: 'Cena, způsob úhrady a okamžik přechodu vlastnictví.' },
          { key: 'handover', label: 'Předání klíčů, dokladů a příslušenství v protokolu.' },
        ],
      },
      {
        title: 'Po koupi',
        items: [
          { key: 'insurance', label: 'Ověřit, že provozovatel zajistil povinné ručení bez mezery v krytí.' },
          { key: 'registry', label: 'Podat žádost o přepis do 10 pracovních dnů od převodu vlastnictví.', link: { href: '/nastroje/prepis-vozidla-co-potrebuji', label: 'Přepis vozidla' } },
          { key: 'defects_notice', label: 'Zjištěné vady zdokumentovat a oznámit prodávajícímu co nejdříve, ideálně písemně.' },
        ],
      },
    ],
  },
  {
    kind: 'checklist',
    slug: 'prepis-vozidla-co-potrebuji',
    title: 'Přepis vozidla — co potřebuji',
    shortTitle: 'Přepis vozidla',
    description: 'Doklady, lhůta a postup zápisu změny vlastníka vozidla — online přes Portál dopravy nebo na úřadě.',
    metaTitle: 'Přepis auta 2027 – doklady, lhůta a poplatky',
    metaDescription:
      'Doklady k přepisu vozidla, lhůta 10 pracovních dnů, společná žádost prodávajícího a kupujícího, plná moc. Pojištění a evidenční kontrolu ověří úřad sám.',
    situation: 'auto',
    answer:
      'Společnou žádost o přepis auta podejte do 10 pracovních dnů od převodu vlastnictví. Vyřídit ji můžete na kterémkoli obecním úřadě obce s rozšířenou působností. Na Portálu dopravy prodávající žádost připraví, kupující ji pomocí kódu nebo odkazu dokončí a na zvoleném úřadě pak předloží doklady a převezme nové.',
    legalNote: 'Podle § 8 zákona č. 56/2001 Sb. se lhůta vztahuje na podání žádosti. Pokud obě strany podají žádost přes Portál dopravy samy, vzájemnou plnou moc nepotřebují.',
    sources: [
      { label: 'Změna vlastníka vozidla a poplatky – Portál veřejné správy', href: 'https://portal.gov.cz/sluzby-vs/zapis-zmeny-vlastnika-vozidla-v-registru-silnicnich-vozidel-S8478' },
      { label: 'Pojištění odpovědnosti z provozu vozidla – Portál veřejné správy', href: 'https://portal.gov.cz/informace/pojisteni-motoroveho-vozidla-INF-299' },
      { label: 'Zákon č. 56/2001 Sb. — e-Sbírka', href: 'https://e-sbirka.gov.cz/sb/2001/56' },
      { label: 'Ministerstvo dopravy — Změna vlastníka vozidla (životní situace)', href: 'https://md.gov.cz/Zivotni-situace/Registr-vozidel/zmena-vlastnika' },
      { label: 'Ministerstvo dopravy — Prodloužená platnost evidenční kontroly (od 1. 7. 2025)', href: 'https://md.gov.cz/Media/Media-a-tiskove-zpravy/Prodlouzena-platnost-evidencni-kontroly-osobnich-a' },
    ],
    primaryDocument: { href: '/plna-moc', label: 'Vytvořit plnou moc k přepisu' },
    related: [
      { href: '/blog/prepis-vozidla-2026', label: 'Přepis vozidla 2026 — průvodce' },
      { href: '/blog/prepis-auta-online-portal-dopravy-2026', label: 'Přepis online přes Portál dopravy' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Doklady',
        items: [
          { key: 'id', label: 'Doklad totožnosti obou stran (nebo zmocněnce).' },
          { key: 'tp', label: 'Osvědčení o registraci vozidla a technický průkaz, pokud byl vydán.' },
          { key: 'insurance', label: 'Povinné ručení zajišťuje provozovatel. Úřad ho ověří v evidenci České kanceláře pojistitelů, zelená karta se nepředkládá.' },
          { key: 'inspection', label: 'Ověřit platnou evidenční kontrolu. U běžného osobního auta ji pokrývá pravidelná technická prohlídka zpravidla na dva roky. Před první STK může být samostatná kontrola nutná.' },
          { key: 'poa', label: 'Při zastoupení na úřadě připravit například listinnou plnou moc s úředně ověřeným podpisem zmocnitele.', link: { href: '/plna-moc', label: 'Plná moc' } },
        ],
      },
      {
        title: 'Postup',
        items: [
          { key: 'deadline', label: 'Podat žádost do 10 pracovních dnů od převodu vlastnictví.' },
          { key: 'where', label: 'Kterýkoli úřad obce s rozšířenou působností, nebo online přes Portál dopravy (obě strany s elektronickou identitou).' },
          { key: 'fee', label: 'Počítat se správním poplatkem za běžné osobní auto 800 Kč. Při podání přes Portál dopravy je to 640 Kč po slevě 20 %.' },
        ],
      },
    ],
  },

  // ── Pronájem ────────────────────────────────────────────────────────────
  {
    kind: 'checklist',
    slug: 'checklist-uzavreni-najmu',
    title: 'Checklist uzavření nájmu',
    shortTitle: 'Uzavření nájmu',
    description: 'Co si dohodnout a ověřit před podpisem nájemní smlouvy na byt nebo dům.',
    metaTitle: 'Nájem bytu 2027 – smlouva, kauce a předání',
    metaDescription:
      'Před podpisem nájmu bytu zkontrolujte délku nájmu, nájemné a služby, společný limit kauce a smluvních pokut, předávací protokol a energie.',
    situation: 'pronajimam',
    answer:
      'Nájem bytu sjednejte písemně. Přesně označte byt, stanovte nájemné, zálohy na služby a dobu nájmu. Bez ujednání o době jde zpravidla o nájem na dobu neurčitou. Kauce spolu se smluvními pokutami smí činit nejvýše trojnásobek měsíčního nájemného bez služeb.',
    legalNote: 'Při nájemném 15 000 Kč a zálohách 3 000 Kč činí společný limit 45 000 Kč. Po složení kauce 35 000 Kč zbývá na smluvní pokuty nejvýše 10 000 Kč (§ 2254 OZ).',
    sources: [
      OZ,
      { label: 'MMR – platby při nájmu bytu', href: 'https://mmr.gov.cz/cs/ministerstvo/bytova-politika/najemni-vztahy/platby-spojene-s-najmem-bytu' },
    ],
    primaryDocument: { href: '/najem', label: 'Vytvořit nájemní smlouvu' },
    related: [
      { href: '/blog/najemni-smlouva-vzor-2026', label: 'Nájemní smlouva 2026 — co musí obsahovat' },
      { href: '/blog/kauce-pronajem-bytu-2026', label: 'Kauce při pronájmu' },
      { href: '/balicek-pronajimatel', label: 'Balíček pro pronajímatele' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Ověření',
        items: [
          { key: 'owner', label: 'Ověřit vlastníka v katastru a oprávnění pronajímatele. Nabízí-li byt nájemce, ověřit podmínky podnájmu.' },
          { key: 'tenant', label: 'Totožnost nájemce; u více nájemců společný nájem.' },
        ],
      },
      {
        title: 'Smlouva',
        items: [
          { key: 'subject', label: 'Přesné označení bytu a příslušenství.' },
          { key: 'term', label: 'Doba určitá / neurčitá a případné prodloužení.', link: { href: '/blog/najem-na-dobu-urcitou-neurcitou-2026', label: 'Doba určitá vs. neurčitá' } },
          { key: 'rent', label: 'Nájemné, zálohy na služby a způsob vyúčtování.' },
          { key: 'deposit', label: 'Sečíst kauci a sjednané smluvní pokuty. Limit jsou tři měsíční nájmy bez služeb. Převzetí kauce potvrdit.' },
          { key: 'rules', label: 'Vyjasnit pravidla soužití, drobné opravy a úpravy bytu. Zvíře lze chovat, pokud tím nevznikají nepřiměřené obtíže (§ 2258 OZ).' },
          { key: 'indexation', label: 'Inflační doložka, pokud chcete nájemné zvyšovat.', link: { href: '/blog/valorizace-najemneho-2026', label: 'Valorizace nájemného' } },
        ],
      },
      {
        title: 'Předání',
        items: [
          { key: 'protocol', label: 'Předávací protokol se stavem bytu, vybavením a měřidly.', link: { href: '/nastroje/checklist-predani-bytu', label: 'Checklist předání bytu' } },
          { key: 'keys', label: 'Počet předaných klíčů.' },
          { key: 'energy', label: 'Převod nebo přepis energií a internetu.' },
        ],
      },
    ],
  },
  {
    kind: 'checklist',
    slug: 'checklist-predani-bytu',
    title: 'Checklist předání bytu',
    shortTitle: 'Předání bytu',
    description: 'Jak předat byt nájemci (nebo ho převzít zpět), aby nevznikl spor o stav, vybavení a kauci.',
    metaTitle: 'Předání bytu 2027 – protokol, měřidla a vybavení',
    metaDescription:
      'Bezplatný checklist k předání bytu: stav místností, vybavení, stavy měřidel, klíče, fotodokumentace, podpis protokolu. Vhodné pro nastěhování i vrácení bytu.',
    situation: 'pronajimam',
    answer:
      'Do protokolu zapište datum předání, stav místností a vybavení, odečty měřidel a počet klíčů. Přiložte fotografie. Při vrácení porovnejte stav s původním protokolem, běžné opotřebení se nájemci neúčtuje.',
    legalNote: 'Pro odevzdání bytu je podstatné, že pronajímatel obdržel klíče a nic mu nebrání v přístupu a užívání (§ 2292 OZ). Nájemce neodpovídá za běžné opotřebení ani za vady, které má odstranit pronajímatel (§ 2293 OZ).',
    sources: [
      OZ,
      { label: 'MMR – skončení nájmu', href: 'https://mmr.gov.cz/cs/ministerstvo/bytova-politika/najemni-vztahy/skonceni-najmu' },
      { label: 'MMR – platby při nájmu bytu', href: 'https://mmr.gov.cz/cs/ministerstvo/bytova-politika/najemni-vztahy/platby-spojene-s-najmem-bytu' },
    ],
    primaryDocument: { href: '/balicek-pronajimatel', label: 'Nájemní smlouva s předávacím protokolem' },
    related: [
      { href: '/blog/predani-bytu-najemci-2026', label: 'Jak správně předat byt nájemci' },
      { href: '/blog/vraceni-kauce-po-skonceni-najmu-2026', label: 'Vrácení kauce' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Před předáním',
        items: [
          { key: 'clean', label: 'Byt vyklizený a uklizený; drobné závady opravené nebo zapsané.' },
          { key: 'keys', label: 'Spočítat a předat všechny sady klíčů včetně čipů.' },
        ],
      },
      {
        title: 'Při předání',
        items: [
          { key: 'rooms', label: 'Projít každou místnost, zapsat stav podlah, stěn, oken, dveří.' },
          { key: 'equipment', label: 'Seznam vybavení a spotřebičů se stavem.' },
          { key: 'meters', label: 'Stavy elektroměru, plynoměru, vodoměrů, případně tepla.' },
          { key: 'photos', label: 'Fotografie s datem jako příloha protokolu.' },
          { key: 'sign', label: 'Podpis obou stran, každá má vyhotovení.' },
        ],
      },
      {
        title: 'Po předání',
        items: [
          { key: 'energy', label: 'Nahlásit stavy měřidel dodavatelům / přepsat odběr.' },
          { key: 'deposit', label: 'Potvrdit převzetí kauce. Při skončení nájmu vypořádat kauci včetně úroků a případného započtení dluhů z nájmu.' },
        ],
      },
    ],
  },
  {
    kind: 'checklist',
    slug: 'checklist-ukonceni-najmu',
    title: 'Checklist ukončení nájmu',
    shortTitle: 'Ukončení nájmu',
    description: 'Výpověď nebo dohoda, převzetí bytu zpět, vyúčtování služeb a vrácení kauce — krok za krokem.',
    metaTitle: 'Ukončení nájmu bytu 2027 – výpověď, předání, kauce',
    metaDescription:
      'Dohoda nebo výpověď nájmu, povinné poučení nájemce, počítání výpovědní doby, předání bytu, vyúčtování služeb a vrácení kauce s úroky.',
    situation: 'pronajimam',
    answer:
      'Nájem lze ukončit dohodou nebo výpovědí, u doby určité také jejím uplynutím. Výpověď musí být písemná a dojít druhé straně. Pronajímatel musí uvést zákonný důvod a poučit nájemce o právu vznést námitky a navrhnout soudní přezkum do dvou měsíců od doručení výpovědi.',
    legalNote: 'Výpovědní doba běží od prvního dne měsíce po doručení (§ 2286 OZ). Při doručení 15. ledna 2027 běží tříměsíční výpovědní doba od 1. února do 30. dubna 2027. Pro výpověď bez výpovědní doby podle § 2291 OZ je nutná předchozí výzva k nápravě v přiměřené době.',
    sources: [
      OZ,
      { label: 'MMR – skončení nájmu', href: 'https://mmr.gov.cz/cs/ministerstvo/bytova-politika/najemni-vztahy/skonceni-najmu' },
      { label: 'Nejvyšší soud – poučení o soudním přezkumu (26 Cdo 2029/2023)', href: 'https://sbirka.nsoud.cz/sbirka/23384/' },
      { label: 'Vyúčtování služeb od 1. 1. 2027 (§ 7)', href: 'https://e-sbirka.gov.cz/sb/2013/67/2027-01-01' },
      { label: 'Zrušení údaje o trvalém pobytu – Portál veřejné správy', href: 'https://portal.gov.cz/sluzby-vs/zruseni-udaje-o-mistu-trvaleho-pobytu-na-navrh-S589' },
    ],
    primaryDocument: { href: '/najem', label: 'Nájemní smlouva online' },
    related: [
      { href: '/blog/vypoved-z-najmu-bytu-2026', label: 'Výpověď z nájmu bytu' },
      { href: '/blog/vraceni-kauce-po-skonceni-najmu-2026', label: 'Vrácení kauce po skončení nájmu' },
      { href: '/pro-pronajimatele/neplaceni-najemneho', label: 'Nájemce neplatí nájem' },
    ],
    updatedAt: '2026-12-30',
    sections: [
      {
        title: 'Ukončení',
        items: [
          { key: 'how', label: 'Ověřit dobu nájmu a způsob ukončení. Nájemce může nájem na dobu neurčitou vypovědět i bez uvedení důvodu.' },
          { key: 'notice', label: 'U výpovědi pronajímatele zkontrolovat důvod, poučení o námitkách a soudním přezkumu i dvouměsíční lhůtu. Doručení doložit.' },
          { key: 'period', label: 'U výpovědi s výpovědní dobou počítat od prvního dne měsíce následujícího po doručení.' },
        ],
      },
      {
        title: 'Vrácení bytu',
        items: [
          { key: 'protocol', label: 'Převzetí bytu protokolem a porovnání s protokolem z nastěhování.', link: { href: '/nastroje/checklist-predani-bytu', label: 'Checklist předání bytu' } },
          { key: 'meters', label: 'Stavy měřidel a odhlášení energií.' },
          { key: 'keys', label: 'Vrácení všech klíčů.' },
        ],
      },
      {
        title: 'Peníze',
        items: [
          { key: 'services', label: 'Vyúčtování záloh na služby doručit do 4 měsíců po skončení zúčtovacího období. Platby vypořádat v dohodnuté lhůtě, nejpozději do 4 měsíců od doručení vyúčtování.' },
          { key: 'deposit', label: 'Při skončení nájmu vrátit kauci s úroky alespoň v zákonné výši a doložit případné započtení dluhů z nájmu.' },
          { key: 'domicile', label: 'U občana ČR lze navrhnout zrušení trvalého pobytu, pokud mu zaniklo právo užívat byt a skutečně ho už neužívá.' },
        ],
      },
    ],
  },
];

export function getPortalTool(slug: string): PortalTool | null {
  return PORTAL_TOOLS.find((tool) => tool.slug === slug) ?? null;
}

export function getPortalToolsForSituation(situation: PortalSituationKey): PortalTool[] {
  return PORTAL_TOOLS.filter((tool) => tool.situation === situation);
}
