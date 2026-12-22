import Link from 'next/link';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import { HOMEPAGE_SITUATIONS, type PortalSituation } from '@/lib/portal/situations';
import styles from '@/app/components/marketing/homepage.module.css';

/**
 * „Co právě řešíte?“ — hlavní rozcestník podle situace. Hlavní odkaz vždy
 * znamená skutečnou akci (začít dokument), hub je sekundární.
 */
export default function SituationGrid({
  situations = HOMEPAGE_SITUATIONS,
  surface,
}: {
  situations?: readonly PortalSituation[];
  surface: string;
}) {
  return (
    <ul className="rows">
      {situations.map((situation) => (
        <li key={situation.key} className={styles.situation}>
          <div>
            <h3>{situation.label}</h3>
            <p>{situation.description}</p>
          </div>
          <div className={styles.situationLinks}>
            <TrackedLink
              href={situation.primaryCta.href}
              eventName="situation_started"
              eventParams={{ portal_situation: situation.key, surface, cta_type: 'primary' }}
              extraEventName="homepage_situation_click"
              extraEventParams={{ portal_situation: situation.key, surface }}
              className={styles.rowAction}
            >
              {situation.primaryCta.label}
            </TrackedLink>
            {situation.secondaryCta ? (
              <Link href={situation.secondaryCta.href} className={styles.rowSecondary}>
                {situation.secondaryCta.label}
              </Link>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
