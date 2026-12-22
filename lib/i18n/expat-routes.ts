import type { ExpatContractType } from '@/lib/locale';

/**
 * Trasy cizojazyčných stránek bez obsahu, aby je mohl použít i klientský kód
 * (přepínač jazyka) a nestahoval kvůli nim texty všech stránek.
 */
export const SLUG_BY_CONTRACT: Record<ExpatContractType, string> = {
  lease: 'rental-agreement-czech-republic',
  employment: 'employment-contract-czech-republic',
  dpp: 'dpp-agreement-czech-republic',
  sublease: 'sublease-agreement-czech-republic',
  power_of_attorney: 'power-of-attorney-czech-republic',
  car_sale: 'car-sale-agreement-czech-republic',
};

/**
 * Canonical Czech equivalents for hreflang `cs`.
 * Consolidated clusters point directly to the builder; the remaining clusters
 * keep a distinct Czech SEO landing where its intent is still unique.
 */
export const CZECH_SEO_LANDING_BY_CONTRACT: Record<ExpatContractType, string> = {
  lease: '/najem',
  employment: '/pracovni',
  dpp: '/dpp',
  sublease: '/podnajemni-smlouva',
  power_of_attorney: '/plna-moc-online',
  car_sale: '/prodej-vozidla',
};
