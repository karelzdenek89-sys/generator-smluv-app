import { forceMajeureClause, infrastructureClause } from './legal/force-majeure';
import {
  DPP_THRESHOLD_NOTE,
  DPP_VACATION_NOTE,
  MIN_WAGE_HOURLY_2026_CZK,
  LEASE_MINOR_REPAIRS_NOTE,
  LOAN_ASSIGNMENT_CONSUMER_SAFE,
} from './legal-constants-2026';
import { hasCheckoutAddon } from './checkout-addons';
import { loanUsesCurrentTerms } from './loan-schedule';
import { isCashOverLimit, isCzk, normalizeMoneyFields } from './money';
import {
  normalizePackageVersion,
  PACKAGE_VERSION_WITH_FLAG_OUTPUTS,
} from './packages';
import { getEffectiveTrialPeriodMonths } from './labor-law-validation';
import { formatHourlyMinimum, getDppDocumentLaborRates, LEGACY_LABOR_TERMS_VERSION, usesReviewedLaborTerms } from './legal/labor-rates';

export type ContractType =
  | 'lease'
  | 'car_sale'
  | 'gift'
  | 'work_contract'
  | 'loan'
  | 'nda'
  | 'general_sale'
  | 'employment'
  | 'dpp'
  | 'service'
  | 'sublease'
  | 'power_of_attorney'
  | 'debt_acknowledgment'
  | 'cooperation';

export type Tier = 'basic' | 'professional' | 'complete';

export type StoredContractData = {
  contractType: ContractType;
  notaryUpsell?: boolean;
  tier?: Tier;
  [key: string]: unknown;
};

import { buildLeaseDepositReceiptTranslations, buildLeaseTranslationsBySection } from './contracts-i18n/lease';
import { buildSubleaseTranslationsBySection } from './contracts-i18n/sublease';
import { buildDppTranslationsBySection } from './contracts-i18n/dpp';
import { buildEmploymentTranslationsBySection } from './contracts-i18n/employment';
import { buildPowerOfAttorneyTranslationsBySection } from './contracts-i18n/power-of-attorney';
import { buildCarTranslationsBySection } from './contracts-i18n/car';
import { formatRemoteWorkForContract } from './i18n/employment-remote-work';

function attachTranslations(sections: ContractSection[], translations: Array<NonNullable<ContractSection['translations']>>): ContractSection[] {
  for (let i = 0; i < sections.length; i++) {
    if (translations[i]) sections[i].translations = translations[i];
  }
  return sections;
}

export type ContractSection = {
  title: string;
  body: string[];
  /**
   * Optional translations for the section.
   *
   * Each locale key holds the foreign-language version of `title` and `body`.
   * When present, the PDF renderer emits a bilingual layout: the Czech text is
   * the legally binding version; the foreign translation is rendered under
   * each Czech paragraph in smaller gray italic for the reader's convenience.
   *
   * Translation lines should align 1:1 with `body` indices. Missing entries
   * fall back to Czech-only rendering for that paragraph.
   *
   * NOTE: All existing builders return Czech only. Translations are intended
   * to be populated later by a translator with Czech legal background.
   */
  translations?: Partial<Record<'en' | 'ua', {
    title?: string;
    body?: string[];
  }>>;
};

// ═══════════════════════════════════════════════════════════════════════
// TIER FEATURE MAP — jediný autoritativní zdroj pro obsah balíčků
// ═══════════════════════════════════════════════════════════════════════
//
//  basic        (99 Kč)   → základní smlouva dle OZ
//  professional (199 Kč)  → + rozšířené klauzule, smluvní pokuty, zajišťovací ujednání
//  complete              → vše výše + instrukce, checklist, 30denní archivace
//
// PRAVIDLO: Obsah smlouvy (premium sekce) se řídí výhradně zaplaceným tierem.
// `notaryUpsell` je pouze UI/stavový údaj a nikdy nesmí sám odemykat placený obsah.
// ═══════════════════════════════════════════════════════════════════════

export type TierFeatures = {
  /** Zákazník zaplatil za Professional nebo Complete → dostane premium sekce */
  hasPremiumClauses: boolean;
  /** Zákazník zaplatil za Complete → dostane instrukce + checklist stránky v PDF */
  hasCompletePages: boolean;
  /** Archivace dokumentu v Redisu: 7 (basic), 14 (professional), 30 (complete), 90 (addon) */
  archiveDays: 7 | 14 | 30 | 90;
};

export function resolveTierFeatures(d: StoredContractData): TierFeatures {
  const tier = String(d.tier ?? 'basic').toLowerCase() as Tier;
  const isThematicPackage = Boolean(d.packageKey);
  const hasPremiumClauses =
    isThematicPackage || tier === 'professional' || tier === 'complete';
  const hasCompletePages =
    isThematicPackage || tier === 'complete' || hasCheckoutAddon(d, 'signing_checklist');
  const archiveDays = hasCheckoutAddon(d, 'extended_archive')
    ? 90
    : isThematicPackage || tier === 'complete'
      ? 30
      : tier === 'professional'
        ? 14
        : 7;
  return { hasPremiumClauses, hasCompletePages, archiveDays };
}

// Univerzální fallback pro nevyplněná pole. Typografická pomlčka „em dash" je
// standardní český zápis pro „údaj neuveden / neaplikováno" v právních a
// administrativních dokumentech — nepůsobí jako nedodělek (na rozdíl od 20
// podtržítek nebo doslovného „(neuvedeno)").
const emptyLine = '—';

const formatAmount = (amount?: unknown) => {
  if (amount === null || amount === undefined || amount === '') return '—';
  const num = Number(amount);
  if (!Number.isFinite(num) || num < 0) return '—';
  return num.toLocaleString('cs-CZ');
};

const asText = (value: unknown, fallback = emptyLine) => {
  if (value === null || value === undefined) return fallback;
  const str = String(value).trim();
  if (str === '') return fallback;
  // Délku hlídá checkout-validation; dokument zákazníkův text nikdy nezkracuje.
  return str;
};

const yesNo = (value: unknown, yes = 'ano', no = 'ne') => (value ? yes : no);

/** Converts ISO date string (YYYY-MM-DD) from HTML date inputs to Czech format (D. M. YYYY). */
const formatDate = (value: unknown, fallback = emptyLine): string => {
  if (value === null || value === undefined) return fallback;
  const str = String(value).trim();
  if (!str) return fallback;
  const isoMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return `${parseInt(day, 10)}. ${parseInt(month, 10)}. ${year}`;
  }
  return str;
};

const today = () => new Date().toLocaleDateString('cs-CZ');

/**
 * Česká pluralizace pro počet měsíců (a obdobné jednotky).
 * 1 → „1 měsíc", 2-4 → „X měsíce", 5+ → „X měsíců".
 */
const pluralMonths = (count: number): string => {
  const n = Math.abs(Math.trunc(count));
  if (n === 1) return `${count} měsíc`;
  if (n >= 2 && n <= 4) return `${count} měsíce`;
  return `${count} měsíců`;
};

/**
 * Formátuje desetinné číslo s českou desetinnou čárkou.
 * Pokud vstup není parsovatelné číslo, vrátí input jako string s nahrazením tečky.
 */
const formatCsNumber = (value: unknown, fractionDigits?: number): string => {
  if (value === null || value === undefined || value === '') return '—';
  const num = Number(String(value).replace(',', '.'));
  if (!Number.isFinite(num)) return String(value).replace('.', ',');
  return num.toLocaleString('cs-CZ', {
    minimumFractionDigits: fractionDigits ?? 0,
    maximumFractionDigits: fractionDigits ?? 6,
  });
};

/**
 * Vrátí klauzuli o řešení sporů dle volby uživatele.
 * isLaborLaw=true → pevná formulace pro ZP spory (soudy, nelze rozhodčí)
 */
function disputeClause(d: StoredContractData, isLaborLaw = false): string {
  if (isLaborLaw) {
    return 'Pracovní spory řeší věcně příslušný soud dle § 9 odst. 1 zákona č. 99/1963 Sb., občanský soudní řád. Strany se pokusí spor nejprve vyřešit dohodou; tím není dotčeno právo kterékoli z nich obrátit se kdykoli na soud ani běh zákonných lhůt, například dvouměsíční lhůty pro uplatnění neplatnosti rozvázání pracovního poměru (§ 72 ZP).';
  }
  switch (d.disputeResolution) {
    case 'mediation':
      return 'Smluvní strany se zavazují řešit případné spory nejprve smírnou cestou. Nedojde-li k dohodě, může kterákoli ze stran využít mediaci dle zákona č. 202/2012 Sb., o mediaci, nebo se obrátit na věcně a místně příslušný soud České republiky.';
    default:
      return 'Případné spory budou řešeny přednostně smírnou cestou. Nedojde-li k dohodě, bude spor řešen věcně a místně příslušným soudem České republiky.';
  }
}

export function getContractMeta(contractType: ContractType) {
  switch (contractType) {
    case 'gift':
      return { title: 'Darovací smlouva', fileName: 'Darovaci_smlouva.pdf' };
    case 'car_sale':
      return { title: 'Kupní smlouva na vozidlo', fileName: 'Kupni_smlouva_auto.pdf' };
    case 'lease':
      return { title: 'Nájemní smlouva', fileName: 'Najemni_smlouva.pdf' };
    case 'work_contract':
      return { title: 'Smlouva o dílo', fileName: 'Smlouva_o_dilo.pdf' };
    case 'loan':
      return { title: 'Smlouva o zápůjčce', fileName: 'Smlouva_o_zapujcce.pdf' };
    case 'nda':
      return { title: 'Smlouva o mlčenlivosti (NDA)', fileName: 'NDA_smlouva.pdf' };
    case 'general_sale':
      return { title: 'Kupní smlouva', fileName: 'Kupni_smlouva.pdf' };
    case 'employment':
      return { title: 'Pracovní smlouva', fileName: 'Pracovni_smlouva.pdf' };
    case 'dpp':
      return { title: 'Dohoda o provedení práce', fileName: 'DPP.pdf' };
    case 'service':
      return { title: 'Smlouva o poskytování služeb', fileName: 'Smlouva_o_sluzbach.pdf' };
    case 'sublease':
      return { title: 'Podnájemní smlouva', fileName: 'Podnajem_smlouva.pdf' };
    case 'power_of_attorney':
      return { title: 'Plná moc', fileName: 'Plna_moc.pdf' };
    case 'debt_acknowledgment':
      return { title: 'Uznání dluhu', fileName: 'Uznani_dluhu.pdf' };
    case 'cooperation':
      return { title: 'Smlouva o spolupráci', fileName: 'Smlouva_o_spolupraci.pdf' };
  }
}

// ─────────────────────────────────────────────
//  DAROVACÍ SMLOUVA
// ─────────────────────────────────────────────
function buildGiftContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const giftSubject = () => {
    switch (d.giftType) {
      case 'money':
        return `peněžní částku ve výši ${formatAmount(d.amount)} ${asText(d.currency, 'Kč')}${d.amountWords ? ` (slovy: ${d.amountWords})` : ''}`;
      case 'car': {
        const parts = [
          `motorové vozidlo tovární značky ${asText(d.carMake, '')} ${asText(d.carModel, '')}`.trim(),
          d.carVIN ? `VIN: ${asText(d.carVIN)}` : '',
          d.carPlate ? `SPZ: ${asText(d.carPlate)}` : '',
          d.carYear ? `rok výroby ${asText(d.carYear)}` : '',
          d.carMileage ? `stav tachometru ke dni podpisu smlouvy: ${asText(d.carMileage)} km` : '',
        ].filter(Boolean);
        return parts.join(', ');
      }
      case 'property': {
        const parts = [
          `nemovitou věc — byt/pozemek na adrese ${asText(d.propertyAddress)}`,
          d.propertyLV ? `zapsanou na listu vlastnictví č. ${asText(d.propertyLV)}` : '',
          d.propertyCadastre ? `katastrální území ${asText(d.propertyCadastre)}` : '',
          d.cadastralOffice ? `u Katastrálního úřadu pro ${asText(d.cadastralOffice)}` : '',
        ].filter(Boolean);
        return parts.join(', ');
      }
      default:
        return `movitou věc: ${asText(d.thingDescription, 'specifikována níže')}`;
    }
  };

  const hasGiftCondition = Boolean(d.withReservation) && asText(d.reservationDescription, '') !== '';
  const giftCondition = d.conditionDeadline
    ? `Podmínka vázající dar: ${asText(d.reservationDescription)}. Nebude-li splněna do ${formatDate(d.conditionDeadline)}, účinky darování pominou a obdarovaný je povinen dar bez zbytečného odkladu vrátit (§ 548 odst. 2 OZ).`
    : `Podmínka vázající dar: ${asText(d.reservationDescription)}. Poruší-li ji obdarovaný, účinky darování pominou a obdarovaný je povinen dar bez zbytečného odkladu vrátit (§ 548 odst. 2 OZ).`;

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    {
      title: 'IV. PROHLÁŠENÍ O BEZDLUHOVOSTI A PRÁVNÍM STAVU',
      body: [
        'Dárce prohlašuje, že předmět daru:',
        'a) není zatížen zástavním právem, věcným břemenem ani jiným omezením, pokud není výslovně uvedeno jinak,',
        'b) na předmět daru neváže žádné rozhodnutí soudu, exekuce ani jiné omezení dispozičních práv,',
        'c) darovaná věc/prostředky jsou ve výlučném vlastnictví dárce, případně byl udělen souhlas druhého manžela/ky v souladu s § 714 OZ,',
        d.giftType === 'car'
          ? 'd) vozidlo není předmětem leasingu, financování ani jiného závazkového vztahu omezujícího převod vlastnictví.'
          : 'd) darovaná věc nepochází z trestné činnosti.',
      ],
    },
    {
      title: 'V. PODMÍNKY VRÁCENÍ DARU',
      body: [
        'Dárce má právo požadovat vrácení daru pro nevděk (§ 2072 a násl. OZ), ublížil-li obdarovaný dárci úmyslně nebo z hrubé nedbalosti tak, že tím zjevně porušil dobré mravy, a dárce mu takové jednání neprominul.',
        'Za zjevné porušení dobrých mravů se zpravidla považuje zejména: úmyslné fyzické napadení dárce, hrubé verbální či veřejné urážky, úmyslné poškozování majetku dárce, zanedbání pomoci v tíživé situaci, jíž je obdarovaný schopen poskytnout, nebo spáchání úmyslného trestného činu vůči dárci.',
        'Dárce uplatní právo na vrácení daru písemnou výzvou doručenou obdarovanému, s uvedením konkrétního důvodu. Nevyhoví-li obdarovaný výzvě dobrovolně ve lhůtě 30 dnů od doručení, je dárce oprávněn domáhat se vrácení daru soudní cestou.',
        hasGiftCondition
          ? giftCondition
          : 'Dar je poskytován bez dalších podmínek a výminek; tím není dotčeno právo dárce odvolat dar pro nouzi nebo pro nevděk (§ 2068 a § 2072 OZ).',
        'Dárce může od darovací smlouvy pro nevděk odstoupit do jednoho roku ode dne, kdy mu obdarovaný ublížil; dozví-li se o důvodu později, běží roční lhůta ode dne, kdy o něm získal vědomost (§ 2075 OZ).',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato darovací smlouva (dále jen „smlouva") je uzavírána podle § 2055 a násl. zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů (dále jen „OZ").',
        `Datum uzavření smlouvy: ${d.giftDate ? formatDate(d.giftDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Dárce: ${asText(d.donorName)}, nar./IČO: ${asText(d.donorId, '—')}, bytem/sídlo: ${asText(d.donorAddress)}`,
        d.donorEmail ? `E-mail dárce: ${asText(d.donorEmail)}` : '',
        `Obdarovaný: ${asText(d.doneeName)}, nar./IČO: ${asText(d.doneeId, '—')}, bytem/sídlo: ${asText(d.doneeAddress)}`,
        d.doneeEmail ? `E-mail obdarovaného: ${asText(d.doneeEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. PŘEDMĚT A ROZSAH DAROVÁNÍ',
      body: [
        'Dárce tímto bezplatně a dobrovolně daruje obdarovanému:',
        giftSubject(),
        'Obdarovaný dar přijímá.',
        d.giftType === 'money'
          ? (() => {
              if (d.transferMethod === 'transfer') {
                return d.bankAccount
                  ? `Peněžní prostředky budou převedeny bankovním převodem na účet obdarovaného č. ${asText(d.bankAccount)}.`
                  : 'Peněžní prostředky budou převedeny bankovním převodem na účet obdarovaného sdělený při podpisu smlouvy.';
              }
              if (isCashOverLimit(d.amount, d.currency)) {
                return 'Peněžní prostředky budou převedeny bankovním převodem na účet obdarovaného sdělený při podpisu smlouvy; dar přesahuje 270 000 Kč, a nelze jej proto předat v hotovosti (§ 4 zákona č. 254/2004 Sb., o omezení plateb v hotovosti).';
              }
              if (d.legalTemplateVersion !== 1) {
                return 'Peněžní prostředky budou předány v hotovosti při podpisu smlouvy. Přesáhne-li součet plateb dárce obdarovanému v jednom kalendářním dni 270 000 Kč, bude dar poukázán na účet obdarovaného. Platby v cizí měně se přepočtou kurzem ČNB platným v den platby (§ 4 zákona č. 254/2004 Sb.).';
              }
              return isCzk(d.currency)
                ? 'Peněžní prostředky budou předány v hotovosti při podpisu smlouvy.'
                : 'Peněžní prostředky budou předány v hotovosti při podpisu smlouvy. Přesahuje-li dar po přepočtu kurzem České národní banky 270 000 Kč, bude převeden bankovním převodem na účet obdarovaného (§ 4 zákona č. 254/2004 Sb., o omezení plateb v hotovosti).';
            })()
          : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. PROHLÁŠENÍ SMLUVNÍCH STRAN',
      body: [
        'Smluvní strany prohlašují, že:',
        'a) smlouvu uzavírají svobodně, vážně, určitě a srozumitelně, nikoli v tísni ani za nápadně nevýhodných podmínek,',
        'b) jsou plně způsobilé k právnímu jednání a nejsou jim známy žádné skutečnosti, které by uzavření smlouvy bránily,',
        'c) jsou jim srozumitelné veškeré podmínky a důsledky této smlouvy,',
        `d) dar je poskytován a přijímán dobrovolně, bez nátlaku a bez skrytého závazku${hasGiftCondition ? ` — s výjimkou podmínky sjednané v ${hasPremiumClauses ? 'čl. V této smlouvy' : 'tomto článku'}` : ''}.`,
        hasGiftCondition && !hasPremiumClauses ? giftCondition : '',
        d.legalTemplateVersion === 1
          ? 'Upozornění k dani z příjmů: Od daně je osvobozen dar od příbuzného v linii přímé, od sourozence, strýce, tety, synovce nebo neteře, od manžela, manžela dítěte, dítěte manžela, rodiče manžela nebo manžela rodičů a od osoby, se kterou obdarovaný žil nejméně rok před darováním ve společně hospodařící domácnosti, za podmínek zákona. Osvobozen je též příležitostný dar, nepřevýší-li úhrn darů od téhož dárce 50 000 Kč za rok (§ 10 odst. 3 písm. c) zákona č. 586/1992 Sb.). Osvobozený příjem vyšší než 5 000 000 Kč musí obdarovaný oznámit správci daně ve lhůtě pro podání daňového přiznání (§ 38v téhož zákona).'
          : 'Upozornění pro fyzické osoby u darů podle § 10 zákona č. 586/1992 Sb. Od daně jsou osvobozeny zejména dary od příbuzných v přímé linii, sourozence, strýce, tety, synovce, neteře, manžela, manžela dítěte, dítěte manžela, rodiče manžela nebo manžela rodičů. U společně hospodařící domácnosti je třeba, aby obdarovaný žil s dárcem v takové domácnosti nejméně rok bezprostředně před získáním daru a z tohoto důvodu pečoval o domácnost nebo byl na dárce odkázán výživou. Příležitostné dary jsou osvobozeny při úhrnu nejvýše 50 000 Kč od stejného dárce za zdaňovací období podle § 10 odst. 3 písm. c). Jednotlivý osvobozený příjem nad 5 000 000 Kč oznámí obdarovaný správci daně do konce lhůty pro podání přiznání za rok přijetí, pokud neplatí výjimka podle § 38v odst. 3.',
      ].filter(Boolean) as string[],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? 'VI' : 'IV'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Tato smlouva se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        disputeClause(d),
        'Smlouva je vyhotovena ve dvou stejnopisech; dárce a obdarovaný obdrží po jednom stejnopisu.',
        'Jakékoli změny nebo doplnění smlouvy jsou platné pouze ve formě písemného, číslovaného a podepsaného dodatku.',
        'Neplatnost jednotlivého ustanovení smlouvy nemá vliv na platnost ostatních ustanovení.',
        d.giftType === 'property'
          ? 'Vlastnické právo k nemovité věci přechází na obdarovaného vkladem do katastru nemovitostí na základě pravomocného rozhodnutí katastrálního úřadu. Podpisy na vkladové listině mají být úředně ověřeny; nejsou-li, musí navrhovatelé do 30 dnů od podání návrhu prokázat jejich pravost (§ 7 zákona č. 256/2013 Sb.).'
          : d.giftType === 'car'
          ? 'Vlastnické právo k vozidlu přechází na obdarovaného okamžikem podpisu této smlouvy. Smluvní strany jsou povinny do 10 pracovních dnů od přechodu vlastnického práva podat žádost o zápis změny vlastníka příslušnému obecnímu úřadu obce s rozšířenou působností (§ 8 odst. 2 zákona č. 56/2001 Sb.).'
          : d.giftType === 'money' && d.legalTemplateVersion !== 1
          ? 'Peněžitý dar je poskytnut předáním hotovosti nebo připsáním peněz na účet obdarovaného.'
          : 'Vlastnické právo k předmětu daru přechází na obdarovaného okamžikem předání.',
        forceMajeureClause(d.legalTemplateVersion),
      ],
    },
  ];

  sections.push({
    title: `${hasPremiumClauses ? 'VII' : 'V'}. PODPISY`,
    body: [],
  });

  return sections;
}

// Při sjednání se nemusí znát kurz ani úhrn dalších plateb v den skutečné úhrady.
const cashPaymentLimits = 'Pro limit 270 000 Kč se sčítají platby téhož plátce stejnému příjemci za kalendářní den. Cizí měna se přepočte kurzem ČNB platným v den platby (§ 4 zákona č. 254/2004 Sb.). Od 10. 7. 2027 platí pro obchodníky se zbožím a poskytovatele služeb i limit 10 000 EUR nebo jeho ekvivalent za jednu či více zjevně souvisejících operací. Tento unijní limit neplatí mezi fyzickými osobami jednajícími mimo svou profesní činnost (čl. 80 nařízení EU 2024/1624). Při překročení kteréhokoli použitelného limitu se platí převodem na účet příjemce.';
const cashPaymentNotice = `Při úhradě v hotovosti platí tato pravidla. ${cashPaymentLimits}`;

// ─────────────────────────────────────────────
//  SMLOUVA O DÍLO
// ─────────────────────────────────────────────
function buildWorkContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const revised = d.legalTemplateVersion !== 1;
  const noWarranty = revised && asText(d.warrantyMonths, '') !== '' && Number(d.warrantyMonths) === 0;
  const handoverClause = revised
    ? 'Zhotovitel předvede, že dokončené dílo slouží sjednanému účelu. Objednatel je převezme s výhradami, nebo bez výhrad (§ 2605 OZ). U stavby nelze převzetí odmítnout pro ojedinělé drobné vady, které ani společně nebrání funkčnímu nebo estetickému užívání stavby ani její užívání podstatně neomezují (§ 2628 OZ). Vady se zapíší s lhůtou odstranění.'
    : 'Objednatel je povinen převzít dokončené dílo, u něhož byla předvedena způsobilost sloužit svému účelu. Převzetí nelze odmítnout pro ojedinělé drobné vady, které samy o sobě ani ve spojení s jinými nebrání užívání díla funkčně nebo esteticky ani jeho užívání podstatně neomezují; tyto vady se zapíší s lhůtou odstranění.';
  const materialProvider =
    d.materialBy === 'contractor'
      ? 'Zhotovitel'
      : d.materialBy === 'client'
        ? 'Objednatel'
        : 'Obě strany dle dohody';

  const defectRetention = 'Má-li dílo vady, nemusí objednatel do jejich odstranění platit část ceny odhadem přiměřeně odpovídající jeho právu na slevu (§ 2108 ve spojení s § 2615 odst. 2 OZ).';
  const paymentDesc =
    d.paymentType === 'with_deposit'
      ? `Záloha ve výši ${formatAmount(d.depositAmount)} ${asText(d.currency, 'Kč')} je splatná do ${asText(d.depositDueDays, '5')} pracovních dnů od podpisu smlouvy, nejpozději však před zahájením prací. Doplatek ve výši rozdílu je splatný do ${asText(d.finalPaymentDays, '14')} dnů od převzetí díla. ${defectRetention}`
      : d.paymentType === 'milestones'
        ? `Cena bude hrazena průběžně na základě odsouhlasených dílčích faktur ke každé etapě díla (splatnost faktury ${asText(d.invoiceDueDays, '14')} dnů od doručení). Poslední splátka je splatná po převzetí celého díla. ${defectRetention}`
        : `Celková cena je splatná jednorázově do ${asText(d.finalPaymentDays, '14')} dnů ode dne, kdy objednatel dílo převzal a obdržel fakturu zhotovitele. ${defectRetention}`;

  // Starší data volbu vatNonPayer nemají a tisknou se podle vatIncluded.
  const vatText = d.vatNonPayer
    ? '(zhotovitel není plátcem DPH, cena je konečná)'
    : d.vatIncluded
      ? '(cena včetně DPH)'
      : '(cena bez DPH; DPH bude účtováno dle platných předpisů)';

  // Formulář ukládá 'client' | 'contractor'; 'full' je starší označení téhož.
  const ipClause = d.ipAssignment === 'client' || d.ipAssignment === 'full'
    ? `Je-li výsledek díla chráněn právem duševního vlastnictví, poskytuje zhotovitel objednateli výhradní, časově, územně a množstevně neomezenou licenci ke všem způsobům jeho užití${revised ? ' známým v době uzavření smlouvy' : ''}, a to okamžikem úplného zaplacení ceny (${revised ? '§ 2358 a § 2372' : '§ 2358 a násl.'} OZ). Objednatel je oprávněn výsledek upravovat, dokončit, spojit s jiným dílem a poskytnout podlicenci nebo licenci postoupit třetí osobě. Odměna za licenci je zahrnuta v ceně díla.`
    : 'Zhotovitel si zachovává práva duševního vlastnictví k vytvořenému dílu a uděluje objednateli nevýhradní, časově neomezenou a teritoriálně neomezenou licenci k jeho užívání pro vlastní potřebu (§ 2358 OZ).';

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    {
      title: 'VIII. PRÁVA DUŠEVNÍHO VLASTNICTVÍ',
      body: [ipClause],
    },
    {
      title: 'IX. VÍCEPRÁCE A ZMĚNY ROZSAHU',
      body: [
        `Vícepráce (tj. práce nad rámec sjednaného rozsahu díla) může zhotovitel provést pouze na základě písemného odsouhlasení objednatelem, a to formou číslovaného Změnového listu podepsaného oběma stranami.`,
        'Rozsah díla lze rozšířit jen písemně.',
        'Každý Změnový list musí obsahovat: popis víceprací, jejich cenu a dopad na harmonogram.',
        'Zhotovitel nemá nárok na zvýšení ceny za neodsouhlasené vícepráce; § 2620 odst. 2 OZ tím není dotčen.',
      ],
    },
    {
      title: 'X. POJIŠTĚNÍ A ODPOVĚDNOST ZA ŠKODU',
      body: [
        d.insuranceRequired
          ? `Zhotovitel je povinen po celou dobu provádění díla udržovat pojištění odpovědnosti za škodu způsobenou třetím osobám při výkonu podnikatelské činnosti, a to s pojistným limitem minimálně ${asText(d.insuranceLimit, '1 000 000')} Kč. Na výzvu objednatele předloží platné pojistné osvědčení.`
          : 'Zhotovitel odpovídá za škody způsobené při provádění díla v rozsahu stanoveném obecně závaznými právními předpisy.',
        'Zhotovitel odpovídá objednateli za škody způsobené svými zaměstnanci, subdodavateli i třetími osobami, jichž k provádění díla využil.',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato smlouva o dílo (dále jen „smlouva") je uzavírána podle § 2586 a násl. zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů (dále jen „OZ").',
        `Datum uzavření smlouvy: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Objednatel: ${asText(d.clientName)}, IČO: ${asText(d.clientRegNo, '—')}, adresa: ${asText(d.clientAddress)}`,
        d.clientEmail ? `E-mail objednatele: ${asText(d.clientEmail)}` : '',
        `Zhotovitel: ${asText(d.contractorName)}, IČO: ${asText(d.contractorRegNo, '—')}, adresa: ${asText(d.contractorAddress)}`,
        d.contractorEmail ? `E-mail zhotovitele: ${asText(d.contractorEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. PŘEDMĚT DÍLA A ROZSAH PLNĚNÍ',
      body: [
        `Zhotovitel se zavazuje provést pro objednatele dílo: „${asText(d.workTitle)}"`,
        `Podrobný popis díla: ${asText(d.workDescription)}`,
        `Místo provádění díla: ${asText(d.workLocation)}`,
        `Materiál a pracovní pomůcky zajišťuje: ${materialProvider}.`,
        d.technicalSpecs ? `Technická specifikace / projektová dokumentace: ${asText(d.technicalSpecs)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. CENA DÍLA A PLATEBNÍ PODMÍNKY',
      body: [
        `Celková cena díla (vč. materiálu, pokud zajišťuje zhotovitel) je sjednána dohodou na ${formatAmount(d.priceAmount)} ${asText(d.currency, 'Kč')} ${vatText}.`,
        paymentDesc,
        ...(revised ? [cashPaymentNotice] : []),
        d.bankAccount ? `Bankovní spojení zhotovitele: ${asText(d.bankAccount)}, VS: ${asText(d.variableSymbol, '—')}.` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'IV. HARMONOGRAM A TERMÍNY PLNĚNÍ',
      body: [
        `Zahájení prací: ${formatDate(d.startDate, 'neuvedeno')}`,
        `Dokončení a předání díla nejpozději dne: ${formatDate(d.endDate, 'neuvedeno')}`,
        d.milestones ? `Průběžné milníky: ${asText(d.milestones)}` : '',
        'Termíny jsou závazné. Zhotovitel je povinen neprodleně informovat objednatele o okolnostech, které by mohly ohrozit jejich splnění.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'V. ODPOVĚDNOST ZA VADY, ZÁRUKA A SMLUVNÍ SANKCE',
      body: [
        ...(!revised ? [
          `Smluvní záruka za jakost díla: ${Number(d.warrantyMonths) >= 0 ? asText(d.warrantyMonths, '24') : '24'} měsíců. Záruční doba počíná běžet předáním díla (§ 2619 OZ). U stavebního díla je třeba rozlišovat smluvní záruku od zákonné lhůty k oznámení skryté vady: skrytou vadu stavby je nutné vytknout bez zbytečného odkladu poté, co ji objednatel mohl při dostatečné péči zjistit, nejpozději do pěti let od převzetí stavby (§ 2629 OZ); jde-li o spotřebitele, vada projevená do dvou let se považuje za existující již při převzetí, neprokáže-li se opak.`,
        ] : [
          noWarranty
            ? 'Smluvní záruka za jakost se nesjednává. Zákonná práva objednatele z vadného plnění zůstávají zachována.'
            : `Smluvní záruka za jakost díla: ${Number(d.warrantyMonths) >= 0 ? asText(d.warrantyMonths, '24') : '24'} měsíců. Záruční doba počíná běžet předáním díla (§ 2619 OZ).`,
          'Skrytou vadu stavby je třeba vytknout bez zbytečného odkladu poté, co ji objednatel mohl při dostatečné péči zjistit, nejpozději do pěti let od převzetí stavby (§ 2629 OZ). U spotřebitele se při projevu vady do dvou let od převzetí předpokládá, že stavba byla vadná už při převzetí, ledaže to povaha vady vylučuje. Při oprávněném vytknutí vady tato dvouletá doba neběží po dobu, kdy objednatel nemůže stavbu užívat.',
        ]),
        `Smluvní pokuta za prodlení zhotovitele s předáním díla: ${asText(d.delayPenaltyPerDay, '0,05')} % z celkové ceny díla za každý den prodlení, max. ${asText(d.maxPenaltyPercent, '15')} % z ceny díla. Smluvní pokuta se neuplatní, bylo-li prodlení způsobeno výlučně okolností vyšší moci nebo prodlením objednatele s poskytnutím součinnosti.`,
        `Smluvní pokuta za prodlení objednatele s úhradou: ${asText(d.clientPenaltyPerDay, '0,05')} % z dlužné částky za každý den prodlení.`,
        `Smluvní pokuta za neodstranění vad v přiměřené lhůtě: ${asText(d.defectPenaltyPercent, '10')} % z ceny díla.`,
        'Zaplacením smluvní pokuty není dotčen nárok na náhradu škody.',
      ],
    },
    {
      title: 'VI. PŘEDÁNÍ DÍLA A PROTOKOL O PŘEJÍMCE',
      body: [
        d.handoverProtocol
          ? 'Dílo bude předáno objednateli na základě písemného předávacího a přejímacího protokolu podepsaného oběma smluvními stranami. Protokol musí obsahovat soupis případných vad a nedodělků a lhůtu pro jejich odstranění.'
          : 'Dílo bude předáno objednateli faktickým předáním na místě plnění. O předání bude proveden záznam.',
        handoverClause,
        'Odmítne-li objednatel bezdůvodně dílo převzít, nastávají účinky předání dnem bezdůvodného odepření převzetí.',
      ],
    },
    {
      title: 'VII. ODSTOUPENÍ OD SMLOUVY',
      body: [
        d.withdrawalRight
          ? 'Každá ze smluvních stran je oprávněna od smlouvy odstoupit v případě podstatného porušení smluvních povinností druhou stranou (§ 2002 OZ). Za podstatné porušení se považuje zejména: prodlení zhotovitele s předáním díla o více než 30 dnů, prodlení objednatele s úhradou ceny o více než 14 dnů, nebo existence vad bránících řádnému užívání díla.'
          : 'Odstoupení od smlouvy se řídí ustanoveními § 2001 a násl. OZ.',
        revised
          ? 'Odstoupení musí být písemné a účinkuje doručením druhé straně. Při výkonu zákonného práva spotřebitele odstoupit podle § 1829 a násl. OZ postačí jakékoli jednoznačné prohlášení vůči podnikateli. Pro zachování lhůty je stačí včas odeslat. Ostatní zákonná práva spotřebitele tím nejsou dotčena.'
          : 'Odstoupení od smlouvy musí být provedeno písemnou formou a doručeno druhé straně. Účinky odstoupení nastávají dnem doručení písemného projevu vůle.',
        'Bylo-li dílo zčásti provedeno, lze od smlouvy odstoupit jen ohledně nesplněného zbytku; nemá-li částečné plnění pro objednatele význam, může odstoupit od smlouvy v celém rozsahu (§ 2004 odst. 2 OZ). Za řádně provedenou část díla, kterou si objednatel ponechá, náleží zhotoviteli poměrná část ceny.',
        // BUG FIX: premiumContent jsou ContractSection objekty, nikoli stringy —
        // nesmí být uvnitř body[]. Patří pouze jako ...premiumContent níže.
      ].filter(Boolean) as string[],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? 'XI' : 'VIII'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Tato smlouva se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        disputeClause(d),
        'Tato smlouva představuje úplné ujednání o provedení díla a nahrazuje veškerá předchozí ujednání a přísliby týkající se rozsahu díla, ceny a harmonogramu.',
        'Smlouva je vyhotovena ve dvou stejnopisech; objednatel a zhotovitel obdrží po jednom stejnopisu.',
        'Změny smlouvy jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků.',
        'Neplatnost jednotlivého ustanovení smlouvy nemá vliv na platnost ostatních ustanovení.',
        infrastructureClause(d.legalTemplateVersion),
      ],
    },
  ];

  sections.push({
    title: `${hasPremiumClauses ? 'XII' : 'IX'}. PODPISY`,
    body: [],
  });

  // Balíček Zakázka Plus — podklady, které se u běžné zakázky používají mezi
  // podpisem smlouvy a předáním díla. Přílohy nezakládají nová práva nad rámec
  // smlouvy; pouze dávají písemnou formu tomu, co si strany sjednaly v čl. III
  // (platby), IX (vícepráce) a VI (předání díla).
  if (d.packageKey === 'work_order') {
    const currency = asText(d.currency, 'Kč');

    sections.push({
      title: 'PŘÍLOHA Č. 1 – PŘEDÁVACÍ A AKCEPTAČNÍ PROTOKOL K DÍLU',
      body: [
        `Objednatel: ${asText(d.clientName)}, adresa: ${asText(d.clientAddress)}`,
        `Zhotovitel: ${asText(d.contractorName)}, adresa: ${asText(d.contractorAddress)}`,
        `Dílo: „${asText(d.workTitle)}", místo plnění: ${asText(d.workLocation)}.`,
        'Datum předání a převzetí: ................................  Místo: ................................',
        'Předmět předání (rozsah skutečně provedených prací): ................................................',
        'Zjištěné vady a nedodělky: [ ] žádné  [ ] uvedené níže, s dohodnutou lhůtou odstranění',
        'Soupis vad a nedodělků včetně lhůty k odstranění: ................................................',
        'Výsledek přejímky: [ ] dílo se přejímá bez výhrad  [ ] dílo se přejímá s výhradami uvedenými výše  [ ] dílo se nepřejímá pro vady uvedené výše',
        noWarranty
          ? 'Podle čl. V se smluvní záruka za jakost nesjednává. Zákonná práva z vadného plnění zůstávají zachována.'
          : `Záruční doba podle čl. V smlouvy činí ${asText(d.warrantyMonths, '24')} měsíců a počíná běžet předáním díla; nebylo-li dílo převzato, tímto protokolem běžet nezačíná.`,
        `${handoverClause} Odmítne-li objednatel dílo převzít bezdůvodně, nastávají účinky předání dnem bezdůvodného odepření převzetí.`,
        'Za zhotovitele: ................................  Za objednatele: ................................',
      ],
    });

    sections.push({
      title: 'PŘÍLOHA Č. 2 – FORMULÁŘ VÍCEPRACÍ',
      body: [
        `Dílo: „${asText(d.workTitle)}". Objednatel: ${asText(d.clientName)}. Zhotovitel: ${asText(d.contractorName)}.`,
        'Vícepráce č.: ................  Datum vyhotovení: ................................',
        'Popis požadovaných prací nad rámec sjednaného rozsahu díla: ................................................',
        'Důvod víceprací: [ ] požadavek objednatele  [ ] skutečnost zjištěná při provádění díla  [ ] jiný důvod: ................',
        `Cena víceprací: ................ ${currency} ${vatText}`,
        'Dopad na termín dokončení díla: [ ] bez vlivu  [ ] posun o ............ dnů, nový termín: ................................',
        'Vícepráce lze podle čl. IX smlouvy provést pouze na základě předchozího písemného odsouhlasení objednatelem. Zhotovitel nemá nárok na zvýšení ceny za neodsouhlasené vícepráce; § 2620 odst. 2 OZ tím není dotčen.',
        'Odsouhlasením tohoto formuláře oběma stranami se sjednaný rozsah díla a cena mění pouze v rozsahu zde uvedeném; ostatní ujednání smlouvy zůstávají nedotčena.',
        'Za zhotovitele (navrhl): ................................  Za objednatele (odsouhlasil): ................................',
      ],
    });

    sections.push({
      title: 'PŘÍLOHA Č. 3 – ZMĚNOVÝ LIST',
      body: [
        `Dílo: „${asText(d.workTitle)}". Objednatel: ${asText(d.clientName)}. Zhotovitel: ${asText(d.contractorName)}.`,
        'Změnový list č.: ................  Datum: ................................',
        'Předmět změny: [ ] rozsah díla  [ ] technické řešení  [ ] harmonogram  [ ] cena  [ ] jiné: ................',
        'Původní stav podle smlouvy: ................................................',
        'Nový sjednaný stav: ................................................',
        `Dopad na celkovou cenu díla: ................ ${currency}. Dopad na termín dokončení: ................`,
        'Změny smlouvy jsou podle závěrečných ustanovení smlouvy platné pouze ve formě písemných, číslovaných a podepsaných dodatků (§ 564 OZ). Tento změnový list se po podpisu oběma stranami stává číslovaným dodatkem smlouvy.',
        'Za objednatele: ................................  Za zhotovitele: ................................',
      ],
    });

    sections.push({
      title: 'PŘÍLOHA Č. 4 – PLATEBNÍ HARMONOGRAM',
      body: [
        `Celková cena díla podle čl. III smlouvy: ${formatAmount(d.priceAmount)} ${currency} ${vatText}.`,
        paymentDesc,
        d.bankAccount
          ? `Platby se hradí na účet zhotovitele ${asText(d.bankAccount)}, variabilní symbol ${asText(d.variableSymbol, 'uvedený na faktuře')}.`
          : 'Platby se hradí na bankovní účet zhotovitele uvedený na faktuře.',
        'Přehled plateb — doplňte podle skutečného průběhu zakázky:',
        'Splátka / etapa | Podmínka vzniku nároku | Částka | Datum splatnosti | Uhrazeno dne',
        '1. ................ | ................ | ................ | ................ | ................',
        '2. ................ | ................ | ................ | ................ | ................',
        '3. ................ | ................ | ................ | ................ | ................',
        `Při prodlení objednatele s úhradou se uplatní smluvní pokuta podle čl. V smlouvy ve výši ${asText(d.clientPenaltyPerDay, '0,05')} % z dlužné částky za každý den prodlení.`,
        'Odsouhlasené vícepráce se fakturují samostatně podle přílohy č. 2 a do tohoto harmonogramu se doplňují jako další řádek.',
      ],
    });
  }

  return sections;
}

// ─────────────────────────────────────────────
//  KUPNÍ SMLOUVA NA VOZIDLO
// ─────────────────────────────────────────────
const consumerSaleDefects = 'Prodává-li podnikatel spotřebiteli, může kupující vytknout vadu, která se projeví do dvou let od převzetí. U použité věci lze dobu dohodou zkrátit až na jeden rok. U smluv uzavřených od 1. 1. 2027 činí po odstranění vady opravou tato doba tři roky od převzetí. U použité věci se sjednanou kratší dobou se tato doba při první opravě prodlužuje o jeden rok (§ 2165 a § 2168 OZ). Při uplatnění reklamace prodávající spotřebitele upozorní na prodloužení při opravě (§ 19 zákona č. 634/1992 Sb.).';
const consumerWarrantyCertificate = 'Poskytuje-li prodávající jako podnikatel spotřebiteli záruku za jakost, vydá mu nejpozději při převzetí věci záruční list v textové podobě (§ 2174a OZ). Zákonné právo kupujícího na bezplatnou nápravu vůči prodávajícímu není zárukou dotčeno.';

function buildCarContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const includeVehicleHandoverProtocol = Boolean(d.packageKey) || hasCheckoutAddon(d, 'handover_protocol');
  // Limit hotovosti dle zák. č. 254/2004 Sb. — formulář i server vyšší částku
  // v hotovosti odmítnou; u starších dat smlouva sjedná bankovní převod.
  const cashOverLimit = d.paymentMethod === 'cash' && isCashOverLimit(d.priceAmount ?? d.purchasePrice);
  const hasEncumbrance = Boolean(d.isPledged || d.isInLeasing || d.hasThirdPartyRights);
  const paymentText =
    d.paymentMethod === 'cash'
      ? cashOverLimit
        ? 'Bezhotovostním převodem na účet prodávajícího sdělený při podpisu smlouvy; kupní cena přesahuje 270 000 Kč, a nelze ji proto uhradit v hotovosti (§ 4 zákona č. 254/2004 Sb., o omezení plateb v hotovosti).'
        : 'V hotovosti při podpisu smlouvy, nejpozději však při fyzickém předání vozidla. Strany berou na vědomí, že platba v hotovosti nad 270 000 Kč je dle zák. č. 254/2004 Sb. vyloučena.'
      : d.bankAccount
        ? `Bankovním převodem na účet prodávajícího č. ${asText(d.bankAccount)}${d.variableSymbol ? `, VS: ${asText(d.variableSymbol)}` : ''}, do ${asText(d.paymentDueDays, '3')} pracovních dnů od podpisu smlouvy.`
        : `Bankovním převodem na účet prodávajícího, jehož údaje budou kupujícímu sděleny při podpisu smlouvy, do ${asText(d.paymentDueDays, '3')} pracovních dnů od podpisu.`;

  const ownershipTransfer =
    d.ownershipTransferMoment === 'payment'
      ? 'Vlastnické právo přechází na kupujícího okamžikem úplné úhrady kupní ceny.'
      : 'Vlastnické právo přechází na kupujícího okamžikem fyzického předání vozidla.';

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    {
      title: 'VI. PODROBNÝ STAV VOZIDLA A PŘEDÁVANÉ DOKLADY',
      body: ([
        // Technické údaje — každý parametr volitelný; spojené do jedné věty pouze pokud vyplněno.
        (() => {
          const parts = [
            d.carColor ? `barva ${asText(d.carColor)}` : '',
            d.fuelType ? `palivo ${asText(d.fuelType)}` : '',
            d.engineCapacity ? `objem motoru ${asText(d.engineCapacity)} ccm` : '',
            d.powerKW ? `výkon ${asText(d.powerKW)} kW` : '',
            d.techCardNumber ? `číslo technického průkazu ${asText(d.techCardNumber)}` : '',
          ].filter(Boolean);
          return parts.length ? `Technické údaje vozidla: ${parts.join(', ')}.` : '';
        })(),
        (() => {
          const parts = [
            d.stkValidUntil ? `STK platná do ${formatDate(d.stkValidUntil)}` : '',
            d.emissionsValidUntil ? `emise platné do ${formatDate(d.emissionsValidUntil)}` : '',
          ].filter(Boolean);
          return parts.length ? `Platnost technické a emisní kontroly: ${parts.join(', ')}.` : '';
        })(),
        (() => {
          const parts = [
            d.previousOwnersCount ? `počet předchozích vlastníků: ${asText(d.previousOwnersCount)}` : '',
            d.vehicleOrigin ? `původ vozidla: ${asText(d.vehicleOrigin)}` : '',
          ].filter(Boolean);
          return parts.length ? `Historie vozidla — ${parts.join(', ')}.` : '';
        })(),
        `Servisní kniha / historie: ${d.serviceHistory ? 'ano, předávána spolu s vozidlem' : 'není k dispozici'}.`,
        `Historie havárie: ${d.accidentHistory ? 'vozidlo bylo havarované, opravy dle servisní dokumentace' : 'prodávajícímu nejsou známy žádné havárie ani závažné opravy karoserie'}.`,
        d.equipmentIncluded ? `Předávaná výbava a příslušenství: ${asText(d.equipmentIncluded)}.` : 'Předávaná výbava a příslušenství: dle fyzického stavu při předání.',
        d.tiresInfo ? `Pneumatiky: ${asText(d.tiresInfo)}.` : '',
        d.documentsIncluded ? `Předávané doklady: ${asText(d.documentsIncluded)}.` : 'Předávané doklady: osvědčení o registraci vozidla a technický průkaz, byl-li vydán.',
        d.keysCount ? `Počet předaných klíčů: ${asText(d.keysCount)}.` : '',
      ] as string[]).filter(Boolean),
    },
    {
      title: 'VII. SMLUVNÍ POKUTY A ODPOVĚDNOST ZA ZATAJENÉ VADY',
      body: [
        d.legalTemplateVersion === 1
          ? 'Prodávající odpovídá kupujícímu za vady, které měla věc při přechodu nebezpečí škody na kupujícího, i když se projeví až později. Je-li prodávající podnikatelem a kupující spotřebitelem, lze vytknout vadu projevenou do dvou let od převzetí; u použité věci mohou strany tuto dobu zkrátit až na jeden rok. U smluv uzavřených od 1. 1. 2027 činí tato doba po odstranění vady opravou tři roky; byla-li u použité věci zkrácena, prodlužuje se při první opravě o jeden rok (§ 2165 odst. 4 a § 2168 odst. 2 OZ). Touto smlouvou nejsou omezena kogentní práva spotřebitele.'
          : 'Prodávající odpovídá kupujícímu za vady, které měla věc při přechodu nebezpečí škody na kupujícího, i když se projeví až později. Touto smlouvou nejsou omezena kogentní práva spotřebitele.',
        d.hiddenDefectPenalty && Number(d.hiddenDefectPenalty) > 0
          ? `Zatají-li prodávající vědomě vadu, na niž neupozornil, je povinen zaplatit kupujícímu smluvní pokutu ve výši ${formatAmount(d.hiddenDefectPenalty)} Kč. Zaplacením pokuty není dotčen nárok na náhradu škody ani právo z vad.`
          : 'Zatají-li prodávající vědomě vadu, na niž neupozornil, je povinen nahradit kupujícímu vzniklou škodu v plném rozsahu, včetně nákladů na odstranění vady; tím není dotčeno právo z vadného plnění dle § 1914 a násl. OZ.',
        `Smluvní pokuta za prodlení kupujícího s úhradou kupní ceny: ${asText(d.buyerLatePenalty, '0,05')} % z dlužné částky za každý den prodlení.`,
        d.sellerLatePenalty && Number(d.sellerLatePenalty) > 0
          ? `Smluvní pokuta za prodlení prodávajícího s předáním vozidla po sjednané lhůtě: ${formatAmount(d.sellerLatePenalty)} Kč za každý den prodlení.`
          : 'Při prodlení prodávajícího s předáním vozidla po sjednané lhůtě je kupující oprávněn požadovat náhradu škody (zejména nákladů na náhradní dopravu a uvedení vozidla do provozu) v prokazatelně vynaložené výši.',
        `${hasEncumbrance ? 'S výjimkou práv a závazků uvedených v čl. IV prodávající prohlašuje' : 'Prodávající prohlašuje'}, že dle jeho nejlepšího vědomí není vozidlo předmětem exekuce, zástavního práva ani jiného omezení dispozice. Ukáže-li se toto prohlášení nepravdivým, má kupující práva z vadného plnění (§ 1916 odst. 1 OZ) a právo na náhradu škody.`,
      ],
    },
    {
      title: 'VIII. POJISTNÉ UDÁLOSTI, BEZDLUHOVOST A SANKCE PŘI PŘEPISU',
      body: [
        'Smluvní strany se vzájemně zmocňují k podání žádosti o zápis změny vlastníka vozidla. Úřad zmocnění uzná, jen je-li podpis zmocnitele úředně ověřen, je-li plná moc zapsána v informačním systému oprávnění k zastupování nebo je-li podepsána elektronicky způsobem uvedeným v § 8 odst. 8 zákona č. 56/2001 Sb.; strany proto podle potřeby podepíší samostatnou plnou moc. Neposkytne-li jedna strana potřebnou součinnost ve lhůtě 10 pracovních dnů, může druhá strana podat žádost sama podle § 8a odst. 1 téhož zákona.',
        'Nedostaví-li se prodávající bez vážného důvodu k přepisu vlastnictví ve lhůtě dle čl. V, je povinen uhradit kupujícímu smluvní pokutu ve výši 200 Kč za každý den prodlení a nahradit účelně vynaložené náklady spojené s uplatněním práv.',
        'Kupující sjedná pojištění odpovědnosti z provozu vozidla před podáním žádosti o zápis změny vlastníka a před prvním použitím vozidla. Prodávající oznámí změnu vlastnictví své pojišťovně bez zbytečného odkladu (§ 24 odst. 2 zákona č. 30/2024 Sb.); strany dbají, aby vozidlo nebylo bez pojištění.',
        `${hasEncumbrance ? 'S výjimkou práv a závazků uvedených v čl. IV prodávající prohlašuje' : 'Prodávající prohlašuje'}, že na vozidle nevázne žádný dosud nevypořádaný závazek vůči leasingové společnosti, bance ani jiné třetí osobě vyplývající z dřívějšího financování vozidla.`,
        'Prodávající dále prohlašuje, že mu nejsou známy probíhající ani nevypořádané pojistné události týkající se vozidla ke dni podpisu této smlouvy.',
        d.declarationPenalty && Number(d.declarationPenalty) > 0
          ? `V případě nepravdivosti výše uvedených prohlášení je prodávající povinen uhradit kupujícímu prokazatelně vzniklou škodu a smluvní pokutu ve výši ${formatAmount(d.declarationPenalty)} Kč.`
          : 'V případě nepravdivosti výše uvedených prohlášení je prodávající povinen uhradit kupujícímu prokazatelně vzniklou škodu, včetně účelně vynaložených nákladů na uplatnění práv.',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato kupní smlouva (dále jen „smlouva") je uzavírána podle § 2079 a násl. zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů (dále jen „OZ").',
        `Datum uzavření smlouvy: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Prodávající: ${asText(d.sellerName)}, nar./IČO: ${asText(d.sellerId, '—')}, bytem/sídlo: ${asText(d.sellerAddress)}`,
        d.sellerOP ? `Číslo OP prodávajícího: ${asText(d.sellerOP)}` : '',
        d.sellerEmail ? `E-mail prodávajícího: ${asText(d.sellerEmail)}` : '',
        d.sellerPhone ? `Telefon prodávajícího: ${asText(d.sellerPhone)}` : '',
        `Kupující: ${asText(d.buyerName)}, nar./IČO: ${asText(d.buyerId, '—')}, bytem/sídlo: ${asText(d.buyerAddress)}`,
        d.buyerOP ? `Číslo OP kupujícího: ${asText(d.buyerOP)}` : '',
        d.buyerEmail ? `E-mail kupujícího: ${asText(d.buyerEmail)}` : '',
        d.buyerPhone ? `Telefon kupujícího: ${asText(d.buyerPhone)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. PŘEDMĚT KOUPĚ',
      body: [
        `Předmětem koupě je motorové vozidlo tovární značky ${asText(d.carMake)}${d.carModel ? `, model ${asText(d.carModel)}` : ''}.`,
        (() => {
          const parts = [
            d.carVIN ? `VIN (číslo karoserie): ${asText(d.carVIN)}` : '',
            d.carPlate ? `SPZ: ${asText(d.carPlate)}` : '',
          ].filter(Boolean);
          return parts.join(', ');
        })(),
        (() => {
          const parts = [
            d.carMileage ? `Stav tachometru ke dni podpisu: ${formatAmount(d.carMileage)} km` : '',
            d.carYear ? `rok výroby: ${asText(d.carYear)}` : '',
          ].filter(Boolean);
          return parts.length ? `${parts.join('. ')}.` : '';
        })(),
        d.carFirstRegistration ? `Datum první registrace: ${formatDate(d.carFirstRegistration)}.` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. KUPNÍ CENA, PLATBA A PŘECHOD VLASTNICTVÍ',
      body: [
        `Kupní cena vozidla je sjednána ve výši ${formatAmount(d.priceAmount ?? d.purchasePrice)} Kč${d.priceWords ? ` (slovy: ${d.priceWords})` : ''}.`,
        `Způsob úhrady: ${paymentText}`,
        ...(d.legalTemplateVersion !== 1 && d.paymentMethod === 'cash' && !cashOverLimit ? [cashPaymentLimits] : []),
        ownershipTransfer,
        d.handoverDate ? `Sjednané datum fyzického předání vozidla: ${formatDate(d.handoverDate)}.` : '',
        d.handoverPlace ? `Místo předání: ${asText(d.handoverPlace)}.` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'IV. TECHNICKÝ STAV, PROHLÁŠENÍ PRODÁVAJÍCÍHO A ZÁRUKY',
      body: [
        (() => {
          if (d.buyerInspectedVehicle === false) {
            return 'Kupující bere na vědomí, že neměl možnost se v plném rozsahu seznámit s technickým stavem vozidla před podpisem smlouvy; tato skutečnost byla při sjednání kupní ceny zohledněna.';
          }
          const details: string[] = ['Kupující potvrzuje, že se před podpisem smlouvy řádně seznámil s technickým stavem vozidla'];
          if (d.testDriveCompleted) details.push('absolvoval zkušební jízdu');
          if (d.mechanicInspectionOffered) details.push('měl možnost nechat vozidlo prověřit vlastním mechanikem nebo diagnostikou');
          return details.join(', ') + '; vozidlo v tomto stavu přijímá (§ 2103 OZ).';
        })(),
        `Prodávající prohlašuje, že mu jsou známy tyto vady a omezení vozidla: ${asText(d.knownDefects, 'Žádné zjevné vady nad rámec běžného opotřebení odpovídajícího stáří a najetým km')}.`,
        d.odometerGuaranteed === false
          ? 'Prodávající výslovně negarantuje správnost stavu tachometru.'
          : 'Prodávající prohlašuje, že údaj o stavu tachometru odpovídá jeho nejlepší vědomosti a nebyl neoprávněně upraven.',
        d.isPledged
          ? 'Prodávající uvádí, že na vozidle VÁŽE zástavní právo — podrobnosti jsou sjednány samostatně nebo jsou součástí příloh.'
          : 'Prodávající prohlašuje, že vozidlo NENÍ předmětem žádného zástavního práva.',
        d.isInLeasing
          ? 'Prodávající uvádí, že vozidlo JE předmětem leasingu nebo jiného závazku vůči finanční instituci — podrobnosti sjednány samostatně.'
          : 'Prodávající prohlašuje, že vozidlo NENÍ předmětem leasingu ani jiného závazku vůči finanční instituci.',
        d.hasThirdPartyRights
          ? 'Na vozidlo VÁŽÍ práva třetích osob — podrobnosti sjednány samostatně.'
          : hasEncumbrance
            ? 'Prodávající prohlašuje, že kromě práv a závazků uvedených výše na vozidlo NEVÁŽÍ žádná jiná práva třetích osob.'
            : 'Prodávající prohlašuje, že na vozidlo NEVÁŽÍ žádná práva třetích osob.',
        ...(d.legalTemplateVersion !== 1 ? [consumerSaleDefects] : []),
        ...(d.legalTemplateVersion !== 1 && d.strictWarranties ? [consumerWarrantyCertificate] : []),
        d.strictWarranties
          ? 'Prodávající poskytuje záruku za jakost v délce 6 měsíců od předání: zavazuje se, že si vozidlo po tuto dobu při obvyklém použití zachová vlastnosti uvedené v této smlouvě, a vadu, která se v této době projeví, bezplatně opraví; není-li oprava možná, poskytne přiměřenou slevu z kupní ceny. Záruka se nevztahuje na běžné opotřebení, na vady uvedené v této smlouvě a na poškození způsobené po předání. Práva z vadného plnění podle zákona nejsou dotčena (§ 2113 a násl. OZ).'
          : 'Vozidlo je prodáváno jako ojeté, ve stavu odpovídajícím jeho stáří, dosavadnímu užívání a najetým kilometrům. Prodávající neposkytuje smluvní záruku za jakost nad zákonný rámec a odpovídá pouze za vady v rozsahu stanoveném právními předpisy a touto smlouvou.',
      ],
    },
    {
      title: 'V. POVINNOSTI PO PŘEDÁNÍ A PŘEPIS VOZIDLA',
      body: [
        'Smluvní strany jsou povinny neprodleně, nejpozději do 10 pracovních dnů od přechodu vlastnického práva, podat žádost o zápis změny vlastníka vozidla příslušnému obecnímu úřadu obce s rozšířenou působností (§ 8 odst. 2 zákona č. 56/2001 Sb.).',
        'K zápisu změny vlastníka musí být splněny podmínky § 10 odst. 1 zákona č. 56/2001 Sb., zejména platná evidenční kontrola a pojištění odpovědnosti z provozu vozidla. Strany se před podáním žádosti dohodnou, kdo evidenční kontrolu zajistí a uhradí, je-li potřebná.',
        'Prodávající je povinen kupujícímu předat veškeré doklady od vozidla, klíče a vybavení dle soupisu v této smlouvě.',
        'Pojistné smlouvy prodávajícího na kupujícího nepřecházejí. Kupující zajistí vlastní pojištění odpovědnosti z provozu vozidla bez časové mezery, a to před podáním žádosti o zápis změny vlastníka a před prvním použitím vozidla; prodávající oznámí změnu vlastnictví své pojišťovně bez zbytečného odkladu. Havarijní pojištění je dobrovolné.',
        'Kupující provede po převzetí přiměřenou prohlídku a zjevné vady oznámí prodávajícímu bez zbytečného odkladu (§ 2104 a § 2112 OZ). Je-li kupující spotřebitelem, toto ujednání nezkracuje zákonnou dobu pro vytknutí vady ani jiná kogentní spotřebitelská práva.',
      ],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? 'IX' : 'VI'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Tato smlouva se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        disputeClause(d),
        'Smlouva je vyhotovena ve dvou stejnopisech; prodávající a kupující obdrží po jednom stejnopisu.',
        'Veškeré změny smlouvy jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků.',
        'Neplatnost jednotlivého ustanovení smlouvy nemá vliv na platnost ostatních ustanovení.',
        forceMajeureClause(d.legalTemplateVersion),
      ],
    },
  ];

  sections.push({
    title: `${hasPremiumClauses ? 'X' : 'VII'}. PODPISY`,
    body: [],
  });

  if (includeVehicleHandoverProtocol) {
    sections.push({
      title: 'PŘÍLOHA Č. 1 – PŘEDÁVACÍ PROTOKOL K VOZIDLU',
      body: [
        `Prodávající předává kupujícímu vozidlo: ${asText(d.carMake)} ${asText(d.carModel)}.`,
        `VIN: ${asText(d.carVIN)}.`,
        d.carPlate ? `Registrační značka: ${asText(d.carPlate)}.` : '',
        d.carMileage ? `Stav tachometru při předání: ${formatAmount(d.carMileage)} km.` : '',
        d.handoverDate ? `Datum předání: ${formatDate(d.handoverDate)}.` : '',
        d.handoverPlace ? `Místo předání: ${asText(d.handoverPlace)}.` : '',
        `Předané klíče a doklady: ${asText(d.keysAndDocs, 'klíče od vozidla a dostupné doklady k vozidlu')}.`,
        `Zjištěné vady při předání: ${asText(d.knownDefects, 'bez zjevných vad nad rámec běžného opotřebení')}.`,
        'Smluvní strany potvrzují, že vozidlo, klíče a doklady byly předány ve výše uvedeném stavu.',
      ].filter(Boolean) as string[],
    });
  }

  // Balíček pro prodej vozidla — samostatná plná moc k zápisu změny vlastníka
  // a kontrolní seznam k předání. Smlouva sama zmocnění mezi stranami obsahuje
  // (čl. o přepisu), podpis zmocnitele ale musí být úředně ověřen (§ 8 odst. 8
  // zák. č. 56/2001 Sb.), proto se hodí samostatná listina bez celé smlouvy.
  // Rozsah se řídí verzí zakoupenou v objednávce, nikoli aktuálním feature
  // flagem. Vypnutí produktu nesmí odebrat přílohy z dokumentu, který si
  // zákazník už zaplatil a může si ho znovu stáhnout.
  if (
    d.packageKey === 'vehicle_sale' &&
    normalizePackageVersion(d.packageVersion) >= PACKAGE_VERSION_WITH_FLAG_OUTPUTS
  ) {
    const vehicleLabel = `${asText(d.carMake)} ${asText(d.carModel)}`;

    sections.push({
      title: 'PŘÍLOHA Č. 2 – PLNÁ MOC K ZÁPISU ZMĚNY VLASTNÍKA VOZIDLA',
      body: [
        'Zmocnitel (strana, která se podání žádosti osobně neúčastní): [ ] prodávající  [ ] kupující — označte, kdo zmocnění uděluje.',
        `Prodávající: ${asText(d.sellerName)}, nar./IČO: ${asText(d.sellerId, '—')}, bytem/sídlo: ${asText(d.sellerAddress)}`,
        `Kupující: ${asText(d.buyerName)}, nar./IČO: ${asText(d.buyerId, '—')}, bytem/sídlo: ${asText(d.buyerAddress)}`,
        `Vozidlo: ${vehicleLabel}, VIN: ${asText(d.carVIN)}${d.carPlate ? `, registrační značka: ${asText(d.carPlate)}` : ''}.`,
        'Zmocnitel tímto zmocňuje druhou smluvní stranu uvedenou výše, aby jej zastupovala v řízení o zápisu změny vlastníka silničního vozidla podle § 8 a násl. zákona č. 56/2001 Sb., o podmínkách provozu vozidel na pozemních komunikacích, a to zejména k podání žádosti, doplnění podkladů, převzetí dokladů a k dalším úkonům, které s tímto zápisem souvisejí.',
        'Zmocnění se uděluje pouze pro převod výše označeného vozidla podle přiložené kupní smlouvy a zaniká provedením zápisu změny vlastníka nebo písemným odvoláním zmocnitele.',
        'Zmocněnec zmocnění přijímá.',
        'Podle § 441 odst. 2 OZ musí mít plná moc formu odpovídající zastoupenému právnímu jednání. Podpis zmocnitele na této plné moci musí být úředně ověřen (§ 8 odst. 8 zákona č. 56/2001 Sb.); ověření provede notář, Czech POINT nebo obecní úřad. Ověření není třeba, je-li plná moc zapsána v informačním systému oprávnění k zastupování nebo podepsána elektronicky způsobem, který má vůči státu účinky vlastnoručního podpisu.',
        'Žádost o zápis změny vlastníka je třeba podat do 10 pracovních dnů od přechodu vlastnického práva (§ 8 odst. 2 zákona č. 56/2001 Sb.).',
        'V ................................ dne ................................',
        'Podpis zmocnitele: ................................  Podpis zmocněnce: ................................',
      ],
    });

    sections.push({
      title: 'PŘÍLOHA Č. 3 – CHECKLIST PŘEDÁNÍ VOZIDLA A DOKLADŮ',
      body: [
        '[ ] Totožnost druhé strany byla ověřena podle dokladu totožnosti a údaje odpovídají smlouvě.',
        '[ ] VIN na vozidle souhlasí s VIN uvedeným ve smlouvě a v osvědčení o registraci vozidla.',
        '[ ] Stav tachometru při předání byl zapsán do předávacího protokolu.',
        '[ ] Bylo předáno osvědčení o registraci vozidla a technický průkaz, byl-li vydán.',
        '[ ] Byly předány všechny klíče od vozidla, včetně náhradních, a případné ovladače.',
        '[ ] Byla předána servisní knížka, doklady o servisu a další dokumentace, jsou-li k dispozici.',
        '[ ] Byla ověřena platnost technické prohlídky a měření emisí.',
        '[ ] Byla ověřena platnost evidenční kontroly potřebné k zápisu změny vlastníka.',
        '[ ] Bylo ověřeno, zda na vozidle nevázne zástavní právo, leasing, zajišťovací převod nebo exekuce.',
        '[ ] Kupní cena byla uhrazena sjednaným způsobem a úhrada je doložitelná.',
        '[ ] Byla podána žádost o zápis změny vlastníka do 10 pracovních dnů od přechodu vlastnického práva.',
        '[ ] Kupující má sjednané pojištění odpovědnosti z provozu vozidla; prodávající oznámil změnu vlastnictví své pojišťovně.',
        '[ ] Obě strany mají podepsané vyhotovení smlouvy a předávacího protokolu.',
        'Kontrolu provedl(a): ................................  Datum: ................................  Podpis: ................................',
      ],
    });
  }

  return attachTranslations(sections, buildCarTranslationsBySection(d, hasPremiumClauses));
}

// ─────────────────────────────────────────────
//  NÁJEMNÍ SMLOUVA
// ─────────────────────────────────────────────
function buildLeaseContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const includeLeaseHandoverProtocol = Boolean(d.packageKey) || hasCheckoutAddon(d, 'handover_protocol');
  const propertyAddress = asText(d.propertyAddress || d.flatAddress);
  const propertyLayout = asText(d.propertyLayout || d.flatLayout, 'neuvedeno');
  const utilitiesAmount = d.utilitiesAmount ?? d.utilityAmount ?? '';
  // § 2251 odst. 1 OZ: dřívější splatnost než 5. den nelze v neprospěch nájemce sjednat.
  const paymentDay = String(Math.max(5, Number(String(d.paymentDay ?? '').replace(/\D/g, '')) || 5));

  // Doba určitá vyžaduje konkrétní endDate; pokud chybí, smlouva tiše degraduje
  // na neurčitou (lepší než zaplacené PDF s prázdným podtržítkem).
  const isFixedTerm = d.duration === 'fixed' && Boolean(d.endDate);
  const leaseDuration = d.leaseDuration
    ? asText(d.leaseDuration)
    : isFixedTerm
      ? `určitou, a to do ${formatDate(d.endDate)}`
      : 'neurčitou';
  const hasDeposit = d.depositAmount !== undefined && d.depositAmount !== null && String(d.depositAmount).trim() !== '' && Number(d.depositAmount) > 0;
  const hasUtilities = utilitiesAmount !== '' && utilitiesAmount !== undefined && utilitiesAmount !== null && Number(utilitiesAmount) > 0;

  const monthlyTotal = (Number(d.rentAmount || 0) + Number(utilitiesAmount || 0)).toString();
  const useInflationIndexation = hasPremiumClauses && (d.includeInflationIndexation === true || d.rentIndexationMode === 'cpi' || d.rentIndexationMode === 'inflation');

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    {
      title: 'XI. PROVOZNÍ A DOKUMENTAČNÍ UJEDNÁNÍ',
      body: [
        'Veškeré skutečnosti podstatné pro vznik, změnu nebo zánik práv a povinností z tohoto nájemního vztahu (hlášení závad a havárií, předání a vrácení klíčů, změny v obsazení domácnosti, dohody o termínech předání bytu a záznamy o provedených opravách) budou mezi stranami potvrzovány prokazatelným způsobem — přednostně formou e-mailové korespondence na adresy uvedené v čl. X, případně doporučenou zásilkou.',
        `Při skončení nájmu bude o předání bytu sepsán protokol o předání a převzetí${includeLeaseHandoverProtocol ? ' (Příloha č. 1 této smlouvy)' : ''}, jehož součástí jsou: stav měřidel ke dni předání, seznam předaných klíčů a přístupových karet, soupis předávaného vybavení a posouzení stavu každé místnosti. Pořízená fotodokumentace může být připojena jako nedílná součást protokolu.`,
        'Vznikne-li spor o rozsah poškození přesahujícího obvyklé opotřebení, zavazují se strany nejprve usilovat o smírné určení výše škody. Nedospějí-li ke shodě, jsou oprávněny přizvat odborného znalce nebo odhadce; náklady posouzení nese strana, jejíž tvrzení se ukáže jako neodůvodněné.',
        'Nájemce odpovídá za škodu způsobenou na bytě nebo společných částech domu osobami, jimž umožnil přístup do bytu.',
      ],
    },
    {
      title: 'XII. ZVLÁŠTNÍ USTANOVENÍ PŘI SKONČENÍ NÁJMU',
      body: [
        'Smluvní strany si nejpozději 5 pracovních dnů před plánovaným skončením nájmu písemně potvrdí přesný termín a čas protokolárního předání bytu. Nedojde-li k dohodě o termínu, je pronajímatel oprávněn určit termín jednostranně v pracovní době, a to s předstihem alespoň 3 pracovních dnů.',
        'Byla-li sjednána jistota, pronajímatel ji vypořádá podle čl. V smlouvy. Součástí vrácení jistoty je vždy písemný výkaz zúčtování, v němž jsou jednotlivé uplatněné pohledávky specifikovány co do důvodu, rozsahu a výše. Bez takového výkazu nelze jistotu nebo její část jednostranně zadržet nad zákonný rámec.',
        'Vyžaduje-li stav bytu po skončení nájmu provedení oprav nebo odborného úklidu na náklady nájemce, pronajímatel nájemce o tom písemně vyrozumí před zahájením prací, sdělí mu předpokládané náklady a poskytne mu přiměřenou lhůtu k vyjádření, nejméně 5 pracovních dnů. Tím nejsou dotčena práva pronajímatele při naléhavých nebo havarijních opravách.',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato nájemní smlouva (dále jen „smlouva") je uzavírána podle § 2201 a násl. zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů (dále jen „OZ"), a v souladu s § 2235 a násl. OZ (nájem bytu).',
        `Datum uzavření smlouvy: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Pronajímatel: ${asText(d.landlordName)}, nar./IČO: ${asText(d.landlordId, '—')}, bytem/sídlo: ${asText(d.landlordAddress)}`,
        d.landlordOP ? `Číslo OP pronajímatele: ${asText(d.landlordOP)}` : '',
        d.landlordEmail ? `E-mail pronajímatele: ${asText(d.landlordEmail)}` : '',
        d.landlordPhone ? `Telefon pronajímatele: ${asText(d.landlordPhone)}` : '',
        `Nájemce: ${asText(d.tenantName)}, nar./IČO: ${asText(d.tenantId, '—')}, bytem/sídlo: ${asText(d.tenantAddress)}`,
        d.tenantOP ? `Číslo OP nájemce: ${asText(d.tenantOP)}` : '',
        d.tenantEmail ? `E-mail nájemce: ${asText(d.tenantEmail)}` : '',
        d.tenantPhone ? `Telefon nájemce: ${asText(d.tenantPhone)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. PŘEDMĚT NÁJMU',
      body: [
        `Pronajímatel přenechává nájemci za úplatu do dočasného užívání byt nacházející se na adrese: ${propertyAddress}.`,
        `Dispozice: ${propertyLayout}.`,
        d.flatUnitNumber ? `Číslo bytové jednotky: ${asText(d.flatUnitNumber)}.` : '',
        d.cadastralArea ? `Katastrální území: ${asText(d.cadastralArea)}, číslo parcely: ${asText(d.parcelNumber, 'neuvedeno')}.` : '',
        d.ownershipSheet ? `List vlastnictví č.: ${asText(d.ownershipSheet)}.` : '',
        d.floor ? `Podlaží: ${asText(d.floor)}.` : '',
        (d.flatArea || d.approxArea) ? `Podlahová plocha bytu: ${asText(d.flatArea || d.approxArea)} m².` : '',
        'Pronajímatel prohlašuje, že je oprávněn byt přenechat nájemci do užívání a že mu nejsou známy právní nebo faktické překážky, které by bránily řádnému užívání bytu nájemcem podle této smlouvy.',
        includeLeaseHandoverProtocol
          ? d.legalTemplateVersion !== 1
            ? 'Skutečný stav bytu, den jeho předání a převzetí zaznamenají strany při předání v přiloženém předávacím protokolu.'
            : 'Nájemce potvrzuje, že se před podpisem smlouvy seznámil se stavem předmětu nájmu a přebírá jej v tomto stavu, podrobně popsaném v přiloženém předávacím protokolu.'
          : 'Nájemce potvrzuje, že se před podpisem smlouvy seznámil se stavem předmětu nájmu. O předání bytu strany sepíší předávací protokol.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. DOBA NÁJMU',
      body: [
        `Nájem se sjednává na dobu: ${leaseDuration}.`,
        d.startDate ? `Počátek nájmu: ${formatDate(d.startDate)}.` : '',
        d.handoverDate ? `Datum fyzického předání bytu: ${formatDate(d.handoverDate)}.` : '',
        isFixedTerm
          ? 'Nájem skončí uplynutím sjednané doby, nedohodnou-li se smluvní strany písemně jinak. Výpověď nájmu před uplynutím sjednané doby je možná pouze z důvodů stanovených zákonem. Pokračuje-li nájemce v užívání bytu alespoň tři měsíce po dni, kdy měl nájem skončit, a pronajímatel jej v této době písemně nevyzve, aby byt opustil, platí, že je nájem znovu ujednán na tutéž dobu, nejvýše však na 2 roky (§ 2285 OZ).'
          : 'Nájemce může nájem vypovědět s tříměsíční výpovědní dobou bez udání důvodu. Pronajímatel může nájem vypovědět v tříměsíční výpovědní době, a to pouze z důvodů stanovených zákonem (§ 2288 OZ).',
      ].filter(Boolean) as string[],
    },
    {
      title: 'IV. NÁJEMNÉ A ÚHRADY ZA PLNĚNÍ SPOJENÁ S UŽÍVÁNÍM BYTU',
      body: [
        `Měsíční nájemné činí ${formatAmount(d.rentAmount)} Kč.`,
        hasUtilities
          ? `Měsíční zálohy na plnění spojená s užíváním bytu (služby) činí ${formatAmount(utilitiesAmount)} Kč.`
          : 'Měsíční zálohy na plnění spojená s užíváním bytu (služby) nebyly samostatně sjednány; náklady na služby si nájemce hradí samostatně přímo poskytovatelům nebo na základě vyúčtování pronajímatele.',
        hasUtilities ? `Celková měsíční platba (nájemné + zálohy) činí ${formatAmount(monthlyTotal)} Kč.` : '',
        `Nájemné${hasUtilities ? ' a zálohy na služby jsou splatné' : ' je splatné'} vždy do ${paymentDay}. dne příslušného měsíce předem.`,
        d.bankAccount ? `Bankovní účet pronajímatele: ${asText(d.bankAccount)}.` : '',
        d.variableSymbol ? `Variabilní symbol: ${asText(d.variableSymbol)}.` : '',
        d.utilitiesIncludedText
          ? `Specifikace zahrnutých služeb a záloh: ${asText(d.utilitiesIncludedText)}.`
          : hasUtilities
            ? 'Zálohy na služby zahrnují: vodné/stočné, teplo/TUV, společné prostory, odpad — dle skutečných nákladů správce/pronajímatele.'
            : '',
        'Služby zajišťované pronajímatelem se vyúčtují za každé zúčtovací období podle zákona č. 67/2013 Sb. Pronajímatel doručí nájemci vyúčtování do 4 měsíců od konce období. Finanční vyrovnání proběhne nejpozději do 4 měsíců od doručení vyúčtování. Vady vyúčtování neodkládají splatnost přeplatku. U nedoplatku ji neodkládají vady bez vlivu na jeho výši (§ 7).',
        useInflationIndexation
          ? 'Smluvní strany sjednávají, že pronajímatel je oprávněn vždy k 1. dubnu kalendářního roku jednostranně zvýšit nájemné o míru inflace vyjádřenou přírůstkem průměrného ročního indexu spotřebitelských cen za předchozí kalendářní rok, vyhlášenou Českým statistickým úřadem. Oznámení o zvýšení nájemného musí být nájemci doručeno písemně nejpozději 30 dnů před první splatností takto zvýšeného nájemného.'
          : 'Pronajímatel může nájemci písemně navrhnout zvýšení nájemného v souladu se zákonem, zejména s ohledem na obvyklé nájemné v místě a na omezení vyplývající z § 2249 OZ. Nedohodnou-li se strany na zvýšení nájemného, postupuje se podle příslušných ustanovení občanského zákoníku.',
        'Elektřina a plyn odebírané přímo nájemcem na základě vlastní smlouvy s dodavatelem nejsou součástí výše uvedených záloh na služby a hradí je nájemce samostatně.',
        'V případě prodlení nájemce s úhradou nájemného nebo zálohy na služby je pronajímatel oprávněn požadovat zákonný úrok z prodlení ve výši stanovené nařízením vlády č. 351/2013 Sb., a to ode dne následujícího po dni splatnosti do zaplacení.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'V. JISTOTA (KAUCE)',
      body: hasDeposit
        ? [
            `Nájemce je povinen před převzetím bytu (nejpozději při podpisu smlouvy) složit pronajímateli peněžitou jistotu ve výši ${formatAmount(d.depositAmount)} Kč.`,
            'Jistota slouží k zajištění pohledávek pronajímatele vzniklých z nájmu, zejména dlužného nájemného, záloh na služby, náhrady škody a nákladů na odstranění poškození bytu nad rámec obvyklého opotřebení.',
            'Při skončení nájmu je pronajímatel povinen vrátit jistotu nebo její nevyčerpanou část nájemci spolu s úroky od poskytnutí jistoty alespoň ve výši zákonné sazby (§ 2254 odst. 2 OZ), po odečtení prokázaných a řádně specifikovaných pohledávek pronajímatele. Pronajímatel předá nájemci vyúčtování jistoty bez zbytečného odkladu po vyklizení bytu a zjištění stavu předávaných prostor.',
            'Při skončení nájmu je pronajímatel oprávněn z jistoty započíst své splatné a řádně specifikované pohledávky vzniklé z nájmu. O provedeném zápočtu je povinen nájemce bez zbytečného odkladu písemně vyrozumět a připojit přehled započtených položek.',
            'Peněžitá jistota a případné právo pronajímatele na zaplacení smluvní pokuty nesmí v souhrnu přesáhnout trojnásobek měsíčního nájemného (§ 2254 OZ).',
          ]
        : [
            'Peněžitá jistota (kauce) nebyla mezi smluvními stranami sjednána.',
          ],
    },
    {
      title: 'VI. PRAVIDLA UŽÍVÁNÍ BYTU',
      body: [
        d.maxOccupants ? `Maximální počet osob trvale užívajících byt je ${asText(d.maxOccupants)} (vč. nájemce). Nájemce je povinen bez zbytečného odkladu oznámit pronajímateli zvýšení počtu osob žijících v bytě; pronajímatel může požadovat pouze takový počet osob, který je přiměřený velikosti bytu a obvyklým hygienickým podmínkám.` : '',
        `Domácí zvířata: ${d.allowPets ? 'chov zvířat je mezi stranami výslovně vzat na vědomí; nájemce odpovídá za veškeré škody a zvýšené náklady způsobené chovem' : 'nájemce je oprávněn chovat v bytě zvíře, pokud tím nepůsobí pronajímateli nebo ostatním obyvatelům domu obtíže nepřiměřené poměrům v domě'}.`,
        `Kouření v bytě a společných prostorách: ${d.allowSmoking ? 'povoleno' : 'zakázáno'}.`,
        `Krátkodobé ubytování třetích osob za úplatu prostřednictvím platforem (Airbnb, Booking.com apod.) je mezi stranami ${d.allowAirbnb ? 'sjednáno jako povolené; nájemce odpovídá za veškeré škody a je povinen splnit zákonné povinnosti provozovatele ubytování' : 'zakázáno bez předchozího písemného souhlasu pronajímatele'}.`,
        `Podnikatelská a pracovní činnost v bytě: ${d.businessUseAllowed ? 'povolena za podmínky, že nezvyšuje opotřebení bytu ani domu nad obvyklou míru a neobtěžuje ostatní obyvatele domu' : 'dovolena pouze tehdy, nezvyšuje-li opotřebení bytu ani domu nad obvyklou míru a neobtěžuje-li ostatní obyvatele; činnosti, které tato kritéria nesplňují, vyžadují předchozí písemný souhlas pronajímatele (§ 2255 OZ)'}.`,
        d.inspectionAllowed
          ? d.legalTemplateVersion !== 1
            ? 'Pronajímatel oznámí prohlídku bytu písemně (i e-mailem) v přiměřeném předstihu, nejméně 24 hodin předem. Nájemce umožní prohlídku v nezbytném rozsahu. Je-li nutné zabránit škodě nebo hrozí-li nebezpečí z prodlení, předchozí oznámení se nevyžaduje (§ 2219 OZ).'
            : 'Pronajímatel je oprávněn po předchozím písemném (e-mailovém) oznámení s předstihem min. 24 hodin zkontrolovat stav bytu; kontrola nesmí být prováděna nevhodným způsobem (§ 2219 OZ).'
          : 'Právo pronajímatele vstoupit do bytu se řídí zákonnou úpravou (§ 2219 OZ).',
        d.strictPenalties
          ? d.legalTemplateVersion !== 1
            ? 'Pronajímatel může nájemci písemně vytknout porušení povinností a vyzvat jej k nápravě. Hrubé porušení povinnosti může být důvodem k výpovědi s tříměsíční výpovědní dobou (§ 2288 odst. 1 písm. a) OZ). Pro výpověď bez výpovědní doby musí pronajímatel před jejím doručením nájemce vyzvat k nápravě a poskytnout mu přiměřenou dobu. Výpověď musí konkrétně popsat zvlášť závažné porušení povinnosti, které nájemce v této době nenapravil (§ 2291 OZ).'
            : 'Pronajímatel je oprávněn nájemci písemně vytknout závažné nebo opakované porušování povinností (zejm. narušování klidu, znečišťování společných prostor, poškozování nemovitosti) a vyzvat ho k nápravě. Neodstraní-li nájemce závadný stav, může pronajímatel dát výpověď z nájmu z důvodu hrubého porušování povinností (§ 2288 odst. 1 písm. a) OZ) nebo — dosahuje-li porušení zvlášť závažné intenzity poškozující pronajímatele nebo jiné obyvatele domu — výpověď bez výpovědní doby (§ 2291 OZ).'
          : '',
        'Nájemce je povinen: řádně udržovat byt a zařízení v provozuschopném stavu, bez zbytečného odkladu hlásit pronajímateli závady a havárie, umožnit nezbytné opravy, hradit drobné opravy a náklady spojené s běžnou údržbou (§ 2257 OZ), neprovádět stavební úpravy bez souhlasu pronajímatele.',
        'Nájemce je oprávněn přenechat část bytu do podnájmu jiné osobě, pokud v bytě sám trvale bydlí; o takovém podnájmu je povinen pronajímatele bez zbytečného odkladu informovat. Přenechat byt v celku nebo jeho část do podnájmu v případě, kdy nájemce v bytě sám trvale nebydlí, může jen s předchozím písemným souhlasem pronajímatele.',
        'Nájemci se doporučuje sjednat pojištění domácnosti a pojištění odpovědnosti za škodu způsobenou v souvislosti s užíváním bytu.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'VII. PŘEDÁNÍ BYTU A PŘEDÁVACÍ PROTOKOL',
      body: [
        d.keysCount ? `Pronajímatel předá nájemci klíče v počtu ${asText(d.keysCount)} ks (včetně klíčů od vchodových dveří, schránky a dalšího příslušenství${includeLeaseHandoverProtocol ? ' dle předávacího protokolu' : ''}).` : '',
        'O zhotovení dalších klíčů nájemce pronajímatele informuje. Ztrátu nebo odcizení klíčů nájemce pronajímateli písemně oznámí bez zbytečného odkladu; náklady na výměnu cylindrické vložky nebo zámku hradí, pokud ztrátu nebo odcizení zavinil.',
        d.electricityMeter
          ? `Stav elektroměru při předání: ${asText(d.electricityMeter)} kWh${d.electricityMeterSerial ? `, výrobní číslo ${asText(d.electricityMeterSerial)}` : ''}.`
          : '',
        d.gasMeter
          ? `Stav plynoměru při předání: ${asText(d.gasMeter)} m³${d.gasMeterSerial ? `, výrobní číslo ${asText(d.gasMeterSerial)}` : ''}.`
          : '',
        d.waterMeter
          ? `Stav vodoměru při předání: ${asText(d.waterMeter)} m³${d.waterMeterSerial ? `, výrobní číslo ${asText(d.waterMeterSerial)}` : ''}.`
          : '',
        d.hotWaterMeter
          ? `Stav vodoměru teplé vody při předání: ${asText(d.hotWaterMeter)} m³${d.hotWaterMeterSerial ? `, výrobní číslo ${asText(d.hotWaterMeterSerial)}` : ''}.`
          : '',
        d.equipmentList ? `Inventář předávaného vybavení a zařízení: ${asText(d.equipmentList)}.` : '',
        d.knownDefects
          ? `Pronajímatelem přiznané vady a závady: ${asText(d.knownDefects)}.`
          : 'Byt se předává bez výslovně oznámených vad nad rámec běžného opotřebení.',
        includeLeaseHandoverProtocol
          ? 'Podrobný předávací protokol je přílohou č. 1 této smlouvy a tvoří její nedílnou součást.'
          : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'VIII. UKONČENÍ NÁJMU A PŘEDÁNÍ BYTU PO SKONČENÍ',
      body: [
        !isFixedTerm
          ? 'Nájem na dobu neurčitou lze ukončit výpovědí (§ 2231, § 2286 a násl. OZ), dohodou nebo jiným způsobem stanoveným zákonem.'
          : 'Nájem na dobu určitou končí uplynutím sjednané doby. Pronajímatel i nájemce mohou nájem vypovědět z důvodů stanovených zákonem.',
        'Výpověď musí být písemná a dojít druhé straně. Pronajímatel ve výpovědi uvede důvod a poučí nájemce o právu vznést námitky a navrhnout soudní přezkum oprávněnosti výpovědi do dvou měsíců ode dne, kdy mu výpověď došla (§ 2286 a § 2290 OZ).',
        'Při skončení nájmu je nájemce povinen: (a) vyklidit byt a odstranit veškeré své movité věci, (b) uvést byt do stavu, v jakém jej převzal, s přihlédnutím k obvyklému opotřebení, (c) odevzdat všechny klíče pronajímateli a (d) umožnit provedení protokolárního předání.',
        d.legalTemplateVersion !== 1
          ? 'Neodevzdá-li nájemce byt v den skončení nájmu, má pronajímatel do skutečného odevzdání právo na náhradu ve výši ujednaného nájemného (§ 2295 OZ).'
          : 'Neodevzdá-li nájemce byt v den skončení nájmu, má pronajímatel do skutečného odevzdání právo na náhradu ve výši ujednaného nájemného (§ 2295 OZ); za každý den se použije 1/30 měsíčního nájemného.',
      ],
    },
    {
      title: 'IX. HAVÁRIE A OPRAVY',
      body: [
        'Nájemce je povinen neprodleně, nejpozději do 24 hodin, oznámit pronajímateli havárii nebo závadu, která by mohla způsobit škodu (únik vody, porucha topení, elektroinstalace apod.).',
        'Havárie je nájemce povinen zabezpečit v nezbytném rozsahu i bez předchozího souhlasu pronajímatele a neprodleně pronajímatele informovat.',
        LEASE_MINOR_REPAIRS_NOTE,
        'Větší opravy a rekonstrukce hradí pronajímatel, nejde-li o poškození způsobené nájemcem nebo osobami, kterým nájemce umožnil přístup do bytu.',
      ],
    },
    {
      title: 'X. DORUČOVÁNÍ PÍSEMNOSTÍ',
      body: [
        `Písemnosti pronajímateli budou doručovány na adresu: ${asText(d.landlordAddress)}${d.landlordEmail ? `, případně na e-mail: ${asText(d.landlordEmail)}` : ''}.`,
        `Písemnosti nájemci budou doručovány na adresu pronajatého bytu: ${propertyAddress}${d.tenantEmail ? `, případně na e-mail: ${asText(d.tenantEmail)}` : ''}.`,
        'Právní jednání směřující ke změně nebo ukončení nájmu se doručují osobně, doporučenou zásilkou, datovou schránkou nebo jiným prokazatelným způsobem. E-mail lze použít zejména pro běžnou provozní komunikaci a pro zasílání oznámení, pokud druhá strana takovou adresu sdělila a komunikaci tímto způsobem dlouhodobě používá.',
        'Odmítne-li adresát zásilku převzít, považuje se za doručenou dnem odmítnutí. Nevyzvedne-li si uloženou zásilku ve lhůtě stanovené doručovatelem, považuje se za doručenou posledním dnem úložní doby, připouští-li to právní předpis a povaha doručované písemnosti.',
      ],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? 'XIII' : 'XI'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Tato smlouva se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů, a zákonem č. 67/2013 Sb. (vyúčtování služeb).',
        disputeClause(d),
        'Smlouva je vyhotovena ve dvou stejnopisech; pronajímatel a nájemce obdrží po jednom stejnopisu.',
        'Změny jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků.',
        'Neplatnost jednotlivého ustanovení smlouvy nemá vliv na platnost ostatních ustanovení.',
        includeLeaseHandoverProtocol
          ? 'Přílohou č. 1 smlouvy je předávací protokol, který tvoří nedílnou součást smlouvy.'
          : '',
        'Změna vlastníka pronajaté věci sama o sobě nájemní vztah neruší; nabyvatel vstupuje do práv a povinností pronajímatele ode dne nabytí vlastnictví (§ 2221 OZ).',
        forceMajeureClause(d.legalTemplateVersion),
      ].filter(Boolean) as string[],
    },
  ];

  sections.push({
    title: `${hasPremiumClauses ? 'XIV' : 'XII'}. PODPISY`,
    body: [],
  });

  // Předávací protokol — body je záměrně prázdné.
  // PDF renderer detekuje titul a volá drawLeaseProtocolForm(), která čte data přímo.
  if (includeLeaseHandoverProtocol) {
    sections.push({
    title: `PŘÍLOHA Č. 1 – PŘEDÁVACÍ PROTOKOL K NÁJEMNÍ SMLOUVĚ`,
    body: [],
    });
  }

  // Attach foreign-language translations (EN populated; UK/RU/VN/DE are
  // skeletons waiting for a translator). Index-aligned with each section's
  // post-filter body by construction.
  const translations = buildLeaseTranslationsBySection(d, hasPremiumClauses, includeLeaseHandoverProtocol);
  for (let i = 0; i < sections.length; i++) {
    if (translations[i]) sections[i].translations = translations[i];
  }

  // Balíček Pronajímatel výslovně zahrnuje potvrzení o převzetí kauce.
  // Samotné potvrzení pouze dokládá převzetí částky; nemění obsah smlouvy.
  if (d.packageKey === 'landlord') {
    sections.push({
      translations: buildLeaseDepositReceiptTranslations(d),
      title: 'PŘÍLOHA Č. 2 – POTVRZENÍ O PŘEVZETÍ PENĚŽITÉ JISTOTY (KAUCE)',
      body: hasDeposit
        ? [
            `Pronajímatel ${asText(d.landlordName)} potvrzuje, že od nájemce ${asText(d.tenantName)} převzal peněžitou jistotu k nájmu bytu na adrese ${propertyAddress}.`,
            `Výše převzaté jistoty: ${formatAmount(d.depositAmount)} Kč.`,
            'Datum převzetí / připsání částky: ................................',
            'Způsob úhrady: [ ] hotovost  [ ] bankovní převod  [ ] jiný: ................................',
            'Poznámka / identifikace platby: ................................',
            'Toto potvrzení osvědčuje pouze převzetí uvedené částky. Nemění účel, podmínky započtení ani vrácení jistoty sjednané v nájemní smlouvě a podle právních předpisů.',
            'V ................................ dne ................................',
            'Pronajímatel – podpis: ................................  Nájemce – potvrzení převzetí dokladu: ................................',
          ]
        : [
            `Nájemní smlouva k bytu na adrese ${propertyAddress} peněžitou jistotu nesjednává.`,
            'Tento formulář je proto pouze připraveným vzorem pro případ, že strany peněžitou jistotu později výslovně písemně sjednají a nájemce ji skutečně uhradí.',
            'Samotné vyplnění tohoto potvrzení peněžitou jistotu nezakládá ani nemění nájemní smlouvu.',
            'Výše převzaté jistoty: ................................ Kč',
            'Datum převzetí / připsání částky: ................................',
            'Způsob úhrady: [ ] hotovost  [ ] bankovní převod  [ ] jiný: ................................',
            'V ................................ dne ................................',
            'Pronajímatel – podpis: ................................  Nájemce – potvrzení převzetí dokladu: ................................',
          ],
    });
  }

  return sections;
}

// ─────────────────────────────────────────────
//  SMLOUVA O ZÁPŮJČCE
// ─────────────────────────────────────────────
function installmentTerms(d: StoredContractData, loan: boolean): string {
  const count = Number(d.installmentCount);
  const currency = loan ? 'Kč' : asText(d.currency, 'Kč');
  const first = formatDate(d.firstPaymentDate, 'neuvedeno');
  const amount = formatAmount(d.installmentAmount);
  const subject = loan ? 'Vydlužitel' : 'Dlužník';
  if (count === 1) return `${subject} splatí celý dluh v jediné splátce dne ${first}.`;
  return `${subject} splatí dluh měsíčně v počtu nejvýše ${count} splátek po ${amount} ${currency}. První splátka je splatná dne ${first}, další vždy ${asText(d.paymentDay, '15')}. den následujících měsíců, v kratším měsíci jeho poslední den. Poslední splátka vyrovná zbývající jistinu a dosud neuhrazené úroky.`;
}

function buildLoanContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const current = loanUsesCurrentTerms(d);
  const installments = d.repaymentType === 'installments';
  const deferred = d.interestPayment === 'end';
  const due = deferred || (!current && d.interestPayment !== 'monthly')
    ? 'jednorázově spolu se splacením celé jistiny'
    : !current ? 'měsíčně spolu s jistinou'
    : installments ? 'měsíčně v termínech splátek'
    : 'měsíčně v den odpovídající dni poskytnutí zápůjčky (v kratším měsíci poslední den), naposledy při vrácení jistiny';
  const isInterestBearing = Boolean(d.interestRate && Number(d.interestRate) > 0);
  const interestDesc = isInterestBearing
    ? `Zápůjčka je úročená. Úroková sazba činí ${formatCsNumber(d.interestRate)} % p. a. Úroky jsou splatné ${due}.`
    : 'Zápůjčka je sjednána jako bezúplatná (bezúročná). Vydlužitel je povinen vrátit věřiteli pouze zapůjčenou jistinu (§ 2390 a § 2392 odst. 1 OZ).';
  // Předčasné splacení — sjednocená jediná varianta dle volby uživatele.
  // Defaultně bez sankce (férovější u soukromé zápůjčky); při explicitně sjednaném
  // poplatku se aplikuje pouze pro úročenou zápůjčku.
  const hasPrepaymentFee = isInterestBearing && Boolean(d.prepaymentFee && Number(d.prepaymentFee) > 0);
  const prepaymentDesc = hasPrepaymentFee
    ? `Vydlužitel je oprávněn splatit zápůjčku nebo její část předčasně. V takovém případě je povinen uhradit věřiteli sjednaný poplatek ve výši ${formatCsNumber(d.prepaymentFee)} % z předčasně splacené jistiny.`
    : 'Vydlužitel je oprávněn splatit zápůjčku nebo její část předčasně bez sankce.';

  const repaymentDesc =
    d.repaymentType === 'installments'
      ? current ? installmentTerms(d, true) : `Vydlužitel se zavazuje vrátit zápůjčku v ${asText(d.installmentCount, 'neuvedeno')} pravidelných měsíčních ${Number(d.installmentCount) === 1 ? 'splátce' : 'splátkách'} po ${formatAmount(d.installmentAmount)} Kč, ${Number(d.installmentCount) === 1 ? 'splatné' : 'splatných vždy'} ${asText(d.paymentDay, '15')}. dne ${Number(d.installmentCount) === 1 ? 'příslušného' : 'každého'} měsíce, počínaje ${formatDate(d.firstPaymentDate, 'neuvedeno')}.`
      : `Vydlužitel se zavazuje vrátit celou zápůjčku jednorázově nejpozději dne ${formatDate(d.repaymentDate, 'neuvedeno')}.`;

  // Nad limit hotovosti (§ 4 zák. č. 254/2004 Sb.) smlouva sjedná bankovní převod
  // a potvrzení o převzetí hotovosti se nepřikládá.
  const cashOverLimit = isCashOverLimit(d.loanAmount);
  const cashHandover = d.transferMethod !== 'transfer' && !cashOverLimit;
  const hasSecurity = d.securityType && d.securityType !== 'none' && d.securityType !== '';
  const hasGuarantor = (!current || hasPremiumClauses) && d.securityType === 'guarantee' && Boolean(d.guarantorName);
  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    // Sekce ZAJIŠTĚNÍ se vykresluje pouze pokud user explicitně zvolil zajištění.
    // Pro nezajištěné zápůjčky by jinak vznikla prázdná sekce s jedinou větou.
    ...(hasSecurity ? [{
      title: 'VI. ZAJIŠTĚNÍ POHLEDÁVKY',
      body: [
        hasGuarantor
          ? `Závazek vydlužitele je zajištěn osobním ručením třetí osoby: ${asText(d.guarantorName)}${d.guarantorId ? `, nar./IČO: ${asText(d.guarantorId)}` : ''}${d.guarantorAddress ? `, bytem: ${asText(d.guarantorAddress)}` : ''}. Ručitel se zavazuje splnit závazek vydlužitele v případě, že tak vydlužitel neučiní (§ 2018 a násl. OZ).`
          : d.securityType === 'guarantee'
          ? 'Závazek vydlužitele je zajištěn osobním ručením třetí osoby; identifikační údaje ručitele a samostatné prohlášení ručitele tvoří přílohu této smlouvy (§ 2018 a násl. OZ).'
          : d.securityType === 'pledge'
          ? d.pledgeDescription
            ? `Závazek vydlužitele je zajištěn zástavním právem k věci: ${asText(d.pledgeDescription)}. Zástavní smlouva je sepsána samostatně (§ 1309 a násl. OZ).`
            : 'Závazek vydlužitele je zajištěn zástavním právem; popis zastavené věci a podmínky zástavy upravuje samostatná zástavní smlouva (§ 1309 a násl. OZ).'
          : d.securityType === 'bill'
          ? 'Závazek vydlužitele je zajištěn vlastní směnkou vystavenou vydlužitelem na věřitele, splatnou ke dni splatnosti zápůjčky; směnka se řídí zákonem směnečným a šekovým (191/1950 Sb.).'
          : '',
        // Akceptační prohlášení ručitele — bez něj je ručitelský závazek bez právního účinku.
        hasGuarantor
          ? 'Ručitel prohlašuje, že se seznámil s obsahem této smlouvy, zejména s výší zápůjčky, úroky, dobou splatnosti, smluvní pokutou a podmínkami ztráty výhody splátek, a tyto podmínky bere na vědomí. Ručitel přijímá ručení a zavazuje se uspokojit pohledávku věřitele včetně příslušenství, nesplní-li ji vydlužitel řádně a včas po písemné výzvě věřitele (§ 2021 OZ).'
          : '',
        // Rozsah ručení — explicitně, aby nedocházelo k nejasnostem ohledně smluvní pokuty.
        hasGuarantor
          ? 'Ručení se vztahuje na jistinu zápůjčky, sjednané úroky, zákonný úrok z prodlení a účelně vynaložené náklady spojené s uplatněním pohledávky. Ručení se nevztahuje na smluvní pokutu, není-li výslovně sjednáno jinak.'
          : '',
        'V případě nesplacení pohledávky je věřitel oprávněn uplatnit zajišťovací prostředky v souladu s platnými právními předpisy, není-li zákonem stanoveno jinak.',
        'Zajištění zůstává v platnosti po celou dobu trvání závazku a zaniká teprve úplným uhrazením pohledávky včetně příslušenství.',
      ].filter(Boolean) as string[],
    }] : []),
    {
      title: `${hasSecurity ? 'VII' : 'VI'}. PŘEDČASNÉ SPLACENÍ, ZRYCHLENÍ SPLATNOSTI A POSTOUPENÍ`,
      body: [
        prepaymentDesc,
        'Bylo-li ujednáno plnění ve splátkách a vydlužitel neuhradí některou splátku řádně a včas, je věřitel oprávněn požadovat zaplacení celé zbývající pohledávky (ztráta výhody splátek), pokud toto právo uplatní nejpozději do splatnosti nejbližší následující splátky (§ 1931 OZ). Věřitel uplatní toto právo písemnou výzvou doručenou vydlužiteli; ve výzvě uvede výši zbývající jistiny, přirostlých úroků a lhůtu k zaplacení.',
        'Při podstatném porušení smlouvy vydlužitelem (§ 2002 OZ), zejména při prodlení s více než dvěma splátkami nebo s jednou splátkou po dobu delší než tři měsíce (§ 2394 OZ) nebo při nepravdivosti prohlášení uvedených v čl. V, je věřitel oprávněn od smlouvy odstoupit; účinky odstoupení nastávají dnem doručení písemného oznámení vydlužiteli.',
        LOAN_ASSIGNMENT_CONSUMER_SAFE,
      ].filter(Boolean) as string[],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato smlouva o zápůjčce (dále jen „smlouva") je uzavírána podle § 2390 a násl. zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů (dále jen „OZ").',
        `Datum uzavření smlouvy: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Věřitel (půjčující): ${asText(d.lenderName)}, nar./IČO: ${asText(d.lenderId, '—')}, bytem/sídlo: ${asText(d.lenderAddress)}`,
        d.lenderEmail ? `E-mail věřitele: ${asText(d.lenderEmail)}` : '',
        `Dlužník (vydlužitel): ${asText(d.borrowerName)}, nar./IČO: ${asText(d.borrowerId, '—')}, bytem/sídlo: ${asText(d.borrowerAddress)}`,
        d.borrowerEmail ? `E-mail dlužníka: ${asText(d.borrowerEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. PŘEDMĚT ZÁPŮJČKY',
      body: [
        `Věřitel přenechává vydlužiteli do vlastnictví peněžní částku ve výši ${formatAmount(d.loanAmount)} Kč${d.loanAmountWords ? ` (slovy: ${d.loanAmountWords})` : ''}.`,
        d.transferMethod === 'transfer'
          ? d.borrowerBankAccount
            ? `Peněžní prostředky budou poukázány bankovním převodem na účet vydlužitele č. ${asText(d.borrowerBankAccount)}, a to do ${asText(d.disbursementDays, '5')} pracovních dnů od podpisu smlouvy.`
            : `Peněžní prostředky budou poukázány bankovním převodem na účet vydlužitele sdělený při podpisu smlouvy, a to do ${asText(d.disbursementDays, '5')} pracovních dnů od podpisu.`
          : cashHandover
            ? 'Peněžní prostředky budou předány vydlužiteli v hotovosti při podpisu smlouvy, o čemž bude sepsána stvrzenka.'
            : 'Peněžní prostředky budou poukázány bankovním převodem na účet vydlužitele sdělený při podpisu smlouvy; zápůjčka přesahuje 270 000 Kč, a nelze ji proto předat v hotovosti (§ 4 zákona č. 254/2004 Sb., o omezení plateb v hotovosti).',
        ...(current ? ['Zápůjčka vzniká skutečným přenecháním prostředků vydlužiteli (§ 2390 OZ). Samotný podpis smlouvy nepotvrzuje převzetí peněz.'] : []),
        `Účel použití zápůjčky: ${asText(d.loanPurpose, 'není omezen — vydlužitel může použít prostředky libovolně')}.`,
        ...(d.legalTemplateVersion !== 1 ? [cashPaymentNotice] : []),
      ],
    },
    {
      title: 'III. ÚROKY A NÁKLADY ZÁPŮJČKY',
      body: [
        interestDesc,
        isInterestBearing
          ? current
            ? installments
              ? 'Úrok za každé řádné měsíční období činí jednu dvanáctinu roční sazby z nesplacené jistiny před splátkou, zaokrouhlenou na celé Kč. Při předčasném splacení se za neúplné období použije skutečný počet dnů a rok o 365 dnech. Úrok se nepřičítá k jistině.'
              : 'Úrok se počítá z nesplacené jistiny od poskytnutí zápůjčky do jejího vrácení podle skutečného počtu dnů a roku o 365 dnech.'
            : `Úroky se počítají z nesplacené jistiny. Roční úroková sazba ${formatCsNumber(d.interestRate)} % odpovídá denní sazbě ${formatCsNumber(Number(d.interestRate) / 365, 4)} %.${d.repaymentType === 'installments' ? ' U pravidelných měsíčních splátek se úrok počítá měsíčně jako 1/12 roční sazby.' : ''}`
          : 'Věřitel nenárokuje žádné poplatky, provize ani jiné odměny v souvislosti s poskytnutím bezúročné zápůjčky.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'IV. SPLÁCENÍ A SPLATNOST',
      body: [
        repaymentDesc,
        d.repaymentType === 'installments' && isInterestBearing
          ? current && deferred
            ? 'Průběžné řádné splátky snižují jistinu. Veškerý přirostlý úrok se uhradí s poslední splátkou.'
            : 'Splátka hrazená řádně a včas se použije nejprve na splatné úroky a poté na jistinu; při prodlení se plnění započte podle § 1932 OZ.'
          : '',
        d.repaymentType === 'installments' && isInterestBearing && !current
          ? 'Výše poslední splátky bude upravena tak, aby odpovídala skutečně nesplacené jistině a přirostlým úrokům ke dni její splatnosti.'
          : '',
        d.bankAccount ? `Platby budou zasílány na bankovní účet věřitele č. ${asText(d.bankAccount)}${d.variableSymbol ? `, VS: ${asText(d.variableSymbol)}` : ''}.` : '',
        d.minLatePenalty && Number(d.minLatePenalty) > 0
          ? `Smluvní pokuta za prodlení se splátkou činí ${formatCsNumber(d.latePenaltyRate ?? '0,05')} % z dlužné částky za každý den prodlení, nejméně však ${formatCsNumber(d.minLatePenalty)} Kč; minimální výše pokuty byla sjednána s ohledem na výši zápůjčky a strany ji považují za přiměřenou.`
          : `Smluvní pokuta za prodlení se splátkou činí ${formatCsNumber(d.latePenaltyRate ?? '0,05')} % z dlužné částky za každý den prodlení.`,
        // Pravidla pro ztrátu výhody splátek a předčasné splacení jsou systematicky
        // v premium sekci VII; v Basic tieru je zde shrnutí ve zjednodušené formě.
        ...(hasPremiumClauses ? [] : [
          'Bylo-li ujednáno plnění ve splátkách a vydlužitel neuhradí některou splátku řádně a včas, je věřitel oprávněn požadovat zaplacení celé zbývající pohledávky, pokud toto právo uplatní nejpozději do splatnosti nejbližší následující splátky (§ 1931 OZ). Věřitel uplatní toto právo písemnou výzvou doručenou vydlužiteli.',
          prepaymentDesc,
        ]),
      ].filter(Boolean) as string[],
    },
    {
      title: 'V. PROHLÁŠENÍ SMLUVNÍCH STRAN',
      body: [
        'Věřitel prohlašuje, že je oprávněn s poskytovanými prostředky disponovat a že na nich nevázne právo třetí osoby, které by bránilo jejich přenechání vydlužiteli.',
        'Smluvní strany prohlašují, že smlouvu uzavírají svobodně, vážně, určitě a nikoli v tísni ani za nápadně nevýhodných podmínek (§ 1796 OZ).',
        'Je-li vydlužitel spotřebitelem, věřitel prohlašuje, že mu tuto zápůjčku neposkytuje v rámci své podnikatelské činnosti ani opakovaně či soustavně jako finanční službu. Tato smlouva není určena pro poskytování spotřebitelského úvěru ve smyslu zákona č. 257/2016 Sb., o spotřebitelském úvěru; v takových případech podléhá činnost dohledu České národní banky a vyžaduje oprávnění podle uvedeného zákona.',
      ],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? (hasSecurity ? 'VIII' : 'VII') : 'VI'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Smlouva se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        disputeClause(d),
        hasGuarantor
          ? 'Smlouva je vyhotovena ve třech stejnopisech; věřitel, vydlužitel i ručitel obdrží po jednom stejnopisu.'
          : 'Smlouva je vyhotovena ve dvou stejnopisech; věřitel a vydlužitel obdrží po jednom stejnopisu.',
        'Změny a doplnění smlouvy jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků.',
        'Neplatnost jednotlivého ustanovení smlouvy nemá vliv na platnost ostatních ustanovení.',
        forceMajeureClause(d.legalTemplateVersion),
      ],
    },
  ];

  sections.push({
    title: `${hasPremiumClauses ? (hasSecurity ? 'IX' : 'VIII') : 'VII'}. PODPISY`,
    body: [],
  });

  // Přílohy — vykreslují se v PDF specializovaným rendererem podle titulu.
  const { hasCompletePages } = resolveTierFeatures(d);
  if (hasCompletePages) {
    // Potvrzení o předání peněz — pouze u hotovostního převodu.
    if (cashHandover) {
      sections.push({
        title: 'PŘÍLOHA Č. 1 – POTVRZENÍ O PŘEDÁNÍ PENĚŽNÍCH PROSTŘEDKŮ',
        body: [],
      });
    }
    // Splátkový kalendář — u úročené zápůjčky se splátkami má reálnou hodnotu.
    const hasSchedule = d.repaymentType === 'installments'
      && Number(d.installmentCount) > 0
      && Number(d.installmentAmount) > 0
      && Number(d.loanAmount) > 0;
    if (hasSchedule) {
      sections.push({
        title: cashHandover
          ? 'PŘÍLOHA Č. 2 – SPLÁTKOVÝ KALENDÁŘ'
          : 'PŘÍLOHA Č. 1 – SPLÁTKOVÝ KALENDÁŘ',
        body: [],
      });
    }
  }

  return sections;
}

// ─────────────────────────────────────────────
//  SMLOUVA O MLČENLIVOSTI (NDA)
// ─────────────────────────────────────────────
const protectedDisclosure = 'Mlčenlivost ani smluvní sankce nebrání splnění zákonné povinnosti, oznámení či uveřejnění za podmínek zákona č. 171/2023 Sb. ani zaměstnanci v nakládání s informacemi o výši a struktuře jeho vlastní mzdy, platu či odměny (§ 346a zákoníku práce).';
const personalDataTerms = 'Zpracovává-li jedna strana osobní údaje pro druhou jako zpracovatel, strany před zahájením zpracování písemně sjednají náležitosti podle čl. 28 GDPR. Zpracovatel hlásí porušení zabezpečení osobních údajů správci bez zbytečného odkladu po zjištění (čl. 33 odst. 2 GDPR). Smluvní lhůty neprodlužují zákonné lhůty.';

function contactProtection(period: string): string {
  return `Během smlouvy a po dobu ${period} po jejím skončení nesmí příjemce využít neveřejné kontakty na zákazníky získané od druhé strany při plnění smlouvy k cílenému oslovování pro vlastní nabídky bez jejího souhlasu. Ujednání neomezuje nezávisle získané kontakty, obecnou reklamu, nábor ani volbu zaměstnavatele.`;
}

function buildNdaContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const ndaType =
    d.ndaType === 'bilateral'
      ? 'oboustranná (obě strany si vzájemně poskytují důvěrné informace)'
      : 'jednostranná (pouze Poskytující strana zpřístupňuje Přijímající straně důvěrné informace)';
  const hasCovenants = hasPremiumClauses && Boolean(d.nonSolicitation || d.nonCompete);

  const penaltyText = d.penaltyAmount
    ? `Za každé jednotlivé prokázané porušení mlčenlivosti je Přijímající strana povinna zaplatit Poskytující straně smluvní pokutu ve výši ${formatAmount(d.penaltyAmount)} Kč. Zaplacení pokuty nezbavuje Přijímající stranu povinnosti nahradit škodu v plném rozsahu.`
    : 'Porušení povinnosti mlčenlivosti zakládá nárok na náhradu prokazatelně způsobené škody dle obecné úpravy občanského zákoníku.';

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    ...(hasCovenants ? [{
      title: d.legalTemplateVersion === 1 ? 'VII. ZVLÁŠTNÍ UJEDNÁNÍ — NON-COMPETE A NON-SOLICITATION' : 'VII. ZVLÁŠTNÍ UJEDNÁNÍ',
      body: [
        d.nonSolicitation
          ? d.legalTemplateVersion !== 1 ? contactProtection(asText(d.nonSolicitationPeriod, '12 měsíců'))
          : `Po dobu platnosti smlouvy a ${asText(d.nonSolicitationPeriod, '12 měsíců')} po jejím skončení se Přijímající strana zavazuje nepřetahovat zaměstnance, klíčové obchodní partnery ani zákazníky Poskytující strany.`
          : '',
        d.nonCompete
          ? `Po dobu platnosti smlouvy a ${asText(d.nonCompetePeriod, '12 měsíců')} po jejím skončení se Přijímající strana zavazuje nevyvíjet přímou konkurenční činnost vůči Poskytující straně v oblasti: ${asText(d.nonCompeteScope, 'neuvedeno')}, na území: ${asText(d.nonCompeteTerritory, 'České republiky')}.${d.legalTemplateVersion === 1 ? '' : ' Zákaz se uplatní pouze v rozsahu potřebném k ochraně oprávněných zájmů Poskytující strany a zanikne nejpozději po pěti letech od účinnosti doložky (§ 2975 OZ).' }`
          : '',
      ].filter(Boolean) as string[],
    }] : []),
    {
      title: `${hasCovenants ? 'VIII' : 'VII'}. AUDIT A KONTROLA NAKLÁDÁNÍ S INFORMACEMI`,
      body: [
        'Poskytující strana je oprávněna provést audit způsobu uložení a zpracování důvěrných informací u Přijímající strany, a to nejvýše jednou za 12 měsíců po předchozím písemném oznámení s předstihem minimálně 5 pracovních dnů. Náklady auditu nese Poskytující strana; je-li auditem zjištěno porušení smlouvy, nese náklady auditu Přijímající strana.',
        'Přijímající strana je povinna vést evidenci osob, které mají přístup k důvěrným informacím (jméno, role, datum udělení a odebrání přístupu), a tuto evidenci na žádost Poskytující strany do 5 pracovních dnů předložit.',
        'Přijímající strana je povinna bez zbytečného odkladu, nejpozději do 72 hodin od zjištění, písemně oznámit Poskytující straně jakýkoli bezpečnostní incident nebo důvodné podezření z úniku důvěrných informací a poskytnout součinnost při řešení následků.',
      ],
    },
    {
      title: `${hasCovenants ? 'IX' : 'VIII'}. TECHNICKÁ A ORGANIZAČNÍ OPATŘENÍ K OCHRANĚ INFORMACÍ`,
      body: [
        `Přijímající strana je povinna zavést a udržovat přiměřená technická a organizační opatření k ochraně důvěrných informací, zejména: (a) šifrování důvěrných dat v klidu i při přenosu (TLS/HTTPS, šifrování úložišť), (b) vícefaktorové ověřování pro přístupy k systémům obsahujícím důvěrné informace, (c) segregaci přístupů podle principu nejnižšího nezbytného oprávnění, (d) průběžnou aktualizaci bezpečnostních záplat a antimalware ochranu.`,
        `Mezi zvláště chráněné kategorie informací patří zejména: ${asText(d.specialInfoCategories, 'obchodní tajemství, know-how, zdrojové kódy, databáze zákazníků, obchodní plány, finanční výsledky, technické výkresy a specifikace')}. Pro tyto kategorie zavede Přijímající strana zvýšenou úroveň ochrany, včetně logování přístupů s minimální dobou uchování záznamů 12 měsíců.`,
        'Přijímající strana zajistí, aby všechny osoby, které mají přístup k důvěrným informacím, byly písemně vázány mlčenlivostí v rozsahu nejméně odpovídajícím této smlouvě.',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato smlouva o mlčenlivosti a ochraně důvěrných informací (dále jen „NDA" nebo „smlouva") je uzavírána podle § 1724 a násl. zákona č. 89/2012 Sb., občanský zákoník, a § 504 OZ (obchodní tajemství).',
        `Typ NDA: ${ndaType}.`,
        ...(d.ndaType === 'bilateral'
          ? ['Každá ze stran je ve vztahu k informacím, které zpřístupní, Poskytující stranou a ve vztahu k informacím, které obdrží, Přijímající stranou. Veškerá práva a povinnosti Poskytující a Přijímající strany podle této smlouvy, včetně smluvní pokuty, platí pro obě strany vzájemně.']
          : []),
        `Datum uzavření smlouvy: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Poskytující strana: ${asText(d.disclosingName)}, IČO/nar.: ${asText(d.disclosingId, '—')}, adresa: ${asText(d.disclosingAddress)}`,
        d.disclosingEmail ? `E-mail: ${asText(d.disclosingEmail)}` : '',
        `Přijímající strana: ${asText(d.receivingName)}, IČO/nar.: ${asText(d.receivingId, '—')}, adresa: ${asText(d.receivingAddress)}`,
        d.receivingEmail ? `E-mail: ${asText(d.receivingEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. DEFINICE DŮVĚRNÝCH INFORMACÍ',
      body: [
        `„Důvěrnými informacemi" se pro účely této smlouvy rozumí veškeré informace, data, dokumenty a materiály označené jako důvěrné nebo jejichž povaha jejich důvěrnost zjevně zakládá, zejména: ${asText(d.confidentialInfoDesc, 'obchodní plány, finanční informace, databáze, know-how, technické specifikace, zdrojové kódy, zákaznické seznamy, výsledky výzkumu a vývoje, marketingové strategie')}.`,
        `Účel zpřístupnění informací: ${asText(d.purposeOfDisclosure, 'neuvedeno')}`,
        ...(d.legalTemplateVersion === 1 ? [] : [protectedDisclosure, personalDataTerms]),
        'Za důvěrné se nepovažují informace, které: (a) jsou nebo se stanou veřejně dostupnými bez zavinění Přijímající strany; (b) Přijímající strana prokazatelně znala před jejich zpřístupněním; (c) Přijímající strana obdržela od třetí strany, která nebyla vázána povinností mlčenlivosti; (d) musí být zveřejněny na základě závazného právního předpisu nebo rozhodnutí soudu.',
      ],
    },
    {
      title: 'III. POVINNOSTI PŘIJÍMAJÍCÍ STRANY',
      body: [
        'Přijímající strana se zavazuje:',
        'a) zachovat přísnou mlčenlivost o všech důvěrných informacích a neprozradit je žádné třetí osobě bez předchozího písemného souhlasu Poskytující strany;',
        'b) použít důvěrné informace výhradně pro účel stanovený touto smlouvou;',
        'c) omezit přístup k důvěrným informacím jen na ty zaměstnance a spolupracovníky, kteří je nezbytně potřebují pro plnění stanoveného účelu, a zajistit, aby byli vázáni stejnou povinností mlčenlivosti;',
        'd) chránit důvěrné informace přinejmenším se stejnou mírou péče, s jakou chrání vlastní citlivé informace, minimálně však s péčí řádného hospodáře;',
        'e) nepořizovat kopie ani výpisy z důvěrných informací nad rozsah nezbytně nutný pro stanovený účel;',
        'f) neprovádět zpětnou analýzu (reverse engineering), dekompilaci ani jiné technické metody extrakce důvěrných informací z předaných produktů, softwaru nebo materiálů;',
        'g) nevkládat důvěrné informace do systémů umělé inteligence, jazykových modelů ani jiných automatizovaných systémů třetích stran, u nichž nelze zaručit ochranu zpracovávaných dat.',
      ],
    },
    {
      title: 'IV. DOBA TRVÁNÍ A PLATNOST MLČENLIVOSTI',
      body: [
        `Tato smlouva nabývá účinnosti dnem podpisu a je sjednána na dobu ${asText(d.ndaDuration, '3 let')}.`,
        `Povinnost mlčenlivosti trvá ${asText(d.confidentialityAfterTermination, '5 let')} po skončení platnosti smlouvy nebo po ukončení spolupráce stran.`,
      ],
    },
    {
      title: 'V. SANKCE ZA PORUŠENÍ SMLOUVY',
      body: [penaltyText],
    },
    {
      title: 'VI. ZVLÁŠTNÍ UJEDNÁNÍ',
      body: [
        'Po skončení platnosti smlouvy nebo na písemnou výzvu Poskytující strany je Přijímající strana povinna neprodleně vrátit nebo nevratně zničit veškeré důvěrné informace, jejich kopie a nosiče, které je obsahují (dokumenty, USB, e-mailové přílohy), a písemně potvrdit provedení.',
        ...(d.legalTemplateVersion === 1 ? [] : ['Povinnost zničení nebo vrácení se nevztahuje na zákonem vyžadovanou archivaci. Uchované informace zůstanou chráněny a nesmí se použít k jinému účelu.']),
        'Smlouva neomezuje Poskytující stranu v uzavírání podobných smluv s dalšími subjekty.',
      ],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? (hasCovenants ? 'X' : 'IX') : 'VII'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Smlouva se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        disputeClause(d),
        'Tato smlouva představuje úplné ujednání o jejím předmětu a nahrazuje veškerá předchozí ujednání, prohlášení a přísliby týkající se důvěrných informací a jejich ochrany.',
        'Smlouva je vyhotovena ve dvou stejnopisech; Poskytující strana a Přijímající strana obdrží po jednom stejnopisu.',
        'Změny jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků.',
        'Je-li jakékoli ustanovení smlouvy neplatné nebo nevymahatelné, ostatní ustanovení zůstávají v plné platnosti a účinnosti.',
        forceMajeureClause(d.legalTemplateVersion),
      ],
    },
  ];

  sections.push({
    title: `${hasPremiumClauses ? (hasCovenants ? 'XI' : 'X') : 'VIII'}. PODPISY`,
    body: [],
  });

  return sections;
}

// ─────────────────────────────────────────────
//  KUPNÍ SMLOUVA (OBECNÁ)
// ─────────────────────────────────────────────
function buildGeneralSaleContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const subjectDesc = (() => {
    if (d.itemType === 'car') {
      const parts = [
        `motorové vozidlo tovární značky ${asText(d.carMake)}${d.carModel ? ` ${asText(d.carModel)}` : ''}`.trim(),
        d.carVIN ? `VIN: ${asText(d.carVIN)}` : '',
        d.carPlate ? `SPZ: ${asText(d.carPlate)}` : '',
        d.carYear ? `rok výroby: ${asText(d.carYear)}` : '',
        d.carMileage ? `stav tachometru: ${asText(d.carMileage)} km` : '',
      ].filter(Boolean);
      return parts.join(', ');
    }
    if (d.itemType === 'electronics') {
      const parts = [
        `elektronické zařízení: ${asText(d.itemDescription)}`,
        d.serialNumber ? `výrobní číslo / sériové číslo: ${asText(d.serialNumber)}` : '',
      ].filter(Boolean);
      return parts.join(', ');
    }
    return `${asText(d.itemDescription, 'movitá věc specifikovaná dle dohody smluvních stran')}`;
  })();

  const defectsClause = d.knownDefects
    ? `Prodávající upozornil kupujícího na tyto jemu známé vady předmětu prodeje: ${asText(d.knownDefects)}. Kupující tyto vady bere na vědomí a kupní cena je s ohledem na ně sjednána.`
    : 'Prodávající prohlašuje, že mu nejsou známy žádné skryté vady předmětu prodeje nad rámec běžného opotřebení.';

  const paymentDesc =
    d.paymentMethod === 'transfer'
      ? d.sellerBankAccount
        ? `Kupní cena bude uhrazena bankovním převodem na účet prodávajícího č. ${asText(d.sellerBankAccount)}${d.variableSymbol ? `, VS: ${asText(d.variableSymbol)}` : ''}, a to do ${asText(d.paymentDays, '5')} pracovních dnů od podpisu smlouvy.`
        : `Kupní cena bude uhrazena bankovním převodem na účet prodávajícího sdělený při podpisu smlouvy, a to do ${asText(d.paymentDays, '5')} pracovních dnů od podpisu smlouvy.`
      : d.paymentMethod === 'escrow'
      ? `Kupní cena bude uhrazena prostřednictvím advokátní/notářské úschovy. Podmínky úschovy jsou sjednány samostatně.`
      : isCashOverLimit(d.price, d.currency)
      ? 'Kupní cena bude uhrazena bezhotovostním převodem na účet prodávajícího sdělený při podpisu smlouvy; přesahuje 270 000 Kč, a nelze ji proto uhradit v hotovosti (§ 4 zákona č. 254/2004 Sb., o omezení plateb v hotovosti).'
      : isCzk(d.currency)
      ? 'Kupní cena bude uhrazena v hotovosti při předání předmětu prodeje.'
      : 'Kupní cena bude uhrazena v hotovosti při předání předmětu prodeje. Přesahuje-li po přepočtu kurzem České národní banky 270 000 Kč, bude uhrazena bezhotovostním převodem na účet prodávajícího (§ 4 zákona č. 254/2004 Sb., o omezení plateb v hotovosti).';

  const warrantyMonths = Number(d.warrantyMonths) > 0 ? Number(d.warrantyMonths) : 0;
  const warrantyClause = warrantyMonths > 0
    ? `Prodávající poskytuje kupujícímu smluvní záruku za jakost v délce ${pluralMonths(warrantyMonths)} ode dne předání, nad rámec zákonných práv z vadného plnění (§ 2113 OZ). V záruční době odpovídá prodávající za to, že předmět prodeje bude mít vlastnosti sjednané touto smlouvou.`
    : d.buyerType === 'business'
    ? 'Na předmět prodeje se ve vztazích mezi podnikateli uplatní obecná úprava práv z vadného plnění podle § 2099 a násl. OZ; kupující je povinen věc prohlédnout co nejdříve po přechodu nebezpečí škody a zjištěné vady vytknout bez zbytečného odkladu.'
    : d.legalTemplateVersion === 1
    ? 'Je-li prodávající podnikatelem a kupující spotřebitelem, použije se vedle obecné úpravy i zvláštní úprava spotřebitelské koupě; kupující může vytknout vadu, která se projeví do dvou let od převzetí věci (§ 2165 OZ). U smluv uzavřených od 1. 1. 2027 činí tato doba po odstranění vady opravou tři roky (§ 2165 odst. 4 OZ).'
    : consumerSaleDefects;

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    {
      title: warrantyMonths > 0 ? 'VI. ROZŠÍŘENÁ ZÁRUKA A REKLAMAČNÍ ŘÍZENÍ' : 'VI. PRÁVA Z VADNÉHO PLNĚNÍ A REKLAMAČNÍ ŘÍZENÍ',
      body: [
        ...(warrantyMonths > 0 ? [
          'Záruka za jakost podle čl. V znamená, že předmět prodeje si po záruční dobu při obvyklém použití zachová vlastnosti sjednané smlouvou a obvyklé pro daný typ věci. Vadu, na kterou se záruka vztahuje, prodávající bezplatně odstraní opravou nebo výměnou věci. Záruka se nevztahuje na běžné opotřebení, na vady uvedené v této smlouvě a na poškození způsobené po předání.',
          ...(d.legalTemplateVersion === 1 ? ['Je-li prodávající podnikatelem a kupující spotřebitelem, vydá mu prodávající nejpozději při převzetí věci záruční list v textové podobě (§ 2174a OZ). Zákonné právo kupujícího na bezplatnou nápravu vůči prodávajícímu není zárukou dotčeno.'] : []),
        ] : []),
        'Práva kupujícího z vadného plnění se řídí § 2106 a § 2107 OZ; je-li prodávající podnikatelem a kupující spotřebitelem, použijí se § 2169 až 2172 OZ (oprava nebo nová věc podle volby kupujícího, ve stanovených případech sleva nebo odstoupení od smlouvy).',
        'Kupující uplatní reklamaci u prodávajícího; doporučuje se písemná forma. Prodávající reklamaci vyřídí nejpozději do 30 dnů od jejího uplatnění a o výsledku kupujícího informuje. Je-li prodávající podnikatelem a kupující spotřebitelem, vydá mu o uplatnění reklamace písemné potvrzení.',
      ],
    },
    {
      title: 'VII. PROHLÁŠENÍ O VLASTNICTVÍ A BEZDLUHOVOSTI',
      body: [
        'Prodávající prohlašuje, že:',
        'a) je výhradním vlastníkem prodávaného předmětu a je oprávněn s ním nakládat,',
        'b) předmět prodeje není zatížen zástavním právem, věcným břemenem, leasingem ani jinými právy třetích osob, pokud není výslovně uvedeno jinak,',
        'c) na předmět prodeje neváže žádné soudní rozhodnutí, exekuční příkaz ani jiné omezení dispozičních práv,',
        d.itemType === 'car' ? 'd) vozidlo není předmětem leasingové ani úvěrové smlouvy a není vedeno jako odcizené vozidlo v evidenci Policie ČR.' : 'd) předmět prodeje nepochází z trestné činnosti.',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato kupní smlouva (dále jen „smlouva") je uzavírána podle § 2079 a násl. zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů (dále jen „OZ").',
        `Datum uzavření smlouvy: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Prodávající: ${asText(d.sellerName)}, nar./IČO: ${asText(d.sellerId, '—')}, bytem/sídlo: ${asText(d.sellerAddress)}`,
        d.sellerEmail ? `E-mail prodávajícího: ${asText(d.sellerEmail)}` : '',
        d.sellerPhone ? `Telefon prodávajícího: ${asText(d.sellerPhone)}` : '',
        `Kupující: ${asText(d.buyerName)}, nar./IČO: ${asText(d.buyerId, '—')}, bytem/sídlo: ${asText(d.buyerAddress)}`,
        d.buyerEmail ? `E-mail kupujícího: ${asText(d.buyerEmail)}` : '',
        d.buyerPhone ? `Telefon kupujícího: ${asText(d.buyerPhone)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. PŘEDMĚT KUPNÍ SMLOUVY',
      body: [
        `Prodávající se touto smlouvou zavazuje převést na kupujícího vlastnické právo k: ${subjectDesc}.`,
        d.itemCondition ? `Stav předmětu prodeje: ${asText(d.itemCondition)}.` : '',
        'Prodávající prohlašuje, že je oprávněn předmět prodeje převést a že na něm neváznou práva třetích osob, zástavní právo, věcné břemeno ani jiné omezení dispozice, o němž by prodávající věděl.',
        `Kupující se zavazuje předmět koupit a zaplatit za něj kupní cenu.`,
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. KUPNÍ CENA A ZPŮSOB ÚHRADY',
      body: [
        `Kupní cena je sjednána dohodou smluvních stran ve výši ${formatAmount(d.price)} ${asText(d.currency, 'Kč')}${d.priceWords ? ` (slovy: ${asText(d.priceWords)})` : ''}.`,
        paymentDesc,
        ...(d.legalTemplateVersion !== 1 && d.paymentMethod !== 'transfer' && d.paymentMethod !== 'escrow' && !isCashOverLimit(d.price, d.currency)
          ? [cashPaymentLimits] : []),
        'Vlastnické právo k předmětu prodeje přechází na kupujícího okamžikem úplného zaplacení kupní ceny, není-li dohodnuto jinak.',
      ],
    },
    {
      title: 'IV. PŘEDÁNÍ PŘEDMĚTU PRODEJE',
      body: [
        d.handoverDate
          ? `Prodávající se zavazuje předat předmět prodeje kupujícímu dne ${formatDate(d.handoverDate)} na adrese: ${asText(d.handoverPlace, 'neuvedeno')}.`
          : `Předání předmětu prodeje proběhne dohodnutým způsobem po úhradě kupní ceny.`,
        'O předání bude sepsán předávací protokol podepsaný oběma smluvními stranami.',
        ...(d.itemType === 'car' && d.legalTemplateVersion !== 1
          ? ['U vozidla zapsaného v registru silničních vozidel strany požádají o zápis změny vlastníka do 10 pracovních dnů od převodu vlastnického práva (§ 8 odst. 2 zákona č. 56/2001 Sb.). Zajistí nepřerušené povinné ručení.'] : []),
        d.itemType === 'car'
          ? 'Prodávající předá kupujícímu: osvědčení o registraci vozidla, technický průkaz (byl-li vydán), servisní knihu (je-li k dispozici) a veškeré klíče.'
          : 'Prodávající předá kupujícímu veškerou dokumentaci a příslušenství náležející k předmětu prodeje.',
      ],
    },
    {
      title: 'V. PROHLÍDKA, PŘIJETÍ A ODPOVĚDNOST ZA VADY',
      body: [
        d.itemType === 'car'
          ? 'Kupující prohlašuje, že před podpisem smlouvy měl možnost vozidlo prohlédnout a případně nechat posoudit znalcem nebo autorizovaným servisem. Kupující nemá práva z vady, kterou musel s vynaložením obvyklé pozornosti poznat již při uzavření smlouvy, ledaže ho prodávající výslovně ujistil, že věc je bez vad, nebo vadu lstivě zastřel (§ 2103 OZ). Je-li prodávající podnikatelem a kupující spotřebitelem, nejsou tím dotčena jeho práva podle § 2158 a násl. OZ.'
          : 'Kupující prohlašuje, že před podpisem smlouvy měl možnost předmět prodeje prohlédnout. Kupující nemá práva z vady, kterou musel s vynaložením obvyklé pozornosti poznat již při uzavření smlouvy, ledaže ho prodávající výslovně ujistil, že věc je bez vad, nebo vadu lstivě zastřel (§ 2103 OZ). Je-li prodávající podnikatelem a kupující spotřebitelem, nejsou tím dotčena jeho práva podle § 2158 a násl. OZ.',
        'Mimo spotřebitelskou koupi je kupující povinen předmět při převzetí zkontrolovat a zjevné vady oznámit prodávajícímu bez zbytečného odkladu (§ 2104 a § 2112 OZ). U spotřebitelské koupě se použijí zvláštní pravidla § 2158 a násl. OZ.',
        defectsClause,
        warrantyClause,
        ...(d.legalTemplateVersion !== 1 && d.buyerType !== 'business' && warrantyMonths > 0
          ? [consumerSaleDefects, consumerWarrantyCertificate] : []),
      ],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? 'VIII' : 'VI'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Smlouva se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        disputeClause(d),
        'Smlouva je vyhotovena ve dvou stejnopisech; prodávající a kupující obdrží po jednom stejnopisu.',
        'Jakékoli změny jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků.',
        'Neplatnost jednotlivého ustanovení smlouvy nemá vliv na platnost ostatních ustanovení.',
        forceMajeureClause(d.legalTemplateVersion),
      ],
    },
  ];

  sections.push({ title: `${hasPremiumClauses ? 'IX' : 'VII'}. PODPISY`, body: [] });
  return sections;
}

// ─────────────────────────────────────────────
//  PRACOVNÍ SMLOUVA
// ─────────────────────────────────────────────
function buildEmploymentContractSections(input: StoredContractData): ContractSection[] {
  const reviewed = usesReviewedLaborTerms(input.laborTermsVersion);
  // Match checkout when the caller supplied pay without an explicit unit.
  const d = reviewed && !input.salaryType
    ? { ...input, salaryType: input.salary ? 'monthly' : 'hourly' }
    : input;
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const isEmployerStart = d.packageKey === 'employer_start';
  const requestedNoticeMonths = Number(d.noticePeriod || 2);
  const effectiveNoticeMonths = Number.isFinite(requestedNoticeMonths)
    ? Math.max(2, requestedNoticeMonths)
    : 2;
  // Vedoucí zaměstnanec se určuje podle § 11 ZP (oprávnění řídit podřízené), ne podle názvu pozice.
  const leadershipRole = Boolean(d.isManager || d.isExecutive || d.isLeader);
  // § 35 zákoníku práce ve znění novely č. 120/2025 Sb. (flexinovela, účinnost 1. 6. 2025):
  // max. zkušební doba 4 měsíce / 8 měsíců u vedoucího zaměstnance.
  // U pracovního poměru na dobu určitou zároveň max. 1/2 sjednané doby trvání (§ 35 odst. 3 ZP).
  const effectiveTrialMonths = getEffectiveTrialPeriodMonths({ ...d, isManager: leadershipRole });

  const trialPeriodClause = effectiveTrialMonths > 0
    ? `Sjednává se zkušební doba v délce ${pluralMonths(effectiveTrialMonths)} ode dne vzniku pracovního poměru (§ 35 ZP ve znění novely č. 120/2025 Sb.). U pracovního poměru sjednaného na dobu určitou nesmí zkušební doba přesáhnout polovinu sjednané doby jeho trvání. Ve zkušební době mohou zaměstnavatel i zaměstnanec pracovní poměr písemně zrušit z jakéhokoli důvodu nebo bez uvedení důvodu; zaměstnavatel tak nesmí učinit v prvních 14 kalendářních dnech trvání dočasné pracovní neschopnosti nebo karantény zaměstnance (§ 66 ZP).`
    : 'Zkušební doba se nesjednává.';

  const durationClause = d.employmentType === 'fixed'
    ? `na dobu určitou do ${formatDate(d.endDate, 'neuvedeno')} (§ 39 ZP)`
    : 'na dobu neurčitou';

  const paymentMethod = isEmployerStart && asText(d.payMethod, '').trim()
    ? asText(d.payMethod).trim().replace(/\.$/, '')
    : 'převodem na platební účet určený zaměstnancem';
  const payDateNote = reviewed
    ? `Mzda je splatná po vykonání práce, nejpozději v následujícím kalendářním měsíci (§ 141 ZP). Výplatní termín je ${asText(d.payDay, '15')}. den následujícího kalendářního měsíce. Pokud tento den v měsíci není, platí jeho poslední den. Způsob a místo výplaty: ${paymentMethod}. Zákonná pravidla včetně výplaty v hotovosti podle § 142 ZP zůstávají zachována.`
    : `Mzda je splatná v pravidelném výplatním termínu, tj. ${asText(d.payDay, '15')}. dne kalendářního měsíce následujícího po měsíci, za který mzda náleží, a to bezhotovostním převodem na bankovní účet zaměstnance.`;
  const salaryDesc = d.salaryType === 'monthly'
    ? `Zaměstnanci náleží měsíční mzda ve výši ${formatAmount(d.salary)} Kč hrubého. ${payDateNote}`
    : `Zaměstnanci náleží hodinová mzda ve výši ${formatAmount(d.hourlyRate)} Kč/hod. hrubého. ${payDateNote}`;

  const workTimeClause = reviewed
    ? `Sjednaná týdenní pracovní doba činí ${asText(d.workHours, '40')} hodin. Rozvrh pracovní doby: ${asText(d.workSchedule, 'podle písemného rozvrhu zaměstnavatele v souladu s § 84 ZP')}.`
    : d.workHours
    ? `Sjednaná týdenní pracovní doba činí ${asText(d.workHours)} hodin. Rozvrh pracovní doby: ${asText(d.workSchedule, 'pondělí–pátek, 8:00–17:00')}.`
    : `Týdenní pracovní doba je stanovena v délce 40 hodin (§ 79 ZP). Rozvrh pracovní doby: pondělí–pátek, 8:00–17:00.`;

  const remoteWorkValue = String(d.remoteWork ?? '');
  const usesRemoteWork = Boolean(remoteWorkValue)
    && !['remote_none', 'není povoleno'].includes(remoteWorkValue);

  const remoteCostClause = (() => {
    switch (d.remoteWorkCostMode) {
      case 'actual':
        return 'Zaměstnavatel nahradí zaměstnanci prokázané náklady vzniklé v souvislosti s výkonem práce na dálku podle § 190a odst. 1 písm. a) ZP, a to v nejbližším pravidelném výplatním termínu po jejich řádném doložení.';
      case 'flat_rate':
        return 'Za každou započatou hodinu práce na dálku náleží zaměstnanci paušální náhrada nákladů ve výši stanovené aktuální vyhláškou MPSV podle § 190a odst. 3 až 6 ZP, není-li zaměstnavatelem písemně stanovena vyšší částka.';
      case 'none':
        return 'Smluvní strany si předem písemně sjednávají, že zaměstnanci náhrady nákladů v souvislosti s výkonem práce na dálku nepřísluší (§ 190a odst. 2 ZP). Tím nejsou dotčeny náhrady za opotřebení vlastního vybavení, jsou-li samostatně sjednány podle § 190 ZP.';
      default:
        return 'Náhrady nákladů při práci na dálku se řídí § 190a ZP a písemným ujednáním smluvních stran.';
    }
  })();

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    // Sekce KONKURENČNÍ DOLOŽKA se vykresluje pouze pokud ji strany sjednaly.
    // Jinak by v premium tieru byla prázdná sekce s jednou větou „nesjednává se".
    ...(d.nonCompete ? [{
      title: 'VIII. KONKURENČNÍ DOLOŽKA',
      body: [
        ...(reviewed ? ['Tato doložka se sjednává jen tehdy, lze-li ji po zaměstnanci spravedlivě požadovat vzhledem k získaným informacím, poznatkům a postupům, jejichž využití by mohlo zaměstnavateli závažně ztížit činnost. Na zaměstnance uvedené v § 311 ZP se nevztahuje (§ 310 odst. 2 ZP).'] : []),
        `Zaměstnanec se zavazuje, že po dobu ${asText(d.nonCompetePeriod, '12')} měsíců od skončení pracovního poměru nebude vykonávat výdělečnou činnost, která by byla shodná s předmětem podnikání zaměstnavatele nebo která by měla vůči zaměstnavateli soutěžní povahu (§ 310 ZP).`,
        'Za dodržení tohoto závazku náleží zaměstnanci peněžité vyrovnání ve výši alespoň poloviny průměrného měsíčního výdělku za každý měsíc plnění závazku. Vyrovnání je splatné měsíčně pozadu, vždy do 15. dne kalendářního měsíce následujícího po měsíci, za který náleží.',
        'Konkurenční doložka je vymezena předmětem činnosti a dobou podle předchozích odstavců. Zaměstnavatel může od konkurenční doložky písemně odstoupit pouze po dobu trvání pracovního poměru zaměstnance (§ 310 odst. 4 a 6 ZP).',
        'Při porušení konkurenční doložky je zaměstnanec povinen vrátit obdržené peněžité vyrovnání připadající na měsíce, ve kterých závazek nedodržel; tím není dotčen nárok zaměstnavatele na náhradu prokazatelně vzniklé škody.',
      ],
    }] : []),
    {
      title: `${d.nonCompete ? 'IX' : 'VIII'}. MLČENLIVOST A OCHRANA OBCHODNÍHO TAJEMSTVÍ`,
      body: [
        'Zaměstnanec je povinen zachovávat mlčenlivost o všech skutečnostech, o nichž se dozvěděl v souvislosti s výkonem svého zaměstnání a které jsou označeny jako důvěrné nebo jejichž povaha jejich důvěrnost zjevně zakládá.',
        'Povinnost mlčenlivosti trvá po dobu trvání pracovního poměru a dále po dobu 3 let po jeho skončení.',
        'Za škodu způsobenou zaměstnancem porušením povinnosti mlčenlivosti odpovídá zaměstnanec v rozsahu stanoveném § 257 ZP. Byla-li škoda způsobena úmyslně, v opilosti nebo po zneužití jiných návykových látek, neplatí omezení výše náhrady na čtyřapůlnásobek průměrného měsíčního výdělku (§ 257 odst. 2 ZP); u škody způsobené úmyslně může zaměstnavatel požadovat i náhradu ušlého zisku (§ 257 odst. 3 ZP). Poznámka: smluvní pokuta k tíži zaměstnance se v pracovněprávním vztahu nesjednává (§ 346d ZP).',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato pracovní smlouva (dále jen „smlouva") je uzavírána podle § 34 a násl. zákona č. 262/2006 Sb., zákoník práce, ve znění pozdějších předpisů (dále jen „ZP").',
        `Datum uzavření smlouvy: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Zaměstnavatel: ${asText(d.employerName)}, IČO: ${asText(d.employerIco, '—')}, sídlo: ${asText(d.employerAddress)}`,
        d.employerEmail ? `E-mail zaměstnavatele: ${asText(d.employerEmail)}` : '',
        `Zaměstnanec: ${asText(d.employeeName)}, nar.: ${asText(d.employeeBirth, '—')}, bytem: ${asText(d.employeeAddress)}`,
        d.employeeEmail ? `E-mail zaměstnance: ${asText(d.employeeEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. DRUH A MÍSTO VÝKONU PRÁCE',
      body: [
        `Druh práce (pracovní pozice): ${asText(d.jobTitle, 'neuvedeno')}`,
        `Popis pracovní náplně: ${asText(d.jobDescription, 'dle aktuálního popisu pracovního místa')}`,
        `Místo výkonu práce: ${asText(d.workPlace, 'neuvedeno')}`,
        d.remoteWork
          ? `Možnost práce na dálku (home office): ${asText(formatRemoteWorkForContract(String(d.remoteWork), 'cs'))}`
          : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. VZNIK PRACOVNÍHO POMĚRU A TRVÁNÍ',
      body: [
        `Pracovní poměr vzniká dnem nástupu do práce: ${formatDate(d.startDate, 'neuvedeno')}`,
        `Pracovní poměr se sjednává ${durationClause}.`,
        trialPeriodClause,
      ],
    },
    {
      title: 'IV. PRACOVNÍ DOBA',
      body: [
        workTimeClause,
        `Přestávka na jídlo a oddech: ${asText(d.breakMinutes, '30')} minut dle § 88 ZP.`,
        `Dovolená: Zaměstnanci náleží dovolená v délce ${asText(d.vacationWeeks, '4')} týdnů za kalendářní rok dle § 212 ZP.`,
      ],
    },
    {
      title: 'V. MZDA A ODMĚŇOVÁNÍ',
      body: [
        salaryDesc,
        d.laborTermsVersion !== LEGACY_LABOR_TERMS_VERSION
          ? 'Pokud mzda za vykonanou práci nedosáhne minimální mzdy platné v příslušném období, poskytne zaměstnavatel zaměstnanci doplatek podle § 111 zákoníku práce.'
          : '',
        d.bonusDesc ? `Zaměstnanci mohou být přiznány pohyblivé složky mzdy (prémie/bonusy): ${asText(d.bonusDesc)}.` : '',
        'Zaměstnavatel je povinen zaměstnanci poskytnout při výplatě písemný doklad (výplatní pásku) s údaji o jednotlivých složkách mzdy a provedených srážkách.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'VI. PRÁVA A POVINNOSTI ZAMĚSTNANCE',
      body: [
        'Zaměstnanec je povinen:',
        'a) osobně vykonávat práce podle pracovní smlouvy a dodržovat pracovní dobu,',
        'b) dodržovat předpisy BOZP, pracovní řád zaměstnavatele a absolvovat zákonem vyžadovaná školení BOZP (§ 103 ZP); zaměstnavatel je povinen tato školení zajistit na svůj náklad,',
        'c) oznamovat zaměstnavateli překážky v práci (nemoc, ošetřování) bez zbytečného odkladu,',
        'd) zachovávat mlčenlivost o informacích označených jako důvěrné,',
        'e) chránit majetek zaměstnavatele a nepožívat alkohol ani jiné návykové látky na pracovišti.',
        ...(reviewed ? ['Žádné ujednání o mlčenlivosti neomezuje zaměstnance v nakládání s informacemi o výši a struktuře jeho vlastní mzdy (§ 346a ZP) ani v zákonem chráněných oznámeních.'] : []),
      ],
    },
    {
      title: 'VII. SKONČENÍ PRACOVNÍHO POMĚRU',
      body: [
        'Pracovní poměr může být ukončen: dohodou, výpovědí, okamžitým zrušením, zrušením ve zkušební době, byla-li sjednána, nebo uplynutím sjednané doby u pracovního poměru na dobu určitou (§ 48 ZP).',
        `Výpovědní doba činí ${pluralMonths(effectiveNoticeMonths)} a začíná dnem doručení výpovědi druhé straně; končí dnem, který se číslem shoduje s tímto dnem, případně posledním dnem měsíce (§ 51 ZP). U výpovědi dané zaměstnavatelem z důvodů podle § 52 písm. f) až h) ZP činí nejméně jeden měsíc. Prodloužit výpovědní dobu nebo změnit její běh lze jen písemnou dohodou, a to stejně pro zaměstnavatele i zaměstnance; to neplatí pro výpověď podle § 52 písm. f) až h) ZP (§ 51 odst. 3 ZP).`,
        'Výpověď ze strany zaměstnavatele musí být odůvodněna (§ 52 ZP). Výpověď ze strany zaměstnance může být dána z jakéhokoli důvodu nebo bez uvedení důvodu.',
      ],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? (d.nonCompete ? 'X' : 'IX') : 'VIII'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Pracovní smlouva se řídí zákonem č. 262/2006 Sb., zákoník práce, ve znění pozdějších předpisů, a subsidiárně zákonem č. 89/2012 Sb., občanský zákoník.',
        'Pracovní smlouva musí být písemná a každá smluvní strana musí obdržet jedno vyhotovení (§ 34 odst. 2 a 5 ZP). Strany ji uzavírají nejpozději v den sjednaného nástupu do práce.',
        disputeClause(d, true),
        'Smlouva je vyhotovena ve dvou stejnopisech; zaměstnavatel a zaměstnanec obdrží po jednom stejnopisu (§ 34 odst. 5 ZP).',
        'Změny pracovní smlouvy jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků (§ 564 OZ).',
        'Neplatnost jednotlivého ustanovení smlouvy nemá vliv na platnost ostatních ustanovení.',
      ],
    },
  ];

  sections.push({ title: `${hasPremiumClauses ? (d.nonCompete ? 'XI' : 'X') : 'IX'}. PODPISY`, body: [] });

  if (isEmployerStart) {
    sections.push({
      title: 'PŘÍLOHA Č. 1 – INFORMACE O OBSAHU PRACOVNÍHO POMĚRU PODLE § 37 ZP',
      body: [
        `Zaměstnavatel: ${asText(d.employerName)}, sídlo / adresa: ${asText(d.employerAddress)}`,
        `Zaměstnanec: ${asText(d.employeeName)}, bydliště: ${asText(d.employeeAddress)}`,
        'Zaměstnavatel tímto zaměstnance písemně informuje o údajích podle § 37 odst. 1 zákoníku práce, pokud nejsou v plném rozsahu obsaženy přímo v pracovní smlouvě. Informace musí být předána nejpozději do 7 dnů od vzniku pracovního poměru.',
        `a) Název a sídlo zaměstnavatele: ${asText(d.employerName)}, ${asText(d.employerAddress)}.`,
        `b) Bližší označení druhu a místa výkonu práce: ${asText(d.jobTitle)}; ${asText(d.jobDescription, 'dle aktuálního popisu pracovního místa')}; místo výkonu práce ${asText(d.workPlace)}.`,
        `c) Dovolená a způsob určení: ${asText(d.vacationWeeks, '4')} týdnů za kalendářní rok; vznik a výpočet práva na dovolenou se řídí § 211 až 223 ZP.`,
        `d) Zkušební doba: ${trialPeriodClause}`,
        `e) Skončení pracovního poměru: dohodou, výpovědí, okamžitým zrušením, zrušením ve zkušební době nebo dalšími zákonnými způsoby. Výpověď a další jednostranná právní jednání musí být písemná a doručená druhé straně. Výpovědní doba: ${pluralMonths(effectiveNoticeMonths)}; běh a zákonné výjimky upravují zejména § 50 až 54 ZP.`,
        `f) Odborný rozvoj zabezpečovaný zaměstnavatelem: ${asText(d.professionalDevelopment)}.`,
        `g) Týdenní pracovní doba, její rozvržení a práce přesčas: ${workTimeClause} ${asText(d.overtimeRules)}`,
        `h) Odpočinek a přestávky: přestávka na jídlo a oddech činí ${asText(d.breakMinutes, '30')} minut; minimální denní a týdenní odpočinek a poskytování přestávek se řídí zejména § 88, § 90 a § 92 ZP.`,
        `i) Mzda, splatnost, termín, místo a způsob výplaty: ${salaryDesc}${reviewed ? '' : ` Způsob a místo výplaty: ${asText(d.payMethod)}.`}`,
        `j) Kolektivní smlouvy: ${asText(d.collectiveAgreement)}.`,
        `k) Orgán sociálního zabezpečení, kterému zaměstnavatel odvádí pojistné: ${asText(d.socialSecurityAuthority)}.`,
        'Zaměstnanec potvrzuje převzetí této informace. Při změně uvedených údajů jej zaměstnavatel písemně informuje bez zbytečného odkladu, nejpozději v den účinnosti změny (§ 37 odst. 3 ZP).',
        'Datum předání: ................................  Podpis zaměstnavatele: ................................  Podpis zaměstnance: ................................',
      ],
    });

    let nextAppendix = 2;
    if (usesRemoteWork) {
      sections.push({
        title: `PŘÍLOHA Č. ${nextAppendix} – DOHODA O PRÁCI NA DÁLKU`,
        body: [
          'Tato dohoda je uzavřena písemně podle § 317 zákoníku práce jako doplněk pracovní smlouvy mezi výše uvedeným zaměstnavatelem a zaměstnancem.',
          `Režim práce na dálku: ${asText(formatRemoteWorkForContract(remoteWorkValue, 'cs'))}. Místo práce na dálku: ${asText(d.remoteWorkPlace)}. Rozsah a pravidla čerpání: ${asText(d.remoteWorkSchedule)}.`,
          'Zaměstnanec vykonává práci na dálku v rozvržené pracovní době, je dostupný prostřednictvím dohodnutých komunikačních kanálů a vede evidenci pracovní doby v rozsahu určeném zaměstnavatelem. Práce přesčas, ve svátek nebo v noci podléhá předchozímu pokynu nebo souhlasu zaměstnavatele, vyžaduje-li jej zákon.',
          `Pracovní vybavení určené k výkonu práce na dálku: ${asText(d.workEquipment, 'bez samostatně předávaného vybavení')}. Zaměstnanec je povinen vybavení chránit, používat je primárně k pracovním účelům a bez zbytečného odkladu hlásit poškození, ztrátu nebo bezpečnostní incident.`,
          remoteCostClause,
          'Zaměstnanec potvrzuje, že zvolené místo je způsobilé k výkonu práce, a zavazuje se dodržovat pokyny BOZP, požární ochrany, ochrany osobních údajů a informační bezpečnosti. Zaměstnavatel zajistí potřebné informace a školení; případná kontrola místa proběhne pouze po předchozí dohodě a s respektem k soukromí zaměstnance.',
          'Závazek z této dohody lze rozvázat písemnou dohodou ke sjednanému dni nebo písemnou výpovědí z jakéhokoli důvodu či bez uvedení důvodu s patnáctidenní výpovědní dobou, která začíná dnem doručení druhé straně (§ 317 odst. 2 ZP).',
          'Datum: ................................  Podpis zaměstnavatele: ................................  Podpis zaměstnance: ................................',
        ],
      });
      nextAppendix += 1;
    }

    sections.push({
      title: `PŘÍLOHA Č. ${nextAppendix} – PROTOKOL O PŘEDÁNÍ PRACOVNÍHO VYBAVENÍ`,
      body: [
        `Zaměstnavatel předává zaměstnanci následující pracovní vybavení: ${asText(d.workEquipment)}.`,
        `Stav vybavení a příslušenství při předání: ${asText(d.equipmentCondition, 'funkční, bez zjevných vad; případné odchylky doplňte při podpisu')}.`,
        'Zaměstnanec potvrzuje převzetí uvedeného vybavení, zavazuje se pečovat o ně s řádnou péčí, chránit přístupové údaje a používat vybavení v souladu s pracovními pokyny. O závadě, ztrátě nebo bezpečnostním incidentu informuje zaměstnavatele bez zbytečného odkladu.',
        'Při skončení pracovního poměru nebo na výzvu zaměstnavatele zaměstnanec vybavení a veškeré příslušenství vrátí ve stavu odpovídajícím běžnému opotřebení. Tento protokol je písemným potvrzením o svěření věcí podle § 255 odst. 1 ZP. Nenahrazuje dohodu o odpovědnosti za ztrátu svěřených věcí; ta musí být uzavřena písemně a je nutná u každé věci, jejíž cena přesahuje 50 000 Kč (§ 255 odst. 2 a 5 ZP).',
        'Datum a místo předání: ................................  Identifikace / sériová čísla: ................................................',
        'Podpis předávajícího: ................................  Podpis přebírajícího: ................................',
      ],
    });
    nextAppendix += 1;

    sections.push({
      title: `PŘÍLOHA Č. ${nextAppendix} – NÁSTUPNÍ CHECKLIST ZAMĚSTNAVATELE`,
      body: [
        '[ ] Pracovní smlouva byla podepsána nejpozději v den nástupu a každá strana obdržela jedno vyhotovení.',
        '[ ] Informace podle § 37 ZP byla zaměstnanci předána nejpozději do 7 dnů od vzniku pracovního poměru a doklad o předání je uložen.',
        '[ ] Byla ověřena vstupní pracovnělékařská prohlídka, je-li podle druhu práce a aktuální právní úpravy vyžadována.',
        '[ ] Zaměstnanec byl při nástupu seznámen s pracovním řádem, vnitřními předpisy, kolektivní smlouvou, BOZP a požární ochranou (§ 37 odst. 5 ZP).',
        '[ ] Zaměstnanec byl před zahájením práce přihlášen u orgánu sociálního zabezpečení a byly splněny další registrační, evidenční a oznamovací povinnosti vůči příslušným institucím.',
        '[ ] Mzdové a bankovní údaje, výplatní termín, rozvrh pracovní doby, dovolená a kontaktní osoba byly zaměstnanci sděleny.',
        '[ ] Při práci na dálku byla podepsána písemná dohoda podle § 317 ZP a nastaven režim náhrad nákladů podle § 190a ZP.',
        '[ ] Předané vybavení, přístupy, klíče a bezpečnostní oprávnění byly zaznamenány a zaměstnanec převzetí potvrdil.',
        '[ ] Zaměstnanec obdržel kontakt pro hlášení překážek v práci, pracovních úrazů, technických závad a bezpečnostních incidentů.',
        'Kontrolu provedl(a): ................................  Datum: ................................  Podpis: ................................',
      ],
    });
  }

  return attachTranslations(sections, buildEmploymentTranslationsBySection(d, hasPremiumClauses));
}

// ─────────────────────────────────────────────
//  DOHODA O PROVEDENÍ PRÁCE (DPP)
// ─────────────────────────────────────────────
function buildDppContractSections(input: StoredContractData): ContractSection[] {
  const reviewed = usesReviewedLaborTerms(input.laborTermsVersion);
  const d = reviewed && !input.remunerationType && input.hourlyRate && !input.totalRemuneration
    ? { ...input, remunerationType: 'hourly' }
    : input;
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const remunerationDesc = d.remunerationType === 'hourly'
    ? `Sjednaná odměna za provedení práce činí ${formatAmount(d.hourlyRate)} Kč za hodinu. Celková odměna bude vypočtena na základě skutečně odpracovaných hodin.`
    : d.remunerationType === 'fixed' || d.totalRemuneration
    ? `Sjednaná odměna za provedení celého úkolu/práce činí ${formatAmount(d.totalRemuneration)} Kč. Odměna bude vyplacena po splnění sjednaného úkolu.`
    : 'Výše odměny bude stanovena dohodou smluvních stran před zahájením práce a bude uvedena v písemném dodatku k této dohodě.';

  const legacyLaborTerms = d.laborTermsVersion === LEGACY_LABOR_TERMS_VERSION;
  const rates = getDppDocumentLaborRates(d.startDate, d.durationType === 'fixed' ? d.endDate : undefined);
  const thresholdNote = legacyLaborTerms
    ? `${DPP_THRESHOLD_NOTE} V roce 2026 tedy příjem bez vzniku účasti nedosahuje 12 000 Kč (nejvýše 11 999 Kč).`
    : `Zveřejněné rozhodné částky: ${rates.map((rate) => `${rate.year}: ${rate.dppMonthlyThreshold.toLocaleString('cs-CZ')} Kč hrubého měsíčně`).join(', ')}. Pro další období se použije rozhodná částka platná pro daný kalendářní měsíc.`;
  const taxNote = reviewed
    ? `Pro účast na nemocenském, důchodovém a zdravotním pojištění podle českých předpisů se sčítají započitatelné příjmy ze všech DPP u téhož zaměstnavatele za kalendářní měsíc. Účast vzniká již dosažením rozhodné částky. ${thresholdNote} Od 1. července 2026 přihlásí zaměstnavatel zaměstnance u ČSSZ před zahájením práce i pod touto hranicí. U občana ČR lze využít předregistraci a doplnit údaje do 8 dnů od nástupu. Zahraničního zaměstnance je nutné předem přihlásit v plném rozsahu. Zaměstnavatel podává jednotné měsíční hlášení a případné pojistné odvádí samostatně.`
    : `Účast na nemocenském a důchodovém pojištění u DPP vzniká při dosažení rozhodného příjmu u jednoho zaměstnavatele v kalendářním měsíci. ${thresholdNote} Od 1. července 2026 musí zaměstnavatel zaměstnance přihlásit ještě před zahájením práce; u českého zaměstnance může provést předregistraci a úplnou registraci dokončit do 8 dnů od nástupu, zatímco zahraniční zaměstnanec musí být plně registrován před nástupem. Další evidenční a odvodové povinnosti plní zaměstnavatel prostřednictvím Jednotného měsíčního hlášení zaměstnavatele podle aktuální metodiky ČSSZ.`;
  const minimumWageNote = legacyLaborTerms
    ? `Odměna za skutečně odpracovanou dobu nesmí být nižší než minimální mzda; pro rok 2026 činí nejméně ${formatHourlyMinimum(MIN_WAGE_HOURLY_2026_CZK)} Kč za hodinu (§ 111 ZP).`
    : `Odměna za skutečně odpracovanou dobu nesmí být nižší než minimální mzda účinná v době práce (§ 111 ZP). Zveřejněné hodinové sazby při stanovené týdenní pracovní době 40 hodin: ${rates.map((rate) => `${rate.year}: ${formatHourlyMinimum(rate.hourlyMinimum)} Kč`).join(', ')}.`;

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    {
      title: 'VI. MLČENLIVOST A OCHRANA INFORMACÍ',
      body: [
        'Zaměstnanec je povinen zachovávat mlčenlivost o všech skutečnostech, s nimiž se v rámci plnění dohody seznámí a které jsou označeny jako důvěrné nebo jejichž povaha jejich důvěrnost zakládá (obchodní strategie, ceny, zákaznické databáze, interní procesy, osobní údaje zaměstnanců a zákazníků).',
        'Tato povinnost mlčenlivosti trvá i po skončení dohody, a to po dobu 2 let od jejího skončení.',
        ...(reviewed ? ['Mlčenlivost neomezuje zaměstnance v nakládání s informacemi o výši a struktuře jeho vlastní odměny z dohody (§ 346a ZP) ani v zákonem chráněných oznámeních.'] : []),
        'Za škodu způsobenou porušením povinnosti mlčenlivosti odpovídá zaměstnanec v rozsahu stanoveném § 257 ZP. Smluvní pokuta k tíži zaměstnance se v dohodě o provedení práce nesjednává (§ 346d ZP). Zaměstnavatel je oprávněn domáhat se náhrady prokázané škody v zákonném rozsahu.',
        'Zaměstnanec je povinen po skončení dohody vrátit veškeré dokumenty, nosiče dat a jiné materiály obsahující důvěrné informace a vymazat důvěrné informace ze svých soukromých zařízení.',
      ],
    },
    {
      title: 'VII. DUŠEVNÍ VLASTNICTVÍ',
      body: [
        'Výsledky práce (díla, výtvory, software, texty, grafika, databáze apod.) vytvořené zaměstnancem v rámci plnění dohody jsou zaměstnaneckými díly ve smyslu § 58 zákona č. 121/2000 Sb., autorský zákon. Zaměstnavatel vykonává veškerá majetková autorská práva k těmto dílům ode dne jejich vzniku.',
        'Zaměstnanec uděluje zaměstnavateli souhlas k úpravám, zpracování, spojení s jiným dílem, zařazení do díla souborného a dalším změnám vytvořených výstupů v rozsahu potřebném pro jejich obvyklé užití zaměstnavatelem, není-li takový postup v rozporu s dobrými mravy nebo oprávněnými osobnostními právy autora (§ 11 zákona č. 121/2000 Sb., autorský zákon).',
        'Výše uvedené platí i pro software vytvořený zaměstnancem; zaměstnanec je povinen zdrojové kódy, dokumentaci a know-how předat zaměstnavateli nejpozději ke dni skončení dohody. Práva k vynálezům zaměstnance se řídí zákonem č. 527/1990 Sb., o vynálezech a zlepšovacích návrzích.',
      ],
    },
    {
      title: 'VIII. ODPOVĚDNOST ZA ŘÁDNÉ PLNĚNÍ A NÁHRADA ŠKODY',
      body: [
        'Zaměstnanec je povinen nahradit zaměstnavateli škodu, kterou mu způsobil zaviněným porušením povinností při plnění pracovních úkolů nebo v přímé souvislosti s ním; zavinění prokazuje zaměstnavatel (§ 250 ZP). Rozsah náhrady se řídí § 257 ZP.',
        'Zaměstnavatel může zaměstnance písemně upozornit na nedostatky výsledku práce a uložit mu jejich odstranění. Doba práce na odstranění nedostatků je výkonem práce, náleží za ni odměna a započítává se do limitu 300 hodin. Právo zaměstnavatele na náhradu škody podle § 250 a § 257 ZP tím není dotčeno.',
        'Smluvní pokuta k tíži zaměstnance se v dohodě o provedení práce nesjednává (§ 346d ZP). Zaměstnavatel může uplatnit náhradu škody v zákonném rozsahu.',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato dohoda o provedení práce (dále jen „dohoda") je uzavírána podle § 75 a násl. zákona č. 262/2006 Sb., zákoník práce, ve znění pozdějších předpisů (dále jen „ZP").',
        `Datum uzavření dohody: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
        'Upozornění: Rozsah práce na základě dohody o provedení práce nesmí být větší než 300 hodin v kalendářním roce u jednoho zaměstnavatele (§ 75 odst. 1 a 2 ZP).',
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Zaměstnavatel: ${asText(d.employerName)}, IČO: ${asText(d.employerIco, '—')}, sídlo: ${asText(d.employerAddress)}`,
        d.employerEmail ? `E-mail zaměstnavatele: ${asText(d.employerEmail)}` : '',
        `Zaměstnanec: ${asText(d.employeeName)}, nar.: ${asText(d.employeeBirth, '—')}, bytem: ${asText(d.employeeAddress)}`,
        d.employeeEmail ? `E-mail zaměstnance: ${asText(d.employeeEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. PŘEDMĚT DOHODY — POPIS PRACOVNÍHO ÚKOLU',
      body: [
        `Zaměstnanec se zavazuje pro zaměstnavatele provést tento pracovní úkol (druh práce): ${asText(d.taskDescription, 'neuvedeno')}`,
        d.taskDetails ? `Podrobný popis: ${asText(d.taskDetails)}` : '',
        `Místo výkonu práce: ${asText(d.workPlace, 'neuvedeno')}`,
        `Předpokládaný rozsah práce: ${asText(d.estimatedHours, 'neuvedeno')} hodin (max. 300 hod./rok u jednoho zaměstnavatele).`,
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. DOBA TRVÁNÍ A UKONČENÍ DOHODY',
      body: [
        `Dohoda se uzavírá na dobu: ${d.durationType === 'fixed' && d.startDate && d.endDate
          ? `určitou od ${formatDate(d.startDate)} do ${formatDate(d.endDate)}`
          : `neurčitou${!legacyLaborTerms && d.startDate ? ` od ${formatDate(d.startDate)}` : ''}`}`,
        d.deadline ? `Pracovní úkol musí být splněn nejpozději do: ${formatDate(d.deadline)}` : '',
        reviewed
          ? 'Strany mohou dohodu písemně zrušit ke sjednanému dni. Každá strana může dát písemnou výpověď z jakéhokoli důvodu nebo bez uvedení důvodu. Patnáctidenní výpovědní doba začíná dnem doručení výpovědi druhé straně (§ 77 odst. 5 a 6 ZP).'
          : 'Dohodu lze ukončit písemnou dohodou smluvních stran. Není-li sjednáno jinak, může kterákoli ze stran dohodu vypovědět z jakéhokoli důvodu nebo bez uvedení důvodu s patnáctidenní výpovědní dobou, která začíná dnem doručení výpovědi druhé straně.',
        reviewed
          ? 'Dohoda na dobu určitou končí uplynutím sjednané doby. Strany sjednávají možnost písemného okamžitého zrušení pouze v případech, kdy lze podle zákoníku práce okamžitě zrušit pracovní poměr.'
          : 'Dohoda dále zaniká způsoby stanovenými zákoníkem práce, zejména splněním sjednaného pracovního úkolu, uplynutím sjednané doby, dohodou stran nebo okamžitým zrušením z důvodů stanovených zákonem.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'IV. ODMĚNA A ZPŮSOB VÝPLATY',
      body: [
        remunerationDesc,
        minimumWageNote,
        taxNote,
        reviewed
          ? `Odměna bude vyplacena do ${asText(d.paymentDays, '15')} dnů ${d.remunerationType === 'hourly' ? 'po skončení měsíce, ve kterém byla práce vykonána' : 'po splnění úkolu, nejpozději však v nejbližším výplatním termínu po dokončení a odevzdání práce'}${d.paymentAccount ? ` na účet č. ${asText(d.paymentAccount)}` : ' způsobem podle § 142 a § 144 ZP'}.`
          : d.paymentAccount ? `Odměna bude vyplacena na bankovní účet zaměstnance č. ${asText(d.paymentAccount)} do ${asText(d.paymentDays, '15')} dnů ${d.remunerationType === 'hourly' ? 'po skončení měsíce, ve kterém byla práce vykonána' : 'po splnění úkolu'}.` : 'Odměna bude vyplacena v hotovosti nebo bankovním převodem.',
      ],
    },
    {
      title: 'V. PODMÍNKY VÝKONU PRÁCE',
      body: [
        'Zaměstnanec je povinen vykonávat sjednané práce osobně, řádně a v souladu s pokyny zaměstnavatele.',
        `Na práci na DPP se vztahují pravidla pracovní doby a odpočinku, rozvrhu směn, překážek v práci a příplatků v rozsahu zákoníku práce. Nevztahují se jen instituty výslovně vyjmenované v § 77 odst. 2 ZP, zejména převedení na jinou práci, dočasné přidělení a odstupné. ${DPP_VACATION_NOTE}`,
        'Zaměstnavatel je povinen předem rozvrhnout pracovní dobu zaměstnance v písemném rozvrhu směn a seznámit s ním zaměstnance nejpozději 3 dny před začátkem směny nebo období, na které je pracovní doba rozvržena, pokud se strany písemně nedohodnou na jiné době seznámení.',
        reviewed
          ? 'Práce se vykonává na místě podle čl. II. Práce na dálku vyžaduje písemnou dohodu podle § 317 ZP, pokud zákon nestanoví jinak. Zaměstnanec dodržuje pokyny k ochraně důvěrných informací, bezpečnosti dat a předávání výstupů.'
          : 'Práce může být vykonávána v sídle zaměstnavatele, na sjednaném místě výkonu práce dle čl. II nebo vzdáleně z místa zvoleného zaměstnancem, pokud to povaha úkolu umožňuje a pokud zaměstnanec dodrží požadavky zaměstnavatele na ochranu důvěrných informací, bezpečnost dat a předávání výstupů.',
        d.toolsProvided === 'employer'
          ? 'Pracovní pomůcky, nástroje a vybavení nutné pro výkon práce zajišťuje zaměstnavatel.'
          : d.toolsProvided === 'employee'
          ? 'Zaměstnanec použije při práci vlastní nářadí nebo vybavení, na kterém se strany dohodly. Podmínky, výši a způsob náhrady za jeho opotřebení sjednají strany písemně podle § 190 ZP. Ostatní náklady výkonu práce nese zaměstnavatel (§ 2 odst. 2 ZP) a osobní ochranné pracovní prostředky poskytuje zaměstnanci vždy bezplatně (§ 104 odst. 5 ZP).'
          : 'Pracovní pomůcky a vybavení potřebné pro výkon práce zajišťují strany dle vzájemné dohody.',
      ],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? 'IX' : 'VI'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Dohoda se řídí zákonem č. 262/2006 Sb., zákoník práce, ve znění pozdějších předpisů, a subsidiárně zákonem č. 89/2012 Sb., občanský zákoník.',
        disputeClause(d, true),
        'Dohoda je vyhotovena ve dvou stejnopisech; zaměstnavatel a zaměstnanec obdrží po jednom stejnopisu (§ 77 odst. 1 ZP).',
        'Změny dohody jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků.',
        'Neplatnost jednotlivého ustanovení nemá vliv na platnost ostatních ustanovení dohody.',
      ],
    },
  ];

  sections.push({ title: `${hasPremiumClauses ? 'X' : 'VII'}. PODPISY`, body: [] });

  // Professional+ příloha: předávací a akceptační protokol výstupů.
  if (hasPremiumClauses) {
    sections.push({
      title: 'PŘÍLOHA Č. 1 – PŘEDÁVACÍ A AKCEPTAČNÍ PROTOKOL VÝSTUPŮ',
      body: [],
    });
  }

  return attachTranslations(sections, buildDppTranslationsBySection(d, hasPremiumClauses));
}

// ─────────────────────────────────────────────
//  SMLOUVA O POSKYTOVÁNÍ SLUŽEB
// ─────────────────────────────────────────────
/** „1 měsíc“, „3 měsíce“, „6 měsíců“. */
function monthsText(value: string): string {
  const count = Number(value);
  return `${value} ${count === 1 ? 'měsíc' : count >= 2 && count <= 4 ? 'měsíce' : 'měsíců'}`;
}

function buildServiceContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const netOfVat = d.vatPayer === 'yes' ? ' bez DPH' : '';
  // Starší data pole nemají; platí pro ně původní pevná výše. Prázdné pole = bez pokuty.
  const confidentialityPenalty = d.confidentialityPenalty ?? '50000';
  const priceDesc = d.pricingType === 'hourly'
    ? `Cena za poskytování služeb se sjednává ve výši ${formatAmount(d.hourlyRate)} Kč/hod.${netOfVat && `${netOfVat}.`} Faktury budou vystavovány ${asText(d.invoicePeriod, 'měsíčně')} na základě výkazu odpracovaných hodin.`
    : d.pricingType === 'monthly_flat'
    ? `Cena za poskytování služeb se sjednává jako měsíční paušál ve výši ${formatAmount(d.monthlyFee)} Kč${netOfVat}, splatný vždy k ${asText(d.payDay, '15')}. dni kalendářního měsíce.`
    : `Cena za poskytování služeb se sjednává jako pevná (lump-sum) ve výši ${formatAmount(d.totalPrice)} Kč${netOfVat}, splatná dle sjednaného milníku/termínu.`;

  const vatNote = d.vatPayer === 'yes'
    ? 'Poskytovatel je plátcem DPH. K ceně bude připočtena DPH v zákonem stanovené výši.'
    : 'Poskytovatel není plátcem DPH. Cena je konečná.';

  const basicIpClause = d.ipOwnership === 'client' || d.ipOwnership === 'split'
    ? `Poskytovatel poskytuje objednateli k výstupům vytvořeným v rámci plnění této smlouvy, které jsou chráněny právem duševního vlastnictví, výhradní, časově, územně a množstevně neomezenou licenci ke všem způsobům jejich užití${d.legalTemplateVersion === 1 ? '' : ' známým v době uzavření smlouvy'}, a to okamžikem úplného zaplacení ceny (§ 2358 a násl. OZ). Objednatel je oprávněn výstupy upravovat, dokončit, spojit s jiným dílem a poskytnout podlicenci nebo licenci postoupit třetí osobě. Odměna za licenci je zahrnuta v ceně služeb.`
    : 'Poskytovatel si zachovává veškerá práva duševního vlastnictví k vytvořeným výstupům; objednateli uděluje nevýhradní, časově neomezenou a teritoriálně neomezenou licenci k jejich využití pro vlastní potřebu (§ 2358 OZ).';

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    ...(d.ipOwnership === 'split' ? [{
      title: 'VIII. PRÁVA DUŠEVNÍHO VLASTNICTVÍ — SPLIT MODEL',
      body: [
        'Předexistující práva duševního vlastnictví každé strany (background IP — nástroje, frameworky, know-how vytvořené před uzavřením smlouvy) zůstávají výhradním vlastnictvím dané strany. Práva k výstupům vzniklým přímo v rámci plnění této smlouvy (foreground IP) vykonává objednatel po úplném zaplacení ceny na základě výhradní licence podle čl. VII. Poskytovatel si zachovává právo foreground IP anonymizovaně uvést ve vlastním portfoliu.',
      ],
    }] : []),
    {
      title: `${d.ipOwnership === 'split' ? 'IX' : 'VIII'}. SLA — ÚROVEŇ POSKYTOVÁNÍ SLUŽEB`,
      body: [
        `Poskytovatel se zavazuje dosahovat těchto klíčových ukazatelů výkonnosti: dostupnost ${asText(d.uptime, '99')} % v pracovních dnech; doba reakce na hlášenou chybu/incident maximálně ${asText(d.responseTime, '24')} hodin.`,
        `Za každou hodinu prodlení nad sjednaný limit náleží objednateli sleva z ceny ve výši ${asText(d.slaDiscount, '0,5')} % z ceny služeb za příslušný kalendářní měsíc, celkem však nejvýše ${asText(d.maxDiscount, '20')} % z této ceny.`,
        'Výpadek způsobený vyšší mocí (výpadek energie, havárie infrastruktury mimo vliv poskytovatele) se do doby nedostupnosti nezapočítává.',
      ],
    },
    {
      title: `${d.ipOwnership === 'split' ? 'X' : 'IX'}. MLČENLIVOST A OCHRANA OBCHODNÍHO TAJEMSTVÍ`,
      body: [
        ...(d.legalTemplateVersion === 1 ? [] : [protectedDisclosure]),
        'Poskytovatel se zavazuje zachovávat mlčenlivost o veškerých informacích objednatele, se kterými se v rámci plnění smlouvy seznámí, a to po dobu platnosti smlouvy i po dobu 3 let po jejím skončení.',
        Number(confidentialityPenalty) > 0
          ? `Za porušení povinnosti mlčenlivosti je poskytovatel povinen zaplatit smluvní pokutu ve výši ${formatAmount(confidentialityPenalty)} Kč za každý případ porušení, a to bez ohledu na vznik skutečné škody.`
          : 'Za porušení povinnosti mlčenlivosti odpovídá poskytovatel objednateli za vzniklou škodu podle občanského zákoníku.',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato smlouva o poskytování služeb (dále jen „smlouva") je uzavírána podle § 1746 odst. 2 zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů (dále jen „OZ").',
        `Datum uzavření smlouvy: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Poskytovatel: ${asText(d.providerName)}, IČO: ${asText(d.providerIco, '—')}, sídlo: ${asText(d.providerAddress)}`,
        d.providerEmail ? `E-mail poskytovatele: ${asText(d.providerEmail)}` : '',
        d.providerPhone ? `Telefon poskytovatele: ${asText(d.providerPhone)}` : '',
        `Objednatel: ${asText(d.clientName)}, IČO/nar.: ${asText(d.clientId, '—')}, sídlo/bytem: ${asText(d.clientAddress)}`,
        d.clientEmail ? `E-mail objednatele: ${asText(d.clientEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. PŘEDMĚT SMLOUVY — ROZSAH SLUŽEB',
      body: [
        `Poskytovatel se zavazuje poskytovat objednateli tyto služby: ${asText(d.serviceDescription, 'neuvedeno')}`,
        d.serviceDetails ? `Podrobná specifikace: ${asText(d.serviceDetails)}` : '',
        d.deliverables ? `Výstupy/dodávky: ${asText(d.deliverables)}` : '',
        `Zahájení poskytování služeb: ${formatDate(d.startDate, 'neuvedeno')}`,
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. TRVÁNÍ SMLOUVY',
      body: [
        d.durationType === 'fixed'
          ? `Smlouva se uzavírá na dobu určitou do ${formatDate(d.endDate, 'neuvedeno')}.`
          : 'Smlouva se uzavírá na dobu neurčitou.',
        d.durationType === 'indefinite'
          ? `Každá strana může smlouvu vypovědět. Výpovědní doba činí ${monthsText(asText(d.noticePeriod, '1'))} a počíná prvním dnem měsíce následujícího po doručení výpovědi.`
          : '',
        'Smlouva může být ukončena okamžitě v případě podstatného porušení povinností druhou stranou.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'IV. CENA A PLATEBNÍ PODMÍNKY',
      body: [
        priceDesc,
        vatNote,
        // Paušál má splatnost určenou dnem v měsíci; druhá lhůta by si s ním odporovala.
        d.pricingType === 'monthly_flat' ? '' : `Splatnost faktur: ${asText(d.invoiceDueDays, '14')} dnů od doručení faktury objednateli.`,
        `Při prodlení s úhradou ceny náleží poskytovateli úrok z prodlení ve výši ${asText(d.lateInterest, '0,05')} % z dlužné částky za každý den prodlení.`,
      ].filter(Boolean) as string[],
    },
    {
      title: 'V. POVINNOSTI SMLUVNÍCH STRAN A AKCEPTACE',
      body: [
        'Poskytovatel je povinen:',
        'a) poskytovat služby s odbornou péčí, řádně a včas,',
        'b) informovat objednatele o pokroku, překážkách a odchylkách od sjednaného rozsahu,',
        'c) chránit data, informace a podklady objednatele.',
        'Objednatel je povinen:',
        'd) poskytnout poskytovateli nezbytnou součinnost, přístupy a podklady,',
        'e) uhradit cenu za poskytnuté služby ve sjednaném termínu.',
        ...(d.legalTemplateVersion === 1 ? [] : ['Pravidla akceptace neomezují zákonná práva spotřebitele, včetně práv z vadného plnění a práva odstoupit. Mlčení spotřebitele se nepovažuje za akceptaci.']),
        d.deliverables
          ? `Akceptační procedura: Každý výstup (deliverable) se považuje za akceptovaný, nevznese-li objednatel písemné zdůvodněné výhrady do ${asText(d.acceptanceDays, '10')} pracovních dnů od jeho předání poskytovatelem. Výhrady musí obsahovat odkaz na sjednanou specifikaci a popis konkrétního nedostatku; neurčité výhrady vrátí poskytovatel objednateli k doplnění ve lhůtě 5 pracovních dnů. Poskytovatel je povinen opodstatněné vady bezplatně odstranit do 10 pracovních dnů od doručení výhrad, nedohodnou-li se strany jinak.`
          : 'Výstupy a dodávky jsou považovány za akceptované, nevznese-li objednatel písemné zdůvodněné výhrady do 10 pracovních dnů od jejich předání.',
      ],
    },
    {
      title: 'VI. ODPOVĚDNOST A SANKCE',
      body: [
        `Za prodlení s předáním výstupu/poskytnutím služby je poskytovatel povinen zaplatit objednateli smluvní pokutu ve výši ${asText(d.penaltyRate, '0,05')} % z ceny za každý den prodlení.`,
        d.pricingType === 'hourly' || d.pricingType === 'monthly_flat'
          ? 'Celková výše této smluvní pokuty nepřesáhne 15 % z ceny služeb za posledních 12 měsíců.'
          : 'Celková výše této smluvní pokuty nepřesáhne 15 % z celkové ceny dle smlouvy.',
        'Zaplacení smluvní pokuty nezbavuje žádnou ze stran povinnosti nahradit způsobenou škodu.',
        'Smluvní pokuta a náhrada škody za prodlení se neuplatní, bylo-li prodlení výhradně způsobeno okolností vyšší moci (§ 2913 odst. 2 OZ) nebo prodlením objednatele s poskytnutím nezbytné součinnosti.',
      ],
    },
    {
      title: 'VII. PRÁVA DUŠEVNÍHO VLASTNICTVÍ',
      body: [basicIpClause, ...(d.legalTemplateVersion === 1 ? [] : [personalDataTerms])],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? (d.ipOwnership === 'split' ? 'XI' : 'X') : 'VIII'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Smlouva se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        disputeClause(d),
        'Tato smlouva představuje úplné ujednání o poskytování služeb, ceně, výstupech a IP režimu a nahrazuje veškerá předchozí ujednání a přísliby stran v tomto rozsahu.',
        'Smlouva je vyhotovena ve dvou stejnopisech; poskytovatel a objednatel obdrží po jednom stejnopisu.',
        'Změny jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků.',
        'Neplatnost jednotlivého ustanovení smlouvy nemá vliv na platnost ostatních ustanovení.',
        infrastructureClause(d.legalTemplateVersion),
      ],
    },
  ];

  sections.push({ title: `${hasPremiumClauses ? (d.ipOwnership === 'split' ? 'XII' : 'XI') : 'IX'}. PODPISY`, body: [] });
  return sections;
}

// ─────────────────────────────────────────────
//  PODNÁJEMNÍ SMLOUVA
// ─────────────────────────────────────────────
function buildSubleaseContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const consentNote = d.landlordConsent === 'yes'
    ? `Souhlas pronajímatele s podnájmem byl udělen písemně dne ${formatDate(d.consentDate, 'neuvedeno')}.`
    : 'Bydlí-li nájemce v bytě trvale a podnajímá pouze část, zkontroluje případnou výhradu písemného souhlasu pronajímatele a výjimky pro osoby blízké a případy zvláštního zřetele hodné (§ 2272 a § 2274 OZ). Nebydlí-li zde trvale, potřebuje k podnájmu bytu i jeho části písemný souhlas pronajímatele. Nevyjádří-li se pronajímatel k písemné žádosti do jednoho měsíce, považuje se souhlas za daný, ledaže byl sjednán zákaz podnájmu (§ 2275 OZ).';

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    {
      title: 'IX. ZVLÁŠTNÍ SMLUVNÍ UJEDNÁNÍ A VZTAH K HLAVNÍMU NÁJMU',
      body: [
        `Podnájemce bere na vědomí, že nájemce (jeho smluvní protistrana) je vůči vlastníkovi nemovitosti vázán nájemní smlouvou ze dne ${formatDate(d.mainLeaseDate, 'neuvedeno')}. V případě zániku hlavního nájmu zaniká i podnájem (§ 2277 OZ).`,
        'Podnájemce se zavazuje neporušovat podmínky hlavní nájemní smlouvy, se kterou byl před podpisem této smlouvy řádně seznámen a jejíž relevantní části mu byly předány.',
        'Nájemce je povinen neprodleně informovat podnájemce o jakékoli změně hlavní nájemní smlouvy, která by mohla mít vliv na práva a povinnosti podnájemce.',
        'Podnájemce není oprávněn dát podnajatý prostor do dalšího podnájmu třetí osobě bez předchozího písemného souhlasu nájemce i pronajímatele.',
        d.breachPenalty && Number(d.breachPenalty) > 0
          ? `Smluvní pokuta za neoprávněné další podnajímání nebo jiné porušení podmínek hlavní nájemní smlouvy: ${formatAmount(d.breachPenalty)} Kč.`
          : 'Při neoprávněném dalším podnájmu nebo jiném porušení podmínek hlavní nájemní smlouvy je podnájemce povinen nahradit nájemci veškerou prokazatelně vzniklou škodu, včetně škody, jejíž náhradu pronajímatel z tohoto důvodu po nájemci oprávněně požaduje.',
      ],
    },
    {
      title: 'X. SMLUVNÍ POKUTY A SANKCE',
      body: [
        `Prodlení podnájemce s úhradou podnájemného: smluvní pokuta ve výši 0,05 % z dlužné částky za každý den prodlení, nejvýše však v souhrnu 15 % z dlužné částky${d.minLatePenalty && Number(d.minLatePenalty) > 0 ? `; sjednané minimum ${formatAmount(d.minLatePenalty)} Kč/den se uplatní jen v mezích tohoto celkového stropu` : ''}.`,
        d.damagePenalty && Number(d.damagePenalty) > 0
          ? `Neoprávněná změna nebo poškození prostor bez souhlasu nájemce: smluvní pokuta ${formatAmount(d.damagePenalty)} Kč a náhrada skutečné škody.`
          : 'Neoprávněná změna nebo poškození prostor bez souhlasu nájemce: podnájemce odpovídá za škodu v plném rozsahu a je povinen uvést prostory do původního stavu na vlastní náklady.',
        'Zaplacením smluvní pokuty není dotčen nárok na náhradu vzniklé škody v plné výši.',
        'Nájemce je oprávněn prohlásit smluvní pokutu za okamžitě splatnou a rovněž od smlouvy okamžitě odstoupit, prodlí-li podnájemce s úhradou déle než 30 dnů nebo poruší-li závažně podmínky hlavní nájemní smlouvy.',
      ],
    },
    {
      title: 'XI. DORUČOVÁNÍ PÍSEMNOSTÍ',
      body: [
        'Veškeré písemnosti (výpovědi, oznámení, upomínky, faktury) se doručují na adresy smluvních stran uvedené v této smlouvě, nebo na e-mailové adresy, pokud je strana sdělila.',
        'Má se za to, že došlá zásilka odeslaná prostřednictvím provozovatele poštovních služeb došla třetí pracovní den po odeslání, a byla-li odeslána na adresu v jiném státu, patnáctý pracovní den po odeslání (§ 573 OZ). Zmaří-li adresát vědomě dojití, platí, že zásilka řádně došla (§ 570 odst. 1 OZ).',
        'Změnu doručovací adresy je strana povinna oznámit druhé straně písemně bez zbytečného odkladu; do doby doručení oznámení platí původní adresa.',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato podnájemní smlouva (dále jen „smlouva") je uzavírána podle § 2274 a násl. zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů (dále jen „OZ").',
        consentNote,
        `Datum uzavření smlouvy: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Nájemce (podnajímatel): ${asText(d.landlordName)}, nar./IČO: ${asText(d.landlordId, '—')}, bytem/sídlo: ${asText(d.landlordAddress)}`,
        d.landlordEmail ? `E-mail nájemce: ${asText(d.landlordEmail)}` : '',
        `Podnájemce: ${asText(d.tenantName)}, nar./IČO: ${asText(d.tenantId, '—')}, bytem/sídlo: ${asText(d.tenantAddress)}`,
        d.tenantEmail ? `E-mail podnájemce: ${asText(d.tenantEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. PŘEDMĚT PODNÁJMU',
      body: [
        `Nájemce přenechává podnájemci do podnájmu: byt/prostor na adrese ${asText(d.flatAddress, 'neuvedeno')}, ${d.flatLayout ? `${asText(d.flatLayout)}, ` : ''}${d.flatUnitNumber ? `číslo jednotky ${asText(d.flatUnitNumber)}, ` : ''}${d.floor ? `podlaží: ${asText(d.floor)}, ` : ''}katastrální území ${asText(d.cadastralArea, 'neuvedeno')}.`,
        d.subleaseArea ? `Podlahová plocha podnajímaného prostoru: ${asText(d.subleaseArea)} m²` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. DOBA PODNÁJMU',
      body: [
        d.duration === 'fixed'
          ? `Podnájem se sjednává na dobu určitou od ${formatDate(d.startDate, 'neuvedeno')} do ${formatDate(d.endDate, 'neuvedeno')}.`
          : `Podnájem se sjednává na dobu neurčitou od ${formatDate(d.startDate, 'neuvedeno')}.`,
        d.duration === 'indefinite'
          ? `Výpovědní doba v měsících: ${asText(d.noticePeriod, '3')}; výpovědní doba počíná prvním dnem měsíce následujícího po doručení výpovědi.`
          : '',
        'Podnájem skončí nejpozději se skončením hlavního nájmu. Nájemce sdělí podnájemci den skončení nájmu a případně také délku výpovědní doby a počátek jejího běhu (§ 2277 a § 2278 OZ).',
      ].filter(Boolean) as string[],
    },
    {
      title: 'IV. PODNÁJEMNÉ A PLATBY',
      body: [
        `Měsíční podnájemné je sjednáno ve výši ${formatAmount(d.rentAmount)} Kč.`,
        d.utilityAmount ? `Záloha na služby/energie: ${formatAmount(d.utilityAmount)} Kč/měsíc.` : '',
        `Celková měsíční platba: ${formatAmount((Number(d.rentAmount) || 0) + (Number(d.utilityAmount) || 0))} Kč.`,
        d.depositAmount ? `Jistota (kauce): ${formatAmount(d.depositAmount)} Kč. Nájemce je povinen jistotu vrátit do 30 dnů od skončení podnájmu a předání prostor, po odečtení řádně specifikovaných a prokázaných pohledávek.` : '',
        `Podnájemné je splatné vždy do ${asText(d.paymentDay, '15')}. dne příslušného měsíce ${d.bankAccount ? `na bankovní účet nájemce č. ${asText(d.bankAccount)}` : 'v hotovosti nebo bankovním převodem'}.`,
        'V případě prodlení podnájemce s úhradou podnájemného nebo zálohy na služby je nájemce oprávněn požadovat zákonný úrok z prodlení ode dne následujícího po dni splatnosti do zaplacení.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'V. PRAVIDLA PODNÁJMU',
      body: [
        'Podnájemce je povinen: užívat prostory pouze ke sjednanému účelu, udržovat pořádek, nečinit úpravy bez souhlasu nájemce, nepoškozovat majetek a řídit se domovním řádem.',
        `Maximální počet osob v bytě: ${asText(d.maxOccupants, '2')}`,
        `Domácí zvířata: ${d.allowPets ? 'jejich chov je mezi stranami vzat na vědomí; podnájemce odpovídá za škody a zvýšené náklady jimi způsobené' : 'podnájemce je oprávněn chovat zvíře jen tehdy, pokud tím nepůsobí nájemci, pronajímateli nebo ostatním obyvatelům domu nepřiměřené obtíže; o chovu zvířete je povinen nájemce předem informovat'}`,
        `Kouření: ${yesNo(d.allowSmoking, 'povoleno', 'zakázáno')}`,
        d.legalTemplateVersion !== 1
          ? `Krátkodobé ubytování (např. Airbnb): ${d.allowAirbnb ? 'povoleno jen v mezích hlavní nájemní smlouvy, s potřebnými souhlasy a při splnění zákonných podmínek' : 'zakázáno'}.`
          : `Airbnb / krátkodobý přepodnájem: ${yesNo(d.allowAirbnb, 'povolen', 'zakázán')}`,
        'Podnájemce bere na vědomí podmínky hlavní nájemní smlouvy a zavazuje se je respektovat.',
      ],
    },
    {
      title: 'VI. PŘEDÁNÍ PROSTOR',
      body: [
        `Předání prostor proběhne dne ${formatDate(d.handoverDate, 'neuvedeno')}.`,
        `Počet předaných klíčů: ${asText(d.keysCount, '1')}`,
        d.equipmentList ? `Předávané vybavení: ${asText(d.equipmentList)}` : '',
        d.knownDefects ? `Známé vady: ${asText(d.knownDefects)}` : 'Prostory jsou předávány bez zjevných vad.',
        'O předání bude sepsán předávací protokol podepsaný oběma stranami.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'VII. UKONČENÍ PODNÁJMU',
      body: [
        'Při skončení podnájmu je podnájemce povinen vyklidit prostory, uvést je do původního stavu (s přihlédnutím k běžnému opotřebení) a odevzdat klíče.',
        d.legalTemplateVersion === 1 && !isNaN(Number(d.rentAmount)) && Number(d.rentAmount) > 0
          ? `Za každý den prodlení s vyklizením je podnájemce povinen platit náhradu ve výši ${Math.round(Number(d.rentAmount) / 30)} Kč/den (tj. 1/30 sjednaného měsíčního podnájemného).`
          : 'Za každý den prodlení s vyklizením je podnájemce povinen platit náhradu ve výši 1/30 sjednaného měsíčního podnájemného.',
        d.legalTemplateVersion !== 1
          ? d.depositAmount ? 'Jistota bude vypořádána podle čl. IV této smlouvy.' : ''
          : d.depositAmount ? 'Kauce bude vrácena do 30 dnů od předání prostor, po odečtení eventuálních pohledávek nájemce.' : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'VIII. OPRAVY, HAVÁRIE A ÚDRŽBA',
      body: [
        'Za opravy způsobené opotřebením přesahujícím běžné užívání odpovídá podnájemce v plném rozsahu.',
        'Drobné opravy a běžnou údržbu spojenou s užíváním prostor hradí podnájemce v rozsahu stanoveném nařízením vlády č. 308/2015 Sb., ve znění pozdějších předpisů. Větší opravy a rekonstrukce hradí nájemce, nejde-li o poškození způsobené podnájemcem nebo osobami, kterým podnájemce umožnil přístup do prostor.',
        'Podnájemce je povinen neprodleně — nejpozději do 24 hodin — hlásit nájemci veškeré havárie, poruchy nebo poškození (úniky vody, výpadky elektřiny, poruchy topení apod.). V případě bezprostředního ohrožení je oprávněn provést nutná zabezpečovací opatření i bez souhlasu nájemce.',
        'Podnájemce nesmí provádět žádné stavební úpravy, přestavby ani jiné zásahy do prostor bez předchozího písemného souhlasu nájemce, a v případě stavebních úprav i pronajímatele. Provedené nepovolené úpravy je podnájemce povinen na vlastní náklady uvést do původního stavu.',
      ],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? 'XII' : 'IX'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Smlouva se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        disputeClause(d),
        'Smlouva je vyhotovena ve dvou stejnopisech; nájemce a podnájemce obdrží po jednom stejnopisu.',
        'Veškeré změny jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků.',
        'Neplatnost jednotlivého ustanovení smlouvy nemá vliv na platnost ostatních ustanovení.',
        forceMajeureClause(d.legalTemplateVersion),
      ],
    },
  ];

  sections.push({ title: `${hasPremiumClauses ? 'XIII' : 'X'}. PODPISY`, body: [] });
  return attachTranslations(sections, buildSubleaseTranslationsBySection(d, hasPremiumClauses));
}

// ─────────────────────────────────────────────
//  PLNÁ MOC
// ─────────────────────────────────────────────
function buildPowerOfAttorneyContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const scopeDesc = () => {
    switch (d.poaType) {
      case 'property':
        return `veškeré právní jednání ve věci převodu, koupě, prodeje, pronájmu nebo jiného nakládání s nemovitou věcí na adrese/v katastrálním území: ${asText(d.propertyAddress, 'neuvedeno')}, zejména: podpis kupní smlouvy, smlouvy o smlouvě budoucí, nájemní smlouvy, darovací smlouvy; zastupování před katastrem nemovitostí, finančními institucemi a orgány veřejné moci. K návrhu na vklad do katastru se přikládá plná moc s úředně ověřeným podpisem zmocnitele. Ověření se nevyžaduje, provádí-li se vklad na základě veřejné listiny a zmocněncem je osoba, která ji sepsala (§ 15 odst. 1 písm. b) zákona č. 256/2013 Sb.). Pro podpis konkrétní vkladové listiny musí plná moc splnit také formu vyžadovanou § 441 odst. 2 OZ. Banka nebo jiný příjemce může požadovat vlastní formulář.`;
      case 'court':
        return `zastupování zmocnitele ve věci vedené u ${asText(d.courtName, 'neuvedeno')}, sp. zn. ${asText(d.caseNumber, 'neuvedeno')}, včetně přijímání zásilek, podávání opravných prostředků a uzavírání smírů. Pro běžnou procesní plnou moc se úředně ověřený podpis zpravidla nevyžaduje; zvláštní řízení nebo opravné prostředky však mohou vyžadovat zastoupení advokátem či notářem podle příslušného procesního předpisu. V občanském soudním řízení nelze procesní plnou moc omezit. Při zmocnění jen k jednotlivým úkonům je třeba každý úkon výslovně vymezit (§ 28a občanského soudního řádu). Odvolání či výpověď plné moci působí vůči soudu po oznámení soudu a vůči ostatním účastníkům po oznámení soudem (§ 28 odst. 2).`;
      case 'company':
        return `zastupování zmocnitele jako společníka nebo akcionáře společnosti ${asText(d.companyName, 'neuvedeno')}, IČO ${asText(d.companyIco, 'neuvedeno')}, v rozsahu: ${asText(d.companyScope, 'účast a hlasování na valné hromadě')}. Pro zastoupení na valné hromadě se plná moc uděluje pro ${d.singleUse ? 'jednu valnou hromadu' : 'více valných hromad'}.`;
      case 'bank':
        return `zastupování na bankách a finančních institucích, zejména nakládání s účtem č. ${asText(d.bankAccount, 'neuvedeno')} vedeným u ${asText(d.bankName, 'neuvedeno')}, vč. výběrů, vkladů a správy účtu. UPOZORNĚNÍ: Banky zpravidla vyžadují vlastní formulář plné moci nebo úředně ověřený podpis. Ověřte u své banky, zda tento dokument akceptuje.`;
      default:
        return `${asText(d.customScope, 'neuvedeno')}`;
    }
  };

  const validityClause = d.validUntil && d.singleUse
    ? `Tato plná moc je jednorázová; zaniká splněním úkonu, ke kterému byla udělena, nejpozději však dne ${formatDate(d.validUntil)}.`
    : d.validUntil
    ? `Tato plná moc je platná do ${formatDate(d.validUntil)}.`
    : d.singleUse
    ? 'Tato plná moc je jednorázová a zaniká splněním úkonu, ke kterému byla udělena.'
    : 'Tato plná moc je platná do jejího výslovného odvolání zmocnitelem.';

  const substitutionClause = d.allowSubstitution
    ? 'Zmocněnec je oprávněn pověřit dalšího zástupce (substituce); odpovídá za řádný výběr jeho osoby (§ 438 OZ).'
    : 'Zmocněnec není oprávněn udělit plnou moc na místo sebe třetí osobě (zákaz substituce).';

  const sections: ContractSection[] = [
    {
      title: 'PLNÁ MOC',
      body: [
        'Tato plná moc je udělována podle § 441 a násl. zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        `Datum udělení: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. ZMOCNITEL',
      body: [
        `Jméno a příjmení / název: ${asText(d.principalName)}`,
        `Datum narození / IČO: ${asText(d.principalId, '—')}`,
        `Trvalé bydliště / sídlo: ${asText(d.principalAddress)}`,
        d.principalEmail ? `E-mail: ${asText(d.principalEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. ZMOCNĚNEC',
      body: [
        `Jméno a příjmení / název: ${asText(d.agentName)}`,
        `Datum narození / IČO: ${asText(d.agentId, '—')}`,
        `Trvalé bydliště / sídlo: ${asText(d.agentAddress)}`,
        d.agentEmail ? `E-mail: ${asText(d.agentEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. ROZSAH A PŘEDMĚT ZMOCNĚNÍ',
      body: [
        `Zmocnitel tímto zmocňuje zmocněnce, aby ho zastupoval a jeho jménem a na jeho účet jednal v záležitosti:`,
        scopeDesc(),
        d.poaType === 'court' && d.allowSubstitution ? substitutionClause + ' Je-li zmocněnec obecným zmocněncem podle § 27 odst. 1 občanského soudního řádu, musí jednat osobně i při sjednané možnosti substituce.' : substitutionClause,
      ],
    },
    {
      title: 'IV. PLATNOST PLNÉ MOCI',
      body: [
        validityClause,
        'Plná moc zaniká také smrtí zmocnitele nebo zmocněnce, a je-li některým z nich právnická osoba, jejím zánikem, ledaže bylo ujednáno něco jiného (§ 448 odst. 1 OZ).',
        'Zmocnitel může plnou moc kdykoli odvolat. Dokud není odvolání zmocněnci známo, má jeho právní jednání tytéž účinky, jako by zmocnění ještě trvalo; nemůže se toho však dovolat strana, která o odvolání věděla, nebo měla a mohla vědět (§ 448 odst. 2 OZ).',
      ],
    },
    {
      title: 'V. PROHLÁŠENÍ ZMOCNITELE A POVINNOSTI ZMOCNĚNCE',
      body: [
        'Zmocnitel prohlašuje, že:',
        'a) uděluje tuto plnou moc svobodně, vážně a bez donucení,',
        'b) je plně způsobilý k právnímu jednání,',
        'c) si je vědom rozsahu udělených oprávnění a jejich právních důsledků.',
        hasPremiumClauses ? 'Je-li pro zamýšlené jednání vyžadován úředně ověřený podpis, nechá zmocnitel podpis ověřit u notáře, na Czech POINTu nebo na matrice. Některé instituce mohou požadovat vlastní formulář nebo další podmínky podle zvláštních předpisů či interních pravidel.' : '',
        'Zmocněnec je povinen jednat s péčí řádného hospodáře a v nejlepším zájmu zmocnitele; o každém právním jednání učiněném v rámci zmocnění je zmocněnec povinen zmocnitele bez zbytečného odkladu informovat.',
        'Po odvolání nebo jiném zániku zmocnění je zmocněnec povinen bez zbytečného odkladu vrátit zmocniteli originál plné moci.',
      ].filter(Boolean) as string[],
    },
  ];

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    {
      title: 'VI. ÚŘEDNÍ OVĚŘENÍ PODPISU A PRÁVNÍ ÚČINKY VŮČI TŘETÍM STRANÁM',
      body: [
        'Podle § 441 odst. 2 OZ musí mít plná moc stejnou zvláštní formu jako zastoupené právní jednání; vyžaduje-li zákon veřejnou listinu, postačí zpravidla písemná plná moc s úředně ověřeným podpisem. Ověření podpisu lze provést u notáře, na Czech POINTu nebo na matrice. Nad rámec zákona může konkrétní soud, úřad, banka nebo jiný příjemce požadovat vlastní formulář či další náležitosti.',
        'Zmocněnec předkládá třetím osobám svůj stejnopis nebo úředně ověřenou kopii; po zániku zmocnění stejnopis bez zbytečného odkladu vrátí zmocniteli a své kopie zničí.',
        'Dal-li zmocnitel třetí osobě najevo, že zmocněnce zmocnil, může se vůči ní zániku zmocnění dovolat, jen pokud jí ho před jednáním zmocněnce oznámil nebo pokud o něm tato osoba při jednání věděla (§ 444 odst. 2 OZ). Odvolání je proto vhodné písemně oznámit i třetím osobám, u kterých byla plná moc uplatněna.',
        'Tato plná moc je sepsána ve dvou stejnopisech; jeden si ponechá zmocnitel, druhý obdrží zmocněnec jako průkazní listinu. Zmocnitel je oprávněn pořídit další úředně ověřené stejnopisy podle potřeby.',
      ],
    },
    {
      title: 'VII. SANKCE PŘI PŘEKROČENÍ ZMOCNĚNÍ A ZÁKAZ STŘETU ZÁJMŮ',
      body: [
        'Zmocněnec nesmí jednat ve věci, ve které je sám stranou nebo má na výsledku přímý či nepřímý zájem (zákaz tzv. self-dealing). Toto omezení neplatí, pokud zmocnitel udělil k takovému jednání předchozí výslovný písemný souhlas s vědomím všech relevantních okolností.',
        d.allowSubstitution ? '' : 'Zmocněnec nesmí udělit substituci (postoupení plné moci na třetí osobu) bez předchozího písemného souhlasu zmocnitele. Pokud substituci udělí v rozporu s tímto ustanovením, odpovídá za jednání substituta jako za své vlastní.',
        d.agentPenalty && Number(d.agentPenalty) > 0
          ? `Za škodu způsobenou překročením rozsahu zmocnění nebo nedbalým výkonem plné moci odpovídá zmocněnec zmocniteli za prokazatelně způsobenou škodu (§ 2913 OZ). Dojde-li k vědomému překročení rozsahu zmocnění, je zmocněnec povinen zaplatit zmocniteli smluvní pokutu ve výši ${formatAmount(d.agentPenalty)} Kč; zaplacením pokuty není dotčen nárok na náhradu vzniklé škody.`
          : 'Za škodu způsobenou překročením rozsahu zmocnění nebo nedbalým výkonem plné moci odpovídá zmocněnec zmocniteli za prokazatelně způsobenou škodu (§ 2913 OZ). Při vědomém překročení zmocnění je zmocněnec povinen vrátit přijatá plnění a nahradit zmocniteli vzniklou škodu, včetně účelně vynaložených nákladů na uplatnění práv.',
        'Překročí-li zmocněnec zástupčí oprávnění a zmocnitel s tím nesouhlasí, oznámí to osobě, se kterou zmocněnec jednal, bez zbytečného odkladu poté, co se o jednání dozvěděl; jinak platí, že překročení schválil, ledaže tato osoba měla a mohla z okolností bez pochybností poznat, že zmocněnec oprávnění zjevně překračuje (§ 446 OZ). Není-li jednání schváleno, je z něj zavázán zmocněnec sám a osoba, která byla v dobré víře, po něm může požadovat splnění, nebo náhradu škody (§ 440 odst. 2 OZ).',
      ].filter(Boolean) as string[],
    },
  ] : [];

  sections.push(...premiumContent);
  sections.push({
    title: `${hasPremiumClauses ? 'VIII' : 'VI'}. ZÁVĚREČNÁ USTANOVENÍ`,
    body: [
      'Tato listina se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
      'Plná moc nabývá účinnosti podpisem zmocnitele a zaniká splněním zmocnění, uplynutím doby, odvoláním zmocnitelem, výpovědí zmocněnce nebo smrtí či zánikem některé ze stran (§ 448 OZ).',
      'Zmocněnec svým podpisem potvrzuje, že zmocnění přijímá a že souhlasí s povinnostmi uvedenými v této listině.',
      'Omezení nebo rozšíření rozsahu zmocnění je platné pouze písemnou formou.',
      'Neplatnost jednotlivého ustanovení nemá vliv na platnost ostatních ustanovení.',
    ],
  });
  sections.push({ title: `${hasPremiumClauses ? 'IX' : 'VII'}. PODPISY`, body: [] });

  return attachTranslations(sections, buildPowerOfAttorneyTranslationsBySection(d, hasPremiumClauses));
}

// ─────────────────────────────────────────────
//  UZNÁNÍ DLUHU
// ─────────────────────────────────────────────
function buildDebtAcknowledgmentSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const debtOrigin = d.debtOrigin === 'loan'
    ? `Dluh vznikl na základě smlouvy o zápůjčce / půjčky ze dne ${formatDate(d.debtDate, 'neuvedeno')}.`
    : d.debtOrigin === 'invoice'
    ? d.legalTemplateVersion !== 1
      ? `Dluh za ${asText(d.debtOriginCustom)} byl vyúčtován fakturou č. ${asText(d.invoiceNumber)} ze dne ${formatDate(d.debtDate)}.`
      : `Dluh vznikl nezaplacením faktury č. ${asText(d.invoiceNumber, 'neuvedeno')} ze dne ${formatDate(d.debtDate, 'neuvedeno')}.`
    : d.debtOrigin === 'damage'
    ? d.legalTemplateVersion !== 1
      ? `Dluh vznikl z povinnosti nahradit škodu způsobenou dne ${formatDate(d.debtDate)}. Popis škodní události: ${asText(d.debtOriginCustom)}.`
      : `Dluh vznikl jako náhrada škody způsobené dne ${formatDate(d.debtDate, 'neuvedeno')}.`
    : `Dluh vznikl z titulu: ${asText(d.debtOriginCustom, 'neuvedeno')} (dne ${formatDate(d.debtDate, 'neuvedeno')}).`;

  const repaymentDesc = d.repaymentType === 'installments'
    ? d.legalTemplateVersion !== 1 ? installmentTerms(d, false) : `Dlužník se zavazuje splácet dluh v ${asText(d.installmentCount, 'neuvedeno')} pravidelných měsíčních ${Number(d.installmentCount) === 1 ? 'splátce' : 'splátkách'} po ${formatAmount(d.installmentAmount)} Kč, ${Number(d.installmentCount) === 1 ? 'splatné' : 'splatných vždy'} k ${asText(d.paymentDay, '15')}. dni ${Number(d.installmentCount) === 1 ? 'příslušného' : 'každého'} měsíce, počínaje ${formatDate(d.firstPaymentDate, 'neuvedeno')}.`
    : `Dlužník se zavazuje uhradit celou dlužnou částku nejpozději dne ${formatDate(d.repaymentDate, 'neuvedeno')} jednorázově.`;

  const interestClause = d.interestRate && Number(d.interestRate) > 0
    ? `Pro případ prodlení se sjednává úrok z prodlení ve výši ${formatCsNumber(d.interestRate)} % p. a. z dlužné částky, a to ode dne následujícího po dni splatnosti do zaplacení.`
    : 'Pro případ prodlení platí zákonný úrok z prodlení (§ 1970 OZ a nařízení vlády č. 351/2013 Sb.).';

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    {
      title: 'IV. SOUČINNOST K NOTÁŘSKÉMU ZÁPISU SE SVOLENÍM K VYKONATELNOSTI',
      body: [
        'Dlužník výslovně souhlasí s tím, aby toto uznání dluhu bylo na výzvu věřitele sepsáno formou notářského zápisu se svolením k přímé vykonatelnosti podle § 71a odst. 2, případně § 71b zákona č. 358/1992 Sb., notářský řád. Tato listina sama o sobě přímou vykonatelnost nezakládá; tu zakládá až notářský zápis pořízený dle tohoto ujednání.',
        'Dlužník se zavazuje dostavit se k notáři určenému dohodou stran (popř. zvolenému věřitelem) do 30 dnů od písemné výzvy věřitele a poskytnout součinnost potřebnou k sepsání notářského zápisu, včetně předložení dokladu totožnosti a podkladů osvědčujících existenci a výši dluhu.',
        'Nedostaví-li se dlužník bez vážného důvodu nebo neposkytne-li součinnost ve lhůtě dle předchozího odstavce, je věřitel oprávněn požadovat náhradu účelně vynaložených nákladů na pořízení zápisu a sjednání náhradního termínu.',
        'Na základě notářského zápisu se svolením k přímé vykonatelnosti je věřitel oprávněn navrhnout exekuci nebo výkon rozhodnutí bez předchozího nalézacího řízení (§ 40 odst. 1 písm. d) zákona č. 120/2001 Sb., exekuční řád, a § 274 odst. 1 písm. e) o. s. ř.). Nedojde-li k sepsání notářského zápisu, není dotčeno právo věřitele uplatnit pohledávku v běžném soudním řízení.',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Toto uznání dluhu (dále jen „listina") je sepsáno podle § 2053 zákona č. 89/2012 Sb., občanský zákoník (dále jen „OZ").',
        'Uznáním dluhu začíná běžet desetiletá promlčecí lhůta; je-li v uznání určena doba plnění, běží od posledního dne této doby (§ 639 OZ). U jednotlivých splátek běží desetiletá lhůta od jejich splatnosti; stane-li se pro nesplnění některé splátky splatný celý dluh, běží pro celý dluh ode dne splatnosti nesplněné splátky (§ 641 OZ).',
        `Datum sepsání listiny: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. ÚČASTNÍCI',
      body: [
        `Věřitel: ${asText(d.creditorName)}, nar./IČO: ${asText(d.creditorId, '—')}, bytem/sídlo: ${asText(d.creditorAddress)}`,
        d.creditorEmail ? `E-mail věřitele: ${asText(d.creditorEmail)}` : '',
        `Dlužník: ${asText(d.debtorName)}, nar./IČO: ${asText(d.debtorId, '—')}, bytem/sídlo: ${asText(d.debtorAddress)}`,
        d.debtorEmail ? `E-mail dlužníka: ${asText(d.debtorEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. UZNÁNÍ DLUHU',
      body: [
        `Dlužník tímto výslovně uznává co do důvodu i výše, že dluží věřiteli peněžitou částku ve výši ${formatAmount(d.debtAmount)} ${asText(d.currency, 'Kč')}${d.debtAmountWords ? ` (slovy: ${d.debtAmountWords})` : ''}.`,
        debtOrigin,
        interestClause,
        'Dlužník prohlašuje, že dluh existuje, jeho výše ke dni sepsání listiny je správná a že mu ke dni sepsání nejsou známy pohledávky vůči věřiteli způsobilé k započtení (§ 1982 OZ), kterými by byl oprávněn výši uznaného dluhu snížit.',
      ],
    },
    {
      title: 'III. ZPŮSOB A TERMÍN SPLACENÍ',
      body: [
        repaymentDesc,
        ...(d.legalTemplateVersion !== 1 ? [cashPaymentNotice] : []),
        d.bankAccount ? `Platby budou zasílány na bankovní účet věřitele č. ${asText(d.bankAccount)}, VS: ${asText(d.variableSymbol, '—')}.` : '',
        d.repaymentType === 'installments' ? 'Plnění se započte nejprve na náklady již určené, pak na úroky z prodlení, poté na úroky a nakonec na jistinu; je-li dlužník spotřebitelem v prodlení, započte se na náklady již určené, pak na jistinu, poté na úroky a nakonec na úroky z prodlení (§ 1932 OZ).' : '',
        `Při prodlení s úhradou sjednané splátky nebo celkové dlužné částky je dlužník povinen zaplatit věřiteli smluvní pokutu ve výši ${asText(d.latePenalty, '0,05')} % z dlužné částky za každý den prodlení.`,
        d.repaymentType === 'installments' ? 'Věřitel je oprávněn písemným oznámením požadovat zaplacení celého zbývajícího dluhu, neuhradí-li dlužník některou splátku ani do 10 dnů po její splatnosti; toto právo může uplatnit nejpozději do splatnosti nejbližší následující splátky (§ 1931 OZ).' : '',
      ].filter(Boolean) as string[],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? 'V' : 'IV'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Tato listina se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        disputeClause(d),
        'Listina je vyhotovena ve dvou stejnopisech; věřitel a dlužník obdrží po jednom stejnopisu.',
        d.legalTemplateVersion !== 1
          ? 'Písemné uznání dluhu je jednostranné právní jednání dlužníka a je účinné, jakmile dojde věřiteli. Změnu splatnosti, smluvní pokutu a další nová ujednání strany sjednávají podpisem obou stran.'
          : 'Tato listina je sama o sobě závazná a není podmíněna splněním žádné jiné podmínky. Dílčí plnění dluhu tuto listinu neruší a nemá vliv na platnost uznání zbývající části dluhu.',
        'Neplatnost jednotlivého ustanovení nemá vliv na platnost ostatních ustanovení listiny.',
        'Platební neschopnost ani finanční obtíže dlužníka nepředstavují okolnost vyšší moci a nezbavují dlužníka povinnosti uhradit uznaný dluh.',
        'Změny a doplnění této listiny jsou platné pouze ve formě písemného, číslovaného a oběma stranami podepsaného dodatku.',
      ],
    },
  ];

  sections.push({ title: `${hasPremiumClauses ? 'VI' : 'V'}. PODPISY`, body: [] });
  return sections;
}

// ─────────────────────────────────────────────
//  SMLOUVA O SPOLUPRÁCI
// ─────────────────────────────────────────────
function buildCooperationContractSections(d: StoredContractData): ContractSection[] {
  const { hasPremiumClauses } = resolveTierFeatures(d);
  const revenueDesc = d.revenueModel === 'revenue_share'
    ? `Smluvní strany si rozdělí příjmy z předmětu spolupráce v poměru ${asText(d.revenueShareA, '50')} % pro ${asText(d.partyAName, 'Stranu A')} a ${asText(d.revenueShareB, '50')} % pro ${asText(d.partyBName, 'Stranu B')}. Základem pro výpočet jsou skutečně přijaté platby (bez DPH) za příslušné zúčtovací období. Vyúčtování se provádí ${asText(d.settlementPeriod, 'měsíčně')}, vždy do 15. dne kalendářního měsíce následujícího po skončení zúčtovacího období.`
    : d.revenueModel === 'fixed_fee'
    ? `Za spolupráci náleží ${asText(d.partyBName, 'Straně B')} pevná odměna ve výši ${formatAmount(d.fixedFee)} Kč/měsíčně (bez DPH).`
    : `Způsob odměňování: ${asText(d.revenueDesc, 'neuvedeno')}`;

  const ipClause = d.ipSharing === 'joint'
    ? `K výsledkům spolupráce chráněným autorským právem poskytuje každá strana druhé straně bezúplatnou nevýhradní licenci ke všem způsobům užití${d.legalTemplateVersion === 1 ? '' : ' známým v době uzavření smlouvy'}, časově, územně a množstevně neomezenou, včetně práva výsledek upravovat, spojit s jiným dílem a poskytnout podlicenci (§ 2358 a násl. OZ). Ostatní převoditelná práva k výsledkům spolupráce náleží stranám rovným dílem, není-li dohodnuto jinak.`
    : d.ipSharing === 'partyA'
    ? `K výsledkům spolupráce chráněným autorským právem poskytuje ${asText(d.partyBName, 'Strana B')} (Strana B) Straně A výhradní licenci ke všem způsobům užití${d.legalTemplateVersion === 1 ? '' : ' známým v době uzavření smlouvy'}, časově, územně a množstevně neomezenou, včetně práva výsledek upravovat, spojit s jiným dílem a poskytnout podlicenci (§ 2358 a násl. OZ). Odměna za licenci je zahrnuta v odměňování podle čl. IV. Ostatní převoditelná práva k výsledkům spolupráce náleží Straně A.`
    : `Každá strana si zachovává výhradní vlastnictví k těm výsledkům, které vytvořila samostatně. Ke společně vytvořeným výsledkům mají strany právo společně.`;

  const premiumContent: ContractSection[] = hasPremiumClauses ? [
    {
      title: 'VIII. OCHRANA OBCHODNÍHO TAJEMSTVÍ A NON-SOLICITATION',
      body: [
        ...(d.legalTemplateVersion === 1 ? [] : [protectedDisclosure]),
        'Každá ze smluvních stran je povinna zachovávat mlčenlivost o důvěrných informacích druhé strany, a to po dobu trvání smlouvy a dále 3 roky po jejím skončení.',
        d.ndaPenalty && Number(d.ndaPenalty) > 0
          ? `Za každý případ porušení mlčenlivosti je porušující strana povinna zaplatit druhé straně smluvní pokutu ve výši ${formatAmount(d.ndaPenalty)} Kč.`
          : 'Za každý případ porušení mlčenlivosti odpovídá porušující strana druhé straně za vzniklou škodu v plném rozsahu, včetně ušlého zisku a účelně vynaložených nákladů na zjednání nápravy.',
        d.nonCompete ? d.legalTemplateVersion !== 1
          ? contactProtection(`${asText(d.nonCompetePeriod, '12')} měsíců`)
          : `Po dobu trvání smlouvy a ${asText(d.nonCompetePeriod, '12')} měsíců po jejím skončení se každá ze smluvních stran zavazuje nepřistupovat ke klíčovým zaměstnancům, zákazníkům ani dodavatelům druhé strany za účelem navázání přímé spolupráce mimo rámec této smlouvy (non-solicitation / zákaz přetahování).` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'IX. ŘEŠENÍ SPORŮ — DVOUSTUPŇOVÁ ESKALACE',
      body: [
        '1. stupeň — eskalace na statutární zástupce: vznikne-li mezi stranami spor, oznámí jej strana písemně druhé straně; statutární zástupci obou stran (nebo jimi pověřené osoby s rozhodovací pravomocí) jsou povinni do 15 pracovních dnů od oznámení vyvinout úsilí o smírné vyřešení.',
        '2. stupeň — mediace nebo soudní řízení: nedojde-li ke smírnému vyřešení v rámci 1. stupně do 30 dnů od oznámení sporu, mohou strany využít mediaci dle zákona č. 202/2012 Sb. nebo se obrátit na věcně a místně příslušný soud České republiky.',
        'Tímto ujednáním není dotčeno právo kterékoli strany domáhat se předběžných opatření u soudu, je-li to potřebné k ochraně jejích práv.',
      ],
    },
  ] : [];

  const sections: ContractSection[] = [
    {
      title: 'PREAMBULE',
      body: [
        'Tato smlouva o spolupráci (dále jen „smlouva") je uzavírána podle § 1746 odst. 2 zákona č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů (dále jen „OZ").',
        `Datum uzavření smlouvy: ${d.contractDate ? formatDate(d.contractDate) : today()}`,
      ],
    },
    {
      title: 'I. SMLUVNÍ STRANY',
      body: [
        `Strana A: ${asText(d.partyAName)}, IČO/nar.: ${asText(d.partyAId, '—')}, sídlo/bytem: ${asText(d.partyAAddress)}`,
        d.partyAEmail ? `E-mail Strany A: ${asText(d.partyAEmail)}` : '',
        `Strana B: ${asText(d.partyBName)}, IČO/nar.: ${asText(d.partyBId, '—')}, sídlo/bytem: ${asText(d.partyBAddress)}`,
        d.partyBEmail ? `E-mail Strany B: ${asText(d.partyBEmail)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'II. PŘEDMĚT SPOLUPRÁCE',
      body: [
        `Smluvní strany se dohodly na spolupráci v oblasti: ${asText(d.cooperationScope, 'neuvedeno')}`,
        d.cooperationDetails ? `Podrobný popis předmětu spolupráce: ${asText(d.cooperationDetails)}` : '',
        `Cíl spolupráce: ${asText(d.cooperationGoal, 'neuvedeno')}`,
        d.startDate ? `Zahájení spolupráce: ${formatDate(d.startDate)}` : '',
      ].filter(Boolean) as string[],
    },
    {
      title: 'III. PŘÍSPĚVKY SMLUVNÍCH STRAN',
      body: [
        `${asText(d.partyAName, 'Strana A')} přispívá: ${asText(d.partyAContribution, 'know-how, obchodní kontakty, pracovní kapacita')}`,
        `${asText(d.partyBName, 'Strana B')} přispívá: ${asText(d.partyBContribution, 'technologie, vybavení, finanční prostředky')}`,
        'Každá strana se zavazuje věnovat spolupráci dohodnutý čas a zdroje a informovat druhou stranu o pokroku i překážkách.',
      ],
    },
    {
      title: 'IV. ODMĚŇOVÁNÍ A ROZDĚLENÍ VÝNOSŮ',
      body: [revenueDesc, ...(d.legalTemplateVersion === 1 ? [] : [personalDataTerms])],
    },
    {
      title: 'V. ŘÍZENÍ A ROZHODOVÁNÍ',
      body: [
        'Smluvní strany se zavazují rozhodovat o klíčových otázkách spolupráce konsensuálně. Každá strana má jeden hlas; v případě rovnosti hlasů se strany zavazují do 10 pracovních dnů hledat smírné řešení.',
        d.coordinatorName ? `Koordinátor/vedoucí spolupráce: ${asText(d.coordinatorName)}. Koordinátor je oprávněn činit operativní rozhodnutí v rozsahu sjednaném touto smlouvou.` : '',
        'Každá strana je oprávněna jednat jménem spolupráce (tj. uzavírat smlouvy a přijímat závazky s dopadem na obě strany) pouze v rozsahu, který byl výslovně předem písemně odsouhlasen druhou stranou.',
        'Strany se zavazují konat pravidelné koordinační schůzky, a to alespoň jednou za kalendářní měsíc, a vést zápis z každé schůzky.',
      ].filter(Boolean) as string[],
    },
    {
      title: 'VI. TRVÁNÍ A UKONČENÍ SMLOUVY',
      body: [
        d.durationType === 'fixed'
          ? `Smlouva se uzavírá na dobu určitou do ${formatDate(d.endDate, 'neuvedeno')}.`
          : `Smlouva se uzavírá na dobu neurčitou. Každá strana ji může vypovědět; výpovědní doba činí ${monthsText(asText(d.noticePeriod, '3'))}.`,
        'Smlouva může být ukončena okamžitě vzájemnou dohodou nebo při podstatném porušení povinností jednou ze stran.',
        'V případě ukončení spolupráce se strany vypořádají vzájemné pohledávky, dluhy a nedokončené výstupy do 60 dnů od zániku smlouvy. Každá strana je oprávněna ze vzájemného vypořádání odečíst prokázané pohledávky vůči druhé straně (§ 1982 OZ).',
      ],
    },
    {
      title: 'VII. PRÁVA DUŠEVNÍHO VLASTNICTVÍ',
      body: [
        ipClause,
        'Předexistující práva duševního vlastnictví každé strany (background IP — software, databáze, know-how, metodiky vytvořené před uzavřením smlouvy) zůstávají výhradním vlastnictvím dané strany a touto smlouvou nepřecházejí na druhou stranu.',
        d.ipSharing === 'partyA'
          ? 'Licence Strany A podle tohoto článku trvá i po ukončení spolupráce z jakéhokoli důvodu.'
          : 'Při ukončení spolupráce z jakéhokoli důvodu si každá strana zachovává práva k výsledkům, které vytvořila samostatně. K výsledkům vzniklým společně si strany navzájem udělují trvalou, nevýhradní a bezúplatnou licenci k jejich dalšímu využití v rozsahu, v jakém byly v rámci spolupráce využívány. Podrobné vypořádání společně vzniklého IP bude dohodnuto písemně do 30 dnů od zániku smlouvy.',
      ],
    },
    ...premiumContent,
    {
      title: `${hasPremiumClauses ? 'X' : 'VIII'}. ZÁVĚREČNÁ USTANOVENÍ`,
      body: [
        'Smlouva se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb., občanský zákoník, ve znění pozdějších předpisů.',
        // V premium režimu je řešení sporů již samostatně v IX. — zde by duplikovalo.
        ...(hasPremiumClauses ? [] : [disputeClause(d)]),
        'Tato smlouva představuje úplné ujednání o spolupráci, rozdělení výnosů, rozhodování a IP režimu a nahrazuje veškerá předchozí ujednání stran v tomto rozsahu.',
        'Smlouva je vyhotovena ve dvou stejnopisech; Strana A a Strana B obdrží po jednom stejnopisu.',
        'Veškeré změny jsou platné pouze ve formě písemných, číslovaných a podepsaných dodatků.',
        'Je-li jakékoli ustanovení smlouvy neplatné nebo nevymahatelné, ostatní ustanovení zůstávají v plné platnosti a účinnosti.',
        infrastructureClause(d.legalTemplateVersion),
      ],
    },
  ];

  sections.push({ title: `${hasPremiumClauses ? 'XI' : 'IX'}. PODPISY`, body: [] });
  return sections;
}

// ─────────────────────────────────────────────
//  DISPATCHER
// ─────────────────────────────────────────────
export function buildContractSections(input: StoredContractData): ContractSection[] {
  const data = normalizeMoneyFields(input);
  if (data.legalTemplateVersion !== 1 && (data.contractType === 'debt_acknowledgment' || loanUsesCurrentTerms(data) && data.contractType === 'loan')) {
    if (typeof data.interestRate === 'string') data.interestRate = data.interestRate.replace(',', '.');
    if (typeof data.prepaymentFee === 'string') data.prepaymentFee = data.prepaymentFee.replace(',', '.');
  }
  switch (data.contractType) {
    case 'gift':
      return buildGiftContractSections(data);
    case 'work_contract':
      return buildWorkContractSections(data);
    case 'car_sale':
      return buildCarContractSections(data);
    case 'lease':
      return buildLeaseContractSections(data);
    case 'loan':
      return buildLoanContractSections(data);
    case 'nda':
      return buildNdaContractSections(data);
    case 'general_sale':
      return buildGeneralSaleContractSections(data);
    case 'employment':
      return buildEmploymentContractSections(data);
    case 'dpp':
      return buildDppContractSections(data);
    case 'service':
      return buildServiceContractSections(data);
    case 'sublease':
      return buildSubleaseContractSections(data);
    case 'power_of_attorney':
      return buildPowerOfAttorneyContractSections(data);
    case 'debt_acknowledgment':
      return buildDebtAcknowledgmentSections(data);
    case 'cooperation':
      return buildCooperationContractSections(data);
    default: {
      // Exhaustive check — TypeScript zajistí, že při přidání nového ContractType
      // dostaneme chybu kompilace, pokud zapomeneme doplnit case.
      const _exhaustive: never = data.contractType;
      throw new Error(`Neznámý typ smlouvy: ${_exhaustive}`);
    }
  }
}
