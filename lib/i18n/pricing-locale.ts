import { normalizeLocale } from '@/lib/locale';
import {
  BASIC_ARCHIVE_DAYS,
  COMPLETE_ARCHIVE_DAYS,
  PRICING_TIER_CONFIG,
  PRICING_UPSELL_COPY,
  type PricingTier,
} from '@/lib/pricing';
import type { ThematicPackageKey } from '@/lib/packages';
import { getTierIncludedItems } from '@/lib/tier-copy';
import { INCLUDED_TRANSLATION_ITEM, includedTranslationLanguage } from '@/lib/translation-offer';

export type LocalizedPricingTier = {
  title: string;
  shortDescription: string;
  badge?: string;
};

export type LocalizedCheckoutCopy = {
  includedHeading: string;
  packageIncludesHeading: string;
  variantIncludesHeading: string;
  basicItems: readonly string[];
  upsellTitle: string;
  upsellDescription: string;
  upsellCta: string;
  purchaseBasic: string;
  purchaseComplete: string;
};

const CHECKOUT_BASE_EN = [
  'PDF document assembled from your inputs',
  'Clear structure for review and signature',
  'Download immediately after verified payment',
] as const;

const CHECKOUT_BASE_UK = [
  'PDF-документ зі ваших даних',
  'Зрозуміла структура для перевірки та підпису',
  'Завантаження одразу після підтвердженої оплати',
] as const;

/** Obsah rozšířené varianty podle typu smlouvy — odpovídá completeIncludes v lib/tier-copy.ts. */
const COMPLETE_EXTRA_EN: Record<string, readonly string[]> = {
  lease: [
    'Extended clauses on service of documents, penalties and party obligations',
    'Annex with signing instructions and apartment handover checklist',
  ],
  sublease: [
    'Extended clauses on the link to the head lease, penalties and service of documents',
    'Annex with signing instructions and premises handover checklist',
  ],
  employment: [
    'Extended clauses on confidentiality, non-competition and employer protection',
    'Annex with signing instructions and onboarding checklist',
  ],
  dpp: [
    'Extended clauses on confidentiality, work results and termination',
    'Annex with signing instructions and onboarding checklist',
  ],
  power_of_attorney: [
    'Extended clauses on signature certification, liability and use towards third parties',
    'Annex with signing instructions and checklist for official use',
  ],
  car_sale: [
    'Extended clauses on vehicle condition, documents and the seller’s declarations',
    'Annex with transfer instructions and vehicle handover checklist',
  ],
};

const COMPLETE_EXTRA_UK: Record<string, readonly string[]> = {
  lease: [
    'Розширені умови про вручення документів, санкції та обов’язки сторін',
    'Додаток з інструкціями для підпису та чеклістом передачі квартири',
  ],
  sublease: [
    'Розширені умови щодо зв’язку з основним договором оренди, санкцій та вручення документів',
    'Додаток з інструкціями для підпису та чеклістом передачі приміщення',
  ],
  employment: [
    'Розширені умови щодо конфіденційності, застереження про неконкуренцію та захисту роботодавця',
    'Додаток з інструкціями для підпису та чеклістом виходу на роботу',
  ],
  dpp: [
    'Розширені умови щодо конфіденційності, результатів роботи та припинення угоди',
    'Додаток з інструкціями для підпису та чеклістом початку роботи',
  ],
  power_of_attorney: [
    'Розширені умови щодо засвідчення підпису, відповідальності та використання щодо третіх осіб',
    'Додаток з інструкціями для підпису та чеклістом для подання до установ',
  ],
  car_sale: [
    'Розширені умови щодо стану автомобіля, документів і заяв продавця',
    'Додаток з інструкціями щодо переоформлення та чеклістом передачі автомобіля',
  ],
};

const DEFAULT_COMPLETE_EXTRA_EN = [
  'Extended clauses depending on the document type',
  'Annex with signing instructions and a checklist',
] as const;

const DEFAULT_COMPLETE_EXTRA_UK = [
  'Розширені умови залежно від типу документа',
  'Додаток з інструкціями для підпису та чеклістом',
] as const;

const PACKAGE_EN: Record<
  ThematicPackageKey,
  { title: string; checkoutDescription: string; includedOutputs: readonly string[] }
> = {
  landlord: {
    title: 'Landlord package',
    checkoutDescription:
      'Extended Czech lease with related handover and deposit documents for a standard apartment or house rental.',
    includedOutputs: [
      'Extended Czech rental agreement',
      'Handover protocol annex',
      'Deposit receipt confirmation',
      'Practical signing and handover notes',
      `Download link available for ${COMPLETE_ARCHIVE_DAYS} days`,
    ],
  },
  vehicle_sale: {
    title: 'Vehicle sale package',
    checkoutDescription:
      'Extended Czech vehicle purchase agreement with handover and transfer documents.',
    includedOutputs: [
      'Extended Czech vehicle purchase agreement',
      'Vehicle handover protocol',
      'Keys and documents receipt confirmation',
      'Practical transfer and handover notes',
      `Download link available for ${COMPLETE_ARCHIVE_DAYS} days`,
    ],
  },
  employer_start: {
    title: 'Employer Start 2026',
    checkoutDescription:
      'Czech employment onboarding pack with the extended employment contract, statutory information sheet, related HR documents and DOCX.',
    includedOutputs: [
      'Extended Czech employment contract',
      'Employment information sheet under § 37 Labour Code',
      'Remote-work agreement when home office is selected',
      'Work-equipment handover record',
      'Employer onboarding checklist',
      'PDF and editable DOCX version',
      `Download link available for ${COMPLETE_ARCHIVE_DAYS} days`,
    ],
  },
  work_order: {
    title: 'Work order package',
    checkoutDescription:
      'Extended Czech contract for work with handover, variation and payment-schedule documents for a standard project.',
    includedOutputs: [
      'Extended Czech contract for work',
      'Handover and acceptance protocol',
      'Variation (additional works) form',
      'Change order sheet',
      'Payment schedule overview',
      `Download link available for ${COMPLETE_ARCHIVE_DAYS} days`,
    ],
  },
};

/**
 * Cizojazyčné znění výstupů, které se u balíčku objeví až se zapnutým flagem.
 * Drží se u ostatní EN kopie, aby překlad nevznikal na dvou místech.
 */
const PACKAGE_UA: typeof PACKAGE_EN = {
  landlord: {
    title: 'Пакет для орендодавця',
    checkoutDescription: 'Розширений чеський договір оренди з документами для передання житла та підтвердження застави.',
    includedOutputs: ['Розширений чеський договір оренди', 'Протокол передання житла', 'Підтвердження отримання застави', 'Практичні вказівки щодо підписання та передання', `Посилання для завантаження доступне ${COMPLETE_ARCHIVE_DAYS} днів`],
  },
  vehicle_sale: {
    title: 'Пакет для продажу автомобіля',
    checkoutDescription: 'Розширений чеський договір купівлі-продажу автомобіля з документами для передання та перереєстрації.',
    includedOutputs: ['Розширений чеський договір купівлі-продажу автомобіля', 'Протокол передання автомобіля', 'Підтвердження отримання ключів і документів', 'Практичні вказівки щодо перереєстрації та передання', `Посилання для завантаження доступне ${COMPLETE_ARCHIVE_DAYS} днів`],
  },
  employer_start: {
    title: 'Стартовий пакет роботодавця 2026',
    checkoutDescription: 'Чеський пакет для прийняття на роботу: розширений трудовий договір, обов’язкова інформація, кадрові документи та DOCX.',
    includedOutputs: ['Розширений чеський трудовий договір', 'Інформаційний лист відповідно до § 37 Трудового кодексу', 'Угода про дистанційну роботу, якщо обрано цей режим', 'Акт передання робочого обладнання', 'Чекліст роботодавця для прийняття на роботу', 'PDF та редагована версія DOCX', `Посилання для завантаження доступне ${COMPLETE_ARCHIVE_DAYS} днів`],
  },
  work_order: {
    title: 'Пакет для виконання робіт',
    checkoutDescription: 'Розширений чеський договір підряду з документами для приймання, додаткових робіт і графіком платежів.',
    includedOutputs: ['Розширений чеський договір підряду', 'Акт передання та приймання робіт', 'Форма погодження додаткових робіт', 'Лист змін замовлення', 'Графік платежів', `Посилання для завантаження доступне ${COMPLETE_ARCHIVE_DAYS} днів`],
  },
};

const PACKAGE_FLAG_GATED_OUTPUTS_EN: Partial<Record<ThematicPackageKey, readonly string[]>> = {
  vehicle_sale: [
    'Power of attorney for the change-of-owner registration',
    'Vehicle and documents handover checklist',
  ],
};

export function getLocalizedFlagGatedOutputs(
  packageKey: ThematicPackageKey,
  locale?: string | null,
): readonly string[] | null {
  if (normalizeLocale(locale) === 'cs') return null;
  if (normalizeLocale(locale) === 'ua' && packageKey === 'vehicle_sale') {
    return ['Довіреність для реєстрації зміни власника', 'Чекліст передання автомобіля та документів'];
  }
  return PACKAGE_FLAG_GATED_OUTPUTS_EN[packageKey] ?? null;
}

/**
 * Package keys with localized copy. Derived from the record above so a new
 * package cannot silently fall through to the generic tier wording — the
 * `Record<ThematicPackageKey, …>` type forces the entry to exist first.
 */
function localizedPackageKey(value?: string | null): ThematicPackageKey | null {
  return typeof value === 'string' &&
    Object.prototype.hasOwnProperty.call(PACKAGE_EN, value)
    ? (value as ThematicPackageKey)
    : null;
}

function completeExtraItems(contractType: string | null | undefined, loc: 'en' | 'ua'): readonly string[] {
  const key = contractType ?? '';
  return loc === 'ua'
    ? COMPLETE_EXTRA_UK[key] ?? DEFAULT_COMPLETE_EXTRA_UK
    : COMPLETE_EXTRA_EN[key] ?? DEFAULT_COMPLETE_EXTRA_EN;
}

function downloadAvailability(tier: PricingTier, loc: 'en' | 'ua'): string {
  const days = tier === 'complete' ? COMPLETE_ARCHIVE_DAYS : BASIC_ARCHIVE_DAYS;
  return loc === 'ua'
    ? `Посилання для завантаження доступне ${days} днів`
    : `Download link available for ${days} days`;
}

export function getLocalizedPricingTier(
  tier: PricingTier,
  locale?: string | null,
): LocalizedPricingTier {
  const loc = normalizeLocale(locale);
  if (loc === 'cs') {
    const cfg = PRICING_TIER_CONFIG[tier];
    return { title: cfg.title, shortDescription: cfg.shortDescription, badge: cfg.badge };
  }
  if (loc === 'ua') {
    if (tier === 'complete') {
      return {
        title: 'Розширений документ',
        shortDescription: 'Коли потрібні ширші умови та сильніший захист.',
        badge: 'Рекомендовано',
      };
    }
    return {
      title: 'Базовий документ',
      shortDescription: 'Для типових, звичайних ситуацій.',
    };
  }
  if (tier === 'complete') {
    return {
      title: 'Extended document',
      shortDescription: 'When you want broader clauses and stronger protection.',
      badge: 'Recommended',
    };
  }
  return {
    title: 'Basic document',
    shortDescription: 'For typical, straightforward situations.',
  };
}

export function getLocalizedCheckoutCopy(locale?: string | null): LocalizedCheckoutCopy {
  const loc = normalizeLocale(locale);
  if (loc === 'cs') {
    return {
      includedHeading: 'Součástí je',
      packageIncludesHeading: 'Součástí balíčku je',
      variantIncludesHeading: 'Součástí varianty je',
      basicItems: getTierIncludedItems('lease', 'basic'),
      upsellTitle: PRICING_UPSELL_COPY.title,
      upsellDescription: PRICING_UPSELL_COPY.description,
      upsellCta: PRICING_UPSELL_COPY.cta,
      purchaseBasic: PRICING_TIER_CONFIG.basic.title,
      purchaseComplete: PRICING_TIER_CONFIG.complete.title,
    };
  }
  if (loc === 'ua') {
    return {
      includedHeading: 'Включено',
      packageIncludesHeading: 'Пакет включає',
      variantIncludesHeading: 'У цьому рівні',
      basicItems: CHECKOUT_BASE_UK,
      upsellTitle: 'Потрібен сильніший захист?',
      upsellDescription:
        'Розширений рівень додає детальніші умови та практичні додатки для чутливіших ситуацій.',
      upsellCta: 'Перейти на розширений рівень',
      purchaseBasic: 'Базовий документ',
      purchaseComplete: 'Розширений документ',
    };
  }
  return {
    includedHeading: 'Included',
    packageIncludesHeading: 'Package includes',
    variantIncludesHeading: 'Included in this level',
    basicItems: CHECKOUT_BASE_EN,
    upsellTitle: 'Need broader protection?',
    upsellDescription:
      'The extended level adds more detailed clauses and practical annexes for sensitive situations.',
    upsellCta: 'Switch to extended level',
    purchaseBasic: 'Basic document',
    purchaseComplete: 'Extended document',
  };
}

export function getLocalizedIncludedItems(
  contractType: string | null | undefined,
  tier: PricingTier,
  packageKey?: string | null,
  locale?: string | null,
): readonly string[] {
  const items = localizedIncludedItems(contractType, tier, packageKey, locale);
  const translation = includedTranslationLanguage(contractType, locale);
  return translation ? [INCLUDED_TRANSLATION_ITEM[translation], ...items] : items;
}

function localizedIncludedItems(
  contractType: string | null | undefined,
  tier: PricingTier,
  packageKey?: string | null,
  locale?: string | null,
): readonly string[] {
  const loc = normalizeLocale(locale);
  const pkg = localizedPackageKey(packageKey);
  if (loc !== 'cs' && pkg) {
    return (loc === 'ua' ? PACKAGE_UA : PACKAGE_EN)[pkg].includedOutputs;
  }
  if (loc !== 'cs') {
    const copy = getLocalizedCheckoutCopy(loc);
    const extra = tier === 'complete' ? completeExtraItems(contractType, loc) : [];
    return [...copy.basicItems, ...extra, downloadAvailability(tier, loc)];
  }
  return getTierIncludedItems(contractType, tier);
}

export function getLocalizedPackagePresentation(
  packageKey: ThematicPackageKey,
  locale?: string | null,
): { title: string; checkoutDescription: string } | null {
  const loc = normalizeLocale(locale);
  if (loc === 'cs') return null;
  const row = (loc === 'ua' ? PACKAGE_UA : PACKAGE_EN)[packageKey];
  return { title: row.title, checkoutDescription: row.checkoutDescription };
}

/** Locales with fully localized lease form + checkout copy (EN and Ukrainian). */
export function isExpatProductLocale(locale?: string | null): boolean {
  const loc = normalizeLocale(locale);
  return loc === 'en' || loc === 'ua';
}

/** @deprecated Use isExpatProductLocale */
export function isEnglishProductLocale(locale?: string | null): boolean {
  return isExpatProductLocale(locale);
}
