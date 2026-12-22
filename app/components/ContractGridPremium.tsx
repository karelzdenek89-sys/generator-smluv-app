'use client';

import { useState } from 'react';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import type { AnalyticsEventParams, PriceBand } from '@/lib/analytics';
import type { MonetizationMode } from '@/lib/monetization-policy';
import { PRICING_TIER_CONFIG } from '@/lib/pricing';
import styles from '@/app/components/marketing/homepage.module.css';
import { FEATURED_DOCUMENTS, MORE_DOCUMENTS, type DocumentCatalogEntry } from '@/lib/document-catalog';

type Contract = DocumentCatalogEntry;

type DppMerchandising = {
  mode: MonetizationMode;
  priceLabel: string;
  badgeLabel: string | null;
  subtitle: string | null;
  experimentId: string | null;
  variant: string | null;
};

const PAID_BASIC_PRICE_BAND = String(PRICING_TIER_CONFIG.basic.priceCzk) as PriceBand;
const PAID_BASIC_PRICE_LABEL = `od ${PRICING_TIER_CONFIG.basic.priceLabel}`;

const mainContracts = FEATURED_DOCUMENTS;

const moreContracts = MORE_DOCUMENTS;

function ContractRow({
  c,
  position,
  dppMerchandising,
}: {
  c: Contract;
  position: number;
  dppMerchandising: DppMerchandising;
}) {
  const isDpp = c.contractType === 'dpp';
  const tag = isDpp ? dppMerchandising.badgeLabel : null;
  const subtitle = isDpp && dppMerchandising.subtitle
    ? dppMerchandising.subtitle
    : c.subtitle;
  const priceLabel = isDpp && dppMerchandising.mode === 'free_experiment'
    ? dppMerchandising.priceLabel
    : PAID_BASIC_PRICE_LABEL;
  const monetizationMode: MonetizationMode = isDpp ? dppMerchandising.mode : 'paid';
  const priceBand: PriceBand = isDpp && monetizationMode === 'free_experiment'
    ? '0'
    : PAID_BASIC_PRICE_BAND;
  const analyticsParams: AnalyticsEventParams = {
    contract_type: c.contractType,
    monetization_mode: monetizationMode,
    surface: 'homepage_catalog',
    position,
    price_band: priceBand,
    ...(isDpp && dppMerchandising.experimentId
      ? { experiment_id: dppMerchandising.experimentId }
      : {}),
    ...(isDpp && dppMerchandising.variant ? { variant: dppMerchandising.variant } : {}),
  };

  return (
    <li>
      <TrackedLink
        href={c.href}
        eventName="homepage_contract_card_click"
        eventParams={analyticsParams}
        data-contract-type={c.contractType}
        data-monetization-mode={monetizationMode}
        data-position={position}
        className={styles.document}
      >
        <span className={styles.documentName}>{c.title}</span>
        <span className={styles.documentHint}>
          {tag ? <strong>{tag}. </strong> : null}
          {subtitle}
        </span>
        <span className={styles.documentPrice}>{priceLabel}</span>
      </TrackedLink>
    </li>
  );
}

export default function ContractGridPremium({ dppMerchandising }: { dppMerchandising: DppMerchandising }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <ul data-homepage-catalog="primary" className="rows">
        {mainContracts.map((c, index) => (
          <ContractRow key={c.href} c={c} position={index + 1} dppMerchandising={dppMerchandising} />
        ))}
      </ul>

      <div
        className={expanded ? '-mt-px' : 'hidden'}
        aria-hidden={!expanded}
        inert={!expanded}
        id="homepage-more-contracts"
        data-homepage-catalog="expanded"
      >
        <ul className="rows">
          {moreContracts.map((c, index) => (
            <ContractRow
              key={c.href}
              c={c}
              position={mainContracts.length + index + 1}
              dppMerchandising={dppMerchandising}
            />
          ))}
        </ul>
      </div>

      <div data-homepage-catalog-toggle="true" className="mt-6 w-fit">
        <button
          type="button"
          onClick={() => setExpanded(v => !v)}
          aria-controls="homepage-more-contracts"
          aria-expanded={expanded}
          className="site-button-secondary"
        >
          {expanded ? 'Skrýt další smlouvy' : 'Zobrazit všechny smlouvy'}
        </button>
      </div>
    </div>
  );
}
