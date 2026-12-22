import {
  COMPLETE_ARCHIVE_DAYS,
  COMPLETE_UPSELL_DELTA_CZK,
  getTierArchiveDays,
  getTierPriceLabel,
  normalizePricingTier,
  type PricingTier,
} from './pricing';
import type { PriceBand } from './analytics';
import type { ContractType } from './contracts';
import { isFeatureEnabled, type FeatureFlagKey } from './feature-flags';
import { getTierIncludedItems } from './tier-copy';
import {
  getLocalizedFlagGatedOutputs,
  getLocalizedIncludedItems,
  getLocalizedPackagePresentation,
} from './i18n/pricing-locale';

export type ThematicPackageKey =
  | 'landlord'
  | 'vehicle_sale'
  | 'employer_start'
  | 'work_order';

export type ThematicPackageConfig = {
  key: ThematicPackageKey;
  slug: string;
  href: string;
  title: string;
  shortTitle: string;
  priceCzk: number;
  priceLabel: string;
  badge: string;
  contractType: ContractType;
  defaultTier: 'complete';
  archiveDays: typeof COMPLETE_ARCHIVE_DAYS;
  intro: string;
  perex: string;
  comparisonNote: string;
  /** Obsah balíčku jednou větou pro řádek na homepage. */
  contentsNote: string;
  suitableFor: string;
  cta: string;
  builderTitle: string;
  builderDescription: string;
  checkoutDescription: string;
  includedOutputs: readonly string[];
  includesDocx?: boolean;
};

export const THEMATIC_PACKAGE_CONFIG: Record<
  ThematicPackageKey,
  ThematicPackageConfig
> = {
  landlord: {
    key: 'landlord',
    slug: 'balicek-pronajimatel',
    href: '/balicek-pronajimatel',
    title: 'Balíček pro pronajímatele',
    shortTitle: 'Pronajímatel',
    priceCzk: 299,
    priceLabel: '299 Kč',
    badge: 'Tematický balíček',
    contractType: 'lease',
    defaultTier: 'complete',
    archiveDays: COMPLETE_ARCHIVE_DAYS,
    intro:
      'Praktické řešení pro standardní pronájem bytu nebo domu. Nájemní smlouva, související podklady k předání a potvrzení o převzetí kauce na jednom místě.',
    perex:
      'Balíček navazuje na nájemní smlouvu v komplexní variantě a doplňuje ji o podklady, které se při předání bytu používají nejčastěji.',
    comparisonNote:
      'Oproti samostatné nájemní smlouvě obsahuje i související podklady pro standardní předání bytu a převzetí kauce.',
    contentsNote: 'Nájemní smlouva, předávací protokol a potvrzení o převzetí kauce.',
    suitableFor:
      'Vhodné pro pronajímatele, kteří chtějí připravit hlavní dokument i navazující podklady k podpisu a předání bytu v jednom kroku.',
    cta: 'Pokračovat k balíčku pro pronajímatele',
    builderTitle: 'Balíček pro pronajímatele',
    builderDescription:
      'Součástí výstupu bude nájemní smlouva v komplexní variantě, předávací protokol, potvrzení o převzetí kauce a praktické podklady k podpisu a předání.',
    checkoutDescription:
      'Nájemní smlouva v komplexní variantě se souvisejícími podklady pro standardní pronájem bytu nebo domu.',
    includedOutputs: [
      'Nájemní smlouva v komplexní variantě',
      'Předávací protokol jako příloha ke smlouvě',
      'Potvrzení o převzetí kauce',
      'Praktické podklady k podpisu a předání',
      `Dostupnost odkazu ke stažení ${COMPLETE_ARCHIVE_DAYS} dní`,
    ],
  },
  vehicle_sale: {
    key: 'vehicle_sale',
    slug: 'balicek-prodej-vozidla',
    href: '/balicek-prodej-vozidla',
    title: 'Balíček pro prodej vozidla',
    shortTitle: 'Prodej vozidla',
    priceCzk: 299,
    priceLabel: '299 Kč',
    badge: 'Tematický balíček',
    contractType: 'car_sale',
    defaultTier: 'complete',
    archiveDays: COMPLETE_ARCHIVE_DAYS,
    intro:
      'Praktické řešení pro standardní převod vozidla mezi prodávajícím a kupujícím. Kupní smlouva, předávací protokol, potvrzení o převzetí vozidla a podklady k převodu v jednom výstupu.',
    perex:
      'Balíček navazuje na kupní smlouvu na vozidlo v komplexní variantě a doplňuje ji o související podklady, které se při předání a převodu používají nejčastěji.',
    comparisonNote:
      'Oproti samostatné kupní smlouvě na vozidlo obsahuje i podklady pro fyzické předání vozidla, klíčů a dokladů.',
    contentsNote: 'Kupní smlouva, předávací protokol a potvrzení o převzetí vozidla, klíčů a dokladů.',
    suitableFor:
      'Vhodné pro prodávající i kupující, kteří chtějí zachytit standardní převod vozidla přehledně a v návaznosti na předání všech důležitých podkladů.',
    cta: 'Pokračovat k balíčku pro prodej vozidla',
    builderTitle: 'Balíček pro prodej vozidla',
    builderDescription:
      'Součástí výstupu bude kupní smlouva na vozidlo v komplexní variantě, předávací protokol, potvrzení o převzetí vozidla, klíčů a dokladů a praktické podklady k převodu.',
    checkoutDescription:
      'Kupní smlouva na vozidlo v komplexní variantě se souvisejícími podklady pro standardní převod a předání vozidla.',
    includedOutputs: [
      'Kupní smlouva na vozidlo v komplexní variantě',
      'Předávací protokol k vozidlu',
      'Potvrzení o převzetí vozidla, klíčů a dokladů',
      'Praktické podklady k převodu a předání',
      `Dostupnost odkazu ke stažení ${COMPLETE_ARCHIVE_DAYS} dní`,
    ],
  },
  employer_start: {
    key: 'employer_start',
    slug: 'balicek-zamestnavatel',
    href: '/balicek-zamestnavatel',
    title: 'Zaměstnavatel Start 2026',
    shortTitle: 'Zaměstnavatel Start',
    priceCzk: 599,
    priceLabel: '599 Kč',
    badge: 'Personální balíček',
    contractType: 'employment',
    defaultTier: 'complete',
    archiveDays: COMPLETE_ARCHIVE_DAYS,
    intro:
      'Ucelený dokumentační balíček pro nástup zaměstnance do běžného pracovního poměru. Pracovní smlouva, informace podle § 37 zákoníku práce a navazující podklady vzniknou z jednoho formuláře.',
    perex:
      'Balíček navazuje na pracovní smlouvu v rozšířené variantě a doplňuje ji o dokumenty, které zaměstnavatel při standardním nástupu zaměstnance typicky potřebuje předat, potvrdit nebo archivovat.',
    comparisonNote:
      'Oproti samostatné pracovní smlouvě obsahuje informační list podle § 37 ZP, podklady k práci na dálku a vybavení, nástupní checklist a editovatelný DOCX.',
    contentsNote: 'Pracovní smlouva, informace podle § 37 ZP, protokol k vybavení a nástupní checklist. PDF i DOCX.',
    suitableFor:
      'Vhodné pro malé zaměstnavatele a HR, kteří nabírají zaměstnance do standardního pracovního poměru v České republice a chtějí připravit hlavní dokument i navazující personální podklady v jednom toku.',
    cta: 'Připravit balíček Zaměstnavatel Start',
    builderTitle: 'Zaměstnavatel Start 2026',
    builderDescription:
      'Součástí výstupu bude pracovní smlouva v rozšířené variantě, samostatná informace podle § 37 ZP, dohoda o práci na dálku při zvoleném home office, protokol k pracovnímu vybavení, nástupní checklist a PDF i DOCX.',
    checkoutDescription:
      'Dokumentační balíček pro standardní nástup zaměstnance včetně informačního listu podle § 37 ZP, navazujících personálních podkladů a DOCX.',
    includedOutputs: [
      'Pracovní smlouva v rozšířené variantě',
      'Informace o obsahu pracovního poměru podle § 37 ZP',
      'Dohoda o práci na dálku při zvoleném home office',
      'Protokol o předání pracovního vybavení',
      'Nástupní checklist zaměstnavatele',
      'PDF a editovatelná DOCX verze',
      `Dostupnost odkazu ke stažení ${COMPLETE_ARCHIVE_DAYS} dní`,
    ],
    includesDocx: true,
  },
  work_order: {
    key: 'work_order',
    slug: 'balicek-zakazka',
    href: '/balicek-zakazka',
    title: 'Zakázka Plus',
    shortTitle: 'Zakázka Plus',
    priceCzk: 399,
    priceLabel: '399 Kč',
    badge: 'Balíček k zakázce',
    contractType: 'work_contract',
    defaultTier: 'complete',
    archiveDays: COMPLETE_ARCHIVE_DAYS,
    intro:
      'Dokumentace ke standardní zakázce mezi objednatelem a zhotovitelem. Smlouva o dílo, předání díla, vícepráce, změny rozsahu a platební harmonogram vzniknou z jednoho formuláře.',
    perex:
      'Balíček navazuje na smlouvu o dílo v rozšířené variantě a doplňuje ji o podklady, které se v průběhu zakázky používají nejčastěji — od odsouhlasení víceprací po předání a akceptaci díla.',
    comparisonNote:
      'Rozšířený dokument řeší vícepráce a předání díla ustanoveními uvnitř smlouvy. Balíček k tomu navíc přidává samostatné dokumenty, které se používají v průběhu zakázky: předávací a akceptační protokol, formulář víceprací, změnový list a přehled platebního harmonogramu.',
    contentsNote: 'Smlouva o dílo, předávací protokol, formulář víceprací, změnový list a platební harmonogram.',
    suitableFor:
      'Vhodné pro řemeslníky, freelancery a menší firmy, které chtějí mít u běžné zakázky připravenou nejen smlouvu, ale i podklady pro změny rozsahu a předání díla.',
    cta: 'Připravit dokumentaci k zakázce',
    builderTitle: 'Zakázka Plus',
    builderDescription:
      'Součástí výstupu bude smlouva o dílo v rozšířené variantě, předávací a akceptační protokol, formulář víceprací, změnový list a platební harmonogram.',
    checkoutDescription:
      'Smlouva o dílo v rozšířené variantě se souvisejícími podklady pro vícepráce, změny rozsahu a předání díla.',
    includedOutputs: [
      'Smlouva o dílo v rozšířené variantě',
      'Předávací a akceptační protokol k dílu',
      'Formulář víceprací k odsouhlasení',
      'Změnový list pro změny rozsahu díla',
      'Přehled platebního harmonogramu',
      `Dostupnost odkazu ke stažení ${COMPLETE_ARCHIVE_DAYS} dní`,
    ],
  },
};

export const THEMATIC_PACKAGES = Object.values(
  THEMATIC_PACKAGE_CONFIG,
) as readonly ThematicPackageConfig[];

/** Coerce unknown draft payload values to a thematic package key. */
export function packageKeyFromUnknown(value: unknown): ThematicPackageKey | null {
  return typeof value === 'string' ? normalizeThematicPackageKey(value) : null;
}

export function normalizeThematicPackageKey(
  value?: string | null,
): ThematicPackageKey | null {
  if (!value) return null;
  const normalized = String(value).trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(THEMATIC_PACKAGE_CONFIG, normalized)
    ? (normalized as ThematicPackageKey)
    : null;
}

/**
 * Balíčky, které se smí nabízet i prodávat pouze se zapnutým feature flagem.
 *
 * Balíček bez nastaveného Stripe Price ID by checkout odmítl až chybou 500,
 * takže neodbavený produkt nesmí projít ani do UI, ani do serverové validace.
 */
const FLAG_GATED_PACKAGES: Partial<Record<ThematicPackageKey, FeatureFlagKey>> = {
  work_order: 'zakazkaPlus',
};

/** Je balíček aktuálně v provozu? Balíčky bez flagu jsou dostupné vždy. */
export function isThematicPackageAvailable(key: ThematicPackageKey): boolean {
  const flag = FLAG_GATED_PACKAGES[key];
  return flag ? isFeatureEnabled(flag) : true;
}

/** Balíčky, které se smí vypsat v nabídce (rozcestníky, katalog, landing pages). */
export function getAvailableThematicPackages(): readonly ThematicPackageConfig[] {
  return THEMATIC_PACKAGES.filter((pkg) => isThematicPackageAvailable(pkg.key));
}

/**
 * Výstupy balíčku, které přibývají až se zapnutým flagem.
 *
 * Vkládají se před poslední dvě položky (praktické podklady a dostupnost
 * odkazu), aby výčet zůstal ve stejném pořadí jako obsah dokumentu.
 */
const FLAG_GATED_OUTPUTS: Partial<
  Record<ThematicPackageKey, { flag: FeatureFlagKey; items: readonly string[] }>
> = {
  vehicle_sale: {
    flag: 'carSaleComplete',
    items: [
      'Plná moc k zápisu změny vlastníka vozidla',
      'Checklist předání vozidla a dokladů',
    ],
  },
};

/**
 * Verze obsahu balíčku.
 *
 * Verze 1 je původní rozsah, verze 2 přidává výstupy z `FLAG_GATED_OUTPUTS`.
 * Zakoupená verze se ukládá do objednávky, takže obsah už zaplaceného
 * dokumentu je neměnný — pozdější vypnutí flagu z něj nic neodebere.
 */
export const PACKAGE_VERSION_BASE = 1;
export const PACKAGE_VERSION_WITH_FLAG_OUTPUTS = 2;

/**
 * Verze, kterou dostane NOVÝ zákazník při dnešním nákupu.
 *
 * Tohle je jediné místo, kde smí feature flag ovlivnit obsah balíčku —
 * rozhoduje o tom, co se právě prodává, nikoli o tom, co dostane někdo,
 * kdo už zaplatil.
 */
export function resolvePurchasablePackageVersion(key: ThematicPackageKey): number {
  const extra = FLAG_GATED_OUTPUTS[key];
  return extra && isFeatureEnabled(extra.flag)
    ? PACKAGE_VERSION_WITH_FLAG_OUTPUTS
    : PACKAGE_VERSION_BASE;
}

/**
 * Verze zakoupeného balíčku z uložené objednávky.
 *
 * Objednávky vzniklé před zavedením verzování údaj neobsahují. Ty spadnou na
 * verzi 1, což je přesně to, co si tehdy koupily — výstupy za flagem se do
 * produkce nikdy nedostaly dřív, než začalo verzování.
 */
export function normalizePackageVersion(value: unknown): number {
  const version = Number(value);
  return Number.isInteger(version) && version >= PACKAGE_VERSION_BASE
    ? version
    : PACKAGE_VERSION_BASE;
}

/**
 * Obsah balíčku pro danou verzi.
 *
 * Bez `version` vrací to, co se právě prodává (merchandising). S `version`
 * vrací obsah zakoupené objednávky, nezávisle na aktuálním stavu flagů.
 */
export function getPackageIncludedOutputs(
  key: ThematicPackageKey,
  options?: {
    baseOutputs?: readonly string[];
    locale?: string | null;
    version?: number;
  },
): readonly string[] {
  const outputs = options?.baseOutputs ?? THEMATIC_PACKAGE_CONFIG[key].includedOutputs;
  const extra = FLAG_GATED_OUTPUTS[key];
  if (!extra) return outputs;

  const version = options?.version ?? resolvePurchasablePackageVersion(key);
  if (version < PACKAGE_VERSION_WITH_FLAG_OUTPUTS) return outputs;

  const items = getLocalizedFlagGatedOutputs(key, options?.locale) ?? extra.items;
  const insertAt = Math.max(0, outputs.length - 2);
  return [...outputs.slice(0, insertAt), ...items, ...outputs.slice(insertAt)];
}

export function getThematicPackageConfig(
  value?: string | null,
): ThematicPackageConfig | null {
  const key = normalizeThematicPackageKey(value);
  return key ? THEMATIC_PACKAGE_CONFIG[key] : null;
}

export function normalizeThematicPackageKeyForContract(
  value: string | null | undefined,
  contractType: ContractType,
): ThematicPackageKey | null {
  const packageConfig = getThematicPackageConfig(value);
  if (!packageConfig || packageConfig.contractType !== contractType) return null;
  return packageConfig.key;
}

/**
 * Balíček pro NOVÝ checkout. Oproti `normalizeThematicPackageKeyForContract`
 * navíc vyžaduje, aby byl produkt v provozu.
 *
 * Dostupnost se smí kontrolovat výhradně tady. Kdyby ji vynucovalo i plnění
 * objednávky, vypnutí produktu by zákazníkovi, který už zaplatil, při dalším
 * stažení vygenerovalo dokument bez zakoupených příloh.
 */
export function resolvePurchasablePackageKeyForContract(
  value: string | null | undefined,
  contractType: ContractType,
): ThematicPackageKey | null {
  const key = normalizeThematicPackageKeyForContract(value, contractType);
  if (!key) return null;
  return isThematicPackageAvailable(key) ? key : null;
}

export function getEffectiveIncludedItems(
  contractType: string | null | undefined,
  tier: PricingTier,
  packageKey?: string | null,
  locale?: string | null,
  /**
   * Zakoupená verze balíčku. Vynechte před nákupem (vypíše se aktuální
   * nabídka); po nákupu vždy předejte uloženou verzi objednávky.
   */
  version?: number,
): readonly string[] {
  const packageConfig = getThematicPackageConfig(packageKey);
  if (packageConfig) {
    const localized = getLocalizedPackagePresentation(packageConfig.key, locale);
    if (localized) {
      return getPackageIncludedOutputs(packageConfig.key, {
        baseOutputs: getLocalizedIncludedItems(contractType, tier, packageKey, locale),
        locale,
        version,
      });
    }
    return getPackageIncludedOutputs(packageConfig.key, { version });
  }
  if (locale && locale !== 'cs') {
    return getLocalizedIncludedItems(contractType, tier, packageKey, locale);
  }
  return getTierIncludedItems(contractType, tier);
}

export function getEffectivePurchaseTitle(
  tier: PricingTier,
  packageKey?: string | null,
  locale?: string | null,
): string {
  const packageConfig = getThematicPackageConfig(packageKey);
  if (packageConfig) {
    const localized = getLocalizedPackagePresentation(packageConfig.key, locale);
    if (localized) return localized.title;
    return packageConfig.title;
  }
  return normalizePricingTier(tier) === 'complete'
    ? 'Rozšířený dokument'
    : 'Základní dokument';
}

export function getEffectivePriceLabel(
  tier: PricingTier,
  packageKey?: string | null,
): string {
  const packageConfig = getThematicPackageConfig(packageKey);
  if (packageConfig) return packageConfig.priceLabel;
  return getTierPriceLabel(tier);
}

/**
 * Stripe Price ID for checkout. The 299 Kč packages share STRIPE_PRICE_ID_PACKAGE;
 * every package on a different price band owns a dedicated Stripe Price and must
 * never fall back to a cheaper one — a missing ID has to fail the checkout loudly
 * rather than quietly undercharge.
 */
export function getStripePriceIdForCheckout(
  tier: string,
  packageKey?: string | null,
): string | undefined {
  const pkg = normalizeThematicPackageKey(packageKey);
  if (pkg === 'employer_start') {
    return process.env.STRIPE_PRICE_ID_EMPLOYER_START;
  }
  if (pkg === 'work_order') {
    return process.env.STRIPE_PRICE_ID_WORK_ORDER;
  }
  if (pkg) {
    return process.env.STRIPE_PRICE_ID_PACKAGE;
  }
  if (tier === 'basic') return process.env.STRIPE_PRICE_ID_BASIC;
  if (tier === 'professional') return process.env.STRIPE_PRICE_ID_PRO;
  if (tier === 'complete' || tier === 'premium') {
    return process.env.STRIPE_PRICE_ID_PREMIUM ?? process.env.STRIPE_PRICE_ID_COMPLETE;
  }
  return process.env.STRIPE_PRICE_ID_BASIC;
}

export function packageIncludesDocx(packageKey?: string | null): boolean {
  return getThematicPackageConfig(packageKey)?.includesDocx === true;
}

export function getEffectivePriceBand(
  tier: PricingTier,
  packageKey?: string | null,
): PriceBand {
  const packageConfig = getThematicPackageConfig(packageKey);
  if (packageConfig) return String(packageConfig.priceCzk) as PriceBand;
  return tier === 'complete' ? '199' : '99';
}

export function getEffectiveArchiveDays(
  tier: PricingTier,
  packageKey?: string | null,
): number {
  const packageConfig = getThematicPackageConfig(packageKey);
  if (packageConfig) return packageConfig.archiveDays;
  return getTierArchiveDays(tier);
}

export function getPackageUpgradeContext(
  packageKey?: string | null,
): string | null {
  const packageConfig = getThematicPackageConfig(packageKey);
  if (!packageConfig) return null;
  const deltaVsBasic = COMPLETE_UPSELL_DELTA_CZK + packageConfig.priceCzk - 199;
  return `${packageConfig.title} rozšiřuje samostatný dokument o související podklady za navýšení ${deltaVsBasic} Kč oproti základní variantě.`;
}
