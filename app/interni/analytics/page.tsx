import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import type { PriceBand } from '@/lib/analytics';
import {
  ANALYTICS_REPORTING_WINDOW_DAYS,
  getAnalyticsDashboardData,
  type AnalyticsDashboardData,
} from '@/lib/analytics-reporting';
import {
  INTERNAL_REPORTING_COOKIE,
  isValidInternalReportingCookie,
} from '@/lib/internal-reporting-auth';
import { getPortalDashboardData, type PortalDashboardData } from '@/lib/portal/reporting';
import { buildGrowthReport, GROWTH_GSC_SNAPSHOTS, summarizeGrowthReport } from '@/lib/growth/indexation';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Intern\u00ed reporting',
  description: 'Intern\u00ed p\u0159ehled v\u00fdkonu funnelu, obsahu a produktov\u00fdch cest.',
  robots: {
    index: false,
    follow: false,
  },
};

const numberFormatter = new Intl.NumberFormat('cs-CZ');
const currencyFormatter = new Intl.NumberFormat('cs-CZ', {
  style: 'currency',
  currency: 'CZK',
  maximumFractionDigits: 0,
});
const percentFormatter = new Intl.NumberFormat('cs-CZ', {
  style: 'percent',
  maximumFractionDigits: 1,
});
const dateFormatter = new Intl.DateTimeFormat('cs-CZ', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatNumber(value: number) {
  return numberFormatter.format(value);
}

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

function formatPercent(value: number) {
  return percentFormatter.format(value);
}

function formatDate(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return dateFormatter.format(parsed);
}

function bandLabel(band: PriceBand) {
  if (band === '99') return 'Z\u00e1kladn\u00ed dokument';
  if (band === '199') return 'Komplexn\u00ed bal\u00ed\u010dek';
  if (band === '399') return 'Zak\u00e1zka Plus';
  if (band === '599') return 'Zam\u011bstnavatel Start';
  return 'Tematick\u00e9 bal\u00ed\u010dky';
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="lg-card rounded-[28px] border border-white/[0.1] p-6">
      <div className="mb-5">
        <h2 className="text-2xl font-semibold tracking-tight text-[#f7f0de]">{title}</h2>
        {description ? (
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function Table({
  headers,
  rows,
}: {
  headers: string[];
  rows: Array<Array<ReactNode>>;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-black/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-white/[0.08] text-sm">
          <thead className="bg-white/[0.04]">
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  scope="col"
                  className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={headers.length} className="px-4 py-6 text-center text-sm text-slate-400">
                  {'Zat\u00edm nejsou k dispozici \u017e\u00e1dn\u00e1 data za zvolen\u00e9 obdob\u00ed.'}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr key={index} className="bg-transparent transition-colors hover:bg-white/[0.03]">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="px-4 py-3 align-top tabular-nums text-slate-200">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DashboardContent({ data }: { data: AnalyticsDashboardData }) {
  return (
    <>
      <section className="rounded-[32px] border border-[#caa45a]/20 bg-[linear-gradient(160deg,rgba(202,164,90,0.1),rgba(255,255,255,0.025)_55%,rgba(255,255,255,0.015))] p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.11),0_30px_80px_-24px_rgba(0,0,0,0.75)]">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 inline-flex rounded-full border border-[#caa45a]/30 bg-[#caa45a]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#dcb872]">
              {'Intern\u00ed reporting'}
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-[#f7f0de] md:text-5xl">
              {'P\u0159ehled v\u00fdkonu funnelu a produktov\u00fdch cest'}
            </h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">
              {
                'Přehled je postavený nad first-party eventy. Hlavní okno je '
              }
              {data.windowDays}
              {
                ' dní; u plateb je navíc zvýrazněný poslední týden. Kompletní tržby a starší platby vždy ověřte ve Stripe. Po přihlášení zůstává přístup v prohlížeči 30 dní v zabezpečené HttpOnly cookie.'
              }
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {'Posledn\u00ed aktualizace'}
              </div>
              <div className="mt-1 text-sm tabular-nums text-[#f7f0de]">{formatDate(data.generatedAt)}</div>
            </div>
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {'Analyzovan\u00e9 eventy'}
              </div>
              <div className="mt-1 text-sm tabular-nums text-[#f7f0de]">{formatNumber(data.analyzedEvents)}</div>
            </div>
          </div>
        </div>
      </section>

      <Section
        title={`Posledních ${data.recentWindowDays} dní`}
        description="Rychlý týdenní pohled — vhodné pro kontrolu po nasazení nebo kampani."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {data.recentOverview.map((item) => (
            <div key={item.key} className="rounded-2xl border border-[#caa45a]/20 bg-[linear-gradient(160deg,rgba(202,164,90,0.09),rgba(202,164,90,0.02))] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {item.label}
              </div>
              <div className="mt-3 text-3xl font-semibold tracking-tight tabular-nums text-[#f7f0de]">
                {item.key === 'recent_revenue'
                  ? formatCurrency(item.value)
                  : formatNumber(item.value)}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title={`Interpretace funnelu za posledních ${data.windowDays} dní`}
        description={`Odhadované poměry z hlavního ${data.windowDays}denního okna — ne unikátní uživatelé. Týdenní blok výše je samostatný rychlý přehled.`}
      >
        <div className="grid gap-4 md:grid-cols-2">
          {data.insights.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-white/[0.08] lg-card p-5"
            >
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {item.label}
              </div>
              <div className="mt-3 text-2xl font-semibold tracking-tight tabular-nums text-[#f7f0de]">
                {item.value}
              </div>
              {item.hint ? (
                <p className="mt-3 text-sm leading-6 text-slate-400">{item.hint}</p>
              ) : null}
            </div>
          ))}
        </div>
      </Section>

      <Section
        title={'Hlavn\u00ed metriky'}
        description={`Souhrn za posledních ${data.windowDays} dní — rychlý přehled nad nejdůležitějšími body funnelu.`}
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {data.overview.map((item) => (
            <div key={item.key} className="rounded-2xl border border-white/[0.08] lg-card p-5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {item.label}
              </div>
              <div className="mt-3 text-3xl font-semibold tracking-tight tabular-nums text-[#f7f0de]">
                {formatNumber(item.value)}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        title={'Free / paid monetizační funnel'}
        description={'Srovnání startů builderu, dokončení, bezplatných PDF, stažení a placených nákupů podle centrální monetizační politiky.'}
      >
        <Table
          headers={[
            'Dokument / režim', 'Start', 'Dokončeno', 'Free PDF', 'Free stažení',
            'Platby', 'Tržba dokument', 'Partner revenue',
          ]}
          rows={data.monetizationPerformance.map((item) => [
            <div key={`${item.contractType}:${item.mode}`}>
              <div className="font-medium text-[#f7f0de]">{item.contractType}</div>
              <div className="text-xs text-slate-400">{item.mode}</div>
            </div>,
            formatNumber(item.builderStarts),
            formatNumber(item.builderCompletions),
            formatNumber(item.freeDocuments),
            formatNumber(item.freeDownloads),
            formatNumber(item.purchases),
            formatCurrency(item.contractRevenueCzk),
            item.partnerRevenueCzk === null ? 'N/A' : formatCurrency(item.partnerRevenueCzk),
          ])}
        />
      </Section>

      <Section
        title={'Landing page → výnos'}
        description={'První akviziční vstup v 30minutové relaci po kanonické URL a hrubém kanálu návštěvy. Vlastní měření se spustí jen po opt-in; načítá nejvýše 5 000 posledních událostí a počty nejsou unikátní uživatelé. Kompletní tržby ověřte ve Stripe.'}
      >
        <Table
          headers={[
            'Landing / zdroj / kanál', 'Views', 'CTA', 'Nástroj', 'Start', 'Dokončeno', 'Stripe',
            'Platby', 'Tržba', 'Stažení', 'Partner view', 'Partner klik', 'Partner konverze', 'Partner revenue',
          ]}
          rows={data.revenueAttribution.slice(0, 30).map((item) => [
            <div key={`${item.acquisitionChannel}:${item.trafficSource}:${item.landingPage}`}>
              <div className="font-medium text-[#f7f0de]">{item.landingPage}</div>
              <div className="text-xs text-slate-400">{item.trafficSource} · {item.acquisitionChannel}</div>
            </div>,
            formatNumber(item.landingViews),
            formatNumber(item.productCtaClicks),
            formatNumber(item.toolStarts),
            formatNumber(item.builderStarts),
            formatNumber(item.builderCompletions),
            formatNumber(item.checkoutStarts),
            formatNumber(item.purchases),
            formatCurrency(item.purchaseRevenueCzk),
            formatNumber(item.downloads),
            formatNumber(item.partnerImpressions),
            formatNumber(item.partnerClicks),
            item.partnerConversions === null ? 'N/A' : formatNumber(item.partnerConversions),
            item.partnerRevenueCzk === null ? 'N/A' : formatCurrency(item.partnerRevenueCzk),
          ])}
        />
      </Section>

      <Section
        title={'Google organické vyhledávání → platba'}
        description={'Jen návštěvy s rozpoznaným referrerem Google a souhlasem s měřením. Tržba na 100 zobrazení je orientační: zobrazení nejsou unikátní lidé a okno uchovává nejvýše 5 000 událostí.'}
      >
        <Table
          headers={['Vstupní stránka', 'Views', 'CTA', 'Start', 'Dokončeno', 'Stripe', 'Platby', 'Tržba', 'Tržba / 100 views']}
          rows={data.revenueAttribution
            .filter((item) => item.acquisitionChannel === 'google_organic')
            .sort((left, right) => right.landingViews - left.landingViews)
            .slice(0, 30)
            .map((item) => [
              item.landingPage,
              formatNumber(item.landingViews),
              formatNumber(item.productCtaClicks),
              formatNumber(item.builderStarts),
              formatNumber(item.builderCompletions),
              formatNumber(item.checkoutStarts),
              formatNumber(item.purchases),
              formatCurrency(item.purchaseRevenueCzk),
              item.landingViews > 0
                ? formatCurrency((item.purchaseRevenueCzk / item.landingViews) * 100)
                : 'N/A',
            ])}
        />
      </Section>

      <Section
        title={'GSC příležitosti pro obsah a monetizaci'}
        description={'Auditovatelný historický snapshot včetně exportu 27. 7.–27. 9. 2026, nikoli živé Search Console. Blogové CTR řeší titulek a relevance; nízký počet prokliků nestačí k cenovému experimentu.'}
      >
        <Table
          headers={['Stránka', 'Imprese', 'Kliky', 'CTR', 'Pozice', 'Klasifikace', 'Zdroj / datum']}
          rows={data.gscCandidates.map((item) => [
            item.page,
            formatNumber(item.impressions),
            formatNumber(item.clicks),
            `${item.ctrPercent.toLocaleString('cs-CZ')} %`,
            item.averagePosition.toLocaleString('cs-CZ'),
            item.classification,
            `${item.source}; ${item.observedAt ?? 'datum nedodáno'}`,
          ])}
        />
      </Section>

      <Section
        title={'Partner funnel'}
        description={'First-party metriky po nabídce, typu dokumentu, jazyku a roli. Konverze a revenue jsou N/A, dokud je partner nepotvrdí callbackem nebo webhookem.'}
      >
        <Table
          headers={[
            'Partner / nabídka', 'Kontext', 'Eligible signály', 'Viewed', 'Clicked', 'CTR',
            'Lead start', 'Souhlas', 'Lead odeslán', 'Lead OK', 'Konverze', 'Revenue',
            'Rev/click', 'Rev/eligible signál', 'Rev/dokument',
          ]}
          rows={data.partnerPerformance.map((item) => [
            <div key={`${item.partnerId}:${item.offerId}`}>
              <div className="font-medium text-[#f7f0de]">{item.partnerId}</div>
              <div className="text-xs text-slate-400">{item.offerId}</div>
            </div>,
            <div key={`${item.offerId}:context`} className="text-xs">
              <div>{item.contractType} / {item.userRole}</div>
              <div className="text-slate-400">{item.locale} / {item.placement}</div>
            </div>,
            formatNumber(item.eligibleUsers),
            formatNumber(item.impressions),
            formatNumber(item.clicks),
            formatPercent(item.ctr),
            formatNumber(item.leadStarts),
            formatNumber(item.consentGranted),
            formatNumber(item.leadSubmissions),
            formatNumber(item.leadSuccesses),
            item.conversions === null ? 'N/A' : formatNumber(item.conversions),
            item.revenueCzk === null ? 'N/A' : formatCurrency(item.revenueCzk),
            item.revenuePerClick === null ? 'N/A' : formatCurrency(item.revenuePerClick),
            item.revenuePerEligibleUser === null ? 'N/A' : formatCurrency(item.revenuePerEligibleUser),
            item.revenuePerPurchasedDocument === null ? 'N/A' : formatCurrency(item.revenuePerPurchasedDocument),
          ])}
        />
        <p className="mt-4 text-xs leading-5 text-slate-400">
          Revenue per click, eligible signál a zakoupený dokument se počítá pouze u řádků s potvrzeným revenue; jinak zůstává N/A. U post-document umístění se signály deduplikují podle transakce, u redakční karty jde záměrně o události bez trvalého identifikátoru uživatele.
        </p>
      </Section>

      <Section
        title={'Z\u00e1jem o 99 / 199 / 299 / 399 / 599'}
        description={
          'Srovn\u00e1n\u00ed vrchn\u00edho z\u00e1jmu z homepage nebo package cesty, samotn\u00e9 volby ve flow a checkout klik\u016f.'
        }
      >
        <Table
          headers={['Vrstva', 'Klik z p\u0159ehledu', 'Volba ve flow', 'Checkout kliky']}
          rows={data.pricingInterest.map((item) => [
            <div key={`${item.band}-label`}>
              <div className="font-medium text-[#f7f0de]">{bandLabel(item.band)}</div>
              <div className="text-xs text-slate-400">{item.band} K\u010d</div>
            </div>,
            formatNumber(item.topFunnel),
            formatNumber(item.selection),
            formatNumber(item.checkout),
          ])}
        />
      </Section>

      <Section
        title={'V\u00fdkon checkout add-on\u016f'}
        description={
          'Odd\u011bluje z\u00e1jem v modalu od skute\u010dn\u011b zaplacen\u00fdch dopl\u0148k\u016f, aby bylo vid\u011bt, kter\u00e9 polo\u017eky zvedaj\u00ed hodnotu objedn\u00e1vky bez plo\u0161n\u00e9ho zdra\u017een\u00ed.'
        }
      >
        <Table
          headers={['Dopln\u011bk', 'Cena', 'Vybr\u00e1no', 'Odebr\u00e1no', 'Zaplaceno', 'Tr\u017eba', 'N\u00e1kup / v\u00fdb\u011br']}
          rows={data.addOnPerformance.map((item) => [
            <div key={item.key}>
              <div className="font-medium text-[#f7f0de]">{item.title}</div>
              <div className="text-xs text-slate-400">{item.key}</div>
            </div>,
            formatCurrency(item.priceCzk),
            formatNumber(item.selections),
            formatNumber(item.removals),
            formatNumber(item.purchases),
            formatCurrency(item.revenueCzk),
            formatPercent(item.purchaseRate),
          ])}
        />
      </Section>

      {data.seoLandingPerformance.length > 0 ? (
        <Section
          title="SEO landing pages"
          description="Průvodcové stránky (/najemni-smlouva, /kupni-smlouva…) a jejich přechody do produktu."
        >
          <Table
            headers={['Stránka', 'Views', '→ Builder', '→ Balíček']}
            rows={data.seoLandingPerformance.map((item) => [
              <div key={item.pathname}>
                <div className="font-medium text-[#f7f0de]">{item.label}</div>
                <div className="text-xs text-slate-400">{item.pathname}</div>
              </div>,
              formatNumber(item.views),
              formatNumber(item.toBuilder),
              formatNumber(item.toPackage),
            ])}
          />
        </Section>
      ) : null}

      <Section
        title={'Top zdroje do produktu'}
        description={
          'Kter\u00e9 \u010dl\u00e1nky, situa\u010dn\u00ed str\u00e1nky a bal\u00ed\u010dky nej\u010dast\u011bji posouvaj\u00ed u\u017eivatele sm\u011brem k builderu nebo p\u0159\u00edmo do bal\u00ed\u010dku.'
        }
      >
        <div className="grid gap-6 xl:grid-cols-2">
          <div>
            <div className="mb-3 text-sm font-medium text-[#f7f0de]">{'Top zdroje do builderu'}</div>
            <Table
              headers={['Zdroj', 'P\u0159echody']}
              rows={data.topSourcesToBuilder.map((item) => [item.label, formatNumber(item.value)])}
            />
          </div>
          <div>
            <div className="mb-3 text-sm font-medium text-[#f7f0de]">{'Top zdroje do bal\u00ed\u010dku'}</div>
            <Table
              headers={['Zdroj', 'P\u0159echody']}
              rows={data.topSourcesToPackage.map((item) => [item.label, formatNumber(item.value)])}
            />
          </div>
        </div>
      </Section>

      <div className="grid gap-8 xl:grid-cols-2">
        <Section
          title={'\u010cl\u00e1nky a jejich produktov\u00fd v\u00fdkon'}
          description={
            'Pom\u00e1h\u00e1 rychle odli\u0161it obsah, kter\u00fd jen p\u0159itahuje n\u00e1v\u0161t\u011bvu, od obsahu, kter\u00fd skute\u010dn\u011b otev\u00edr\u00e1 produktovou cestu.'
          }
        >
          <Table
            headers={['\u010cl\u00e1nek', 'Views', '\u2192 Builder', '\u2192 Situace', '\u2192 Bal\u00ed\u010dek']}
            rows={data.articlePerformance.map((item) => [
              <div key={item.articleSlug}>
                <div className="font-medium text-[#f7f0de]">{item.title}</div>
                <div className="text-xs text-slate-400">/{item.articleSlug}</div>
              </div>,
              formatNumber(item.views),
              formatNumber(item.toBuilder),
              formatNumber(item.toSituation),
              formatNumber(item.toPackage),
            ])}
          />
        </Section>

        <Section
          title={'Situa\u010dn\u00ed landing pages'}
          description={
            'Ukazuje, jestli situa\u010dn\u00ed str\u00e1nky vedou sp\u00ed\u0161 do samostatn\u00e9ho builderu, nebo u\u017eivatele p\u0159esv\u011bd\u010duj\u00ed pro tematick\u00fd bal\u00ed\u010dek.'
          }
        >
          <Table
            headers={['Situace', 'Views', '\u2192 Builder', '\u2192 Bal\u00ed\u010dek']}
            rows={data.situationPerformance.map((item) => [
              item.title,
              formatNumber(item.views),
              formatNumber(item.toBuilder),
              formatNumber(item.toPackage),
            ])}
          />
        </Section>
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <Section
          title={'Bal\u00ed\u010dky a vstup do package flow'}
          description={
            'P\u0159ehled nad t\u00edm, jak si vedou bal\u00ed\u010dkov\u00e9 landing pages a kolik u\u017eivatel\u016f z nich skute\u010dn\u011b pokra\u010duje d\u00e1l do builderu.'
          }
        >
          <Table
            headers={['Bal\u00ed\u010dek', 'Views', 'CTA \u2192 Builder', 'Vstup do flow']}
            rows={data.packagePerformance.map((item) => [
              item.title,
              formatNumber(item.views),
              formatNumber(item.ctaToBuilder),
              formatNumber(item.builderEntries),
            ])}
          />
        </Section>

        <Section
          title={'Funnel snapshot'}
          description={
            'Z\u00e1m\u011brn\u011b jednoduch\u00fd pr\u016f\u0159ez nad kl\u00ed\u010dov\u00fdmi p\u0159echody, kter\u00fd se d\u00e1 \u010d\u00edst ka\u017ed\u00fd den bez dal\u0161\u00edho filtru nebo dashboardingu.'
          }
        >
          <div className="space-y-3">
            {data.funnel.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-xl border border-white/[0.08] lg-card px-4 py-3"
              >
                <div className="text-sm text-slate-300">{item.label}</div>
                <div className="text-lg font-semibold tabular-nums text-[#f7f0de]">{formatNumber(item.value)}</div>
              </div>
            ))}
          </div>
        </Section>
      </div>

      <Section
        title={'Nej\u010dast\u011bj\u0161\u00ed CTA patterny'}
        description={
          'Pom\u00e1h\u00e1 porovnat, kter\u00e9 typy v\u00fdzev nebo link\u016f pou\u017e\u00edv\u00e1te nej\u010dast\u011bji a kter\u00e9 povrchy funnel re\u00e1ln\u011b rozt\u00e1\u010dej\u00ed.'
        }
      >
        <Table
          headers={['CTA typ', 'Po\u010det klik\u016f']}
          rows={data.topCtas.map((item) => [item.label, formatNumber(item.value)])}
        />
      </Section>
    </>
  );
}

function DashboardError() {
  return (
    <section className="rounded-[28px] border border-amber-400/20 bg-amber-400/[0.05] p-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      <h1 className="text-3xl font-semibold tracking-tight text-[#f7f0de]">{'Intern\u00ed reporting'}</h1>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">
        {
          'Reporting route je p\u0159ipraven\u00e1, ale te\u010f se nepoda\u0159ilo na\u010d\u00edst analytick\u00e1 data. Obvykle to znamen\u00e1, \u017ee nen\u00ed dostupn\u00e1 Redis vrstva nebo je\u0161t\u011b nejsou nastaven\u00e9 pot\u0159ebn\u00e9 prom\u011bnn\u00e9 prost\u0159ed\u00ed.'
        }
      </p>
      <p className="mt-3 text-sm text-slate-400">
        {
          'Ve\u0159ejn\u00fd web t\u00edm nen\u00ed ovlivn\u011bn\u00fd. Jakmile bude analytick\u00e9 \u00falo\u017ei\u0161t\u011b dostupn\u00e9, str\u00e1nka za\u010dne data zobrazovat bez dal\u0161\u00edch zm\u011bn.'
        }
      </p>
    </section>
  );
}

function GrowthContent({ data }: { data: AnalyticsDashboardData }) {
  const report = buildGrowthReport(data.portalAttribution);
  const clusters = summarizeGrowthReport(report);
  const snapshotDate = GROWTH_GSC_SNAPSHOTS.reduce<string | null>(
    (latest, snapshot) => (latest && latest > snapshot.observedAt ? latest : snapshot.observedAt),
    null,
  );
  const indexationLabel = (value: string | undefined) => {
    switch (value) {
      case 'indexed': return 'indexováno';
      case 'discovered': return 'objeveno';
      case 'crawled_not_indexed': return 'procházeno, neindexováno';
      case 'excluded': return 'vyloučeno';
      default: return 'bez exportu';
    }
  };
  return (
    <div className="mx-auto mt-10 max-w-6xl space-y-8">
      <Section
        title="Growth Engine — URL → indexace → imprese → kliky → nástroj → dokument → nákup"
        description={`${report.length} měřených URL v clusterech zakázka / zaměstnávám / auto / pronajímám / změny 2027. Indexace a výkon ve vyhledávání pochází z ručního exportu Search Console (${snapshotDate ? `snapshot ${snapshotDate}` : 'zatím žádný export — všechny stránky jsou nové'}); zbytek trychtýře z first-party událostí se zdrojem portal_page za posledních ${ANALYTICS_REPORTING_WINDOW_DAYS} dní. Postup: docs/GROWTH_MEASUREMENT.md.`}
      >
        <Table
          headers={['Cluster', 'URL', 'S exportem', 'Indexováno', 'Imprese', 'Kliky', 'Views', 'Nástroj', 'Dokument', 'Nákupy', 'Tržba']}
          rows={clusters.map((item) => [
            item.cluster,
            formatNumber(item.urls),
            formatNumber(item.withSnapshot),
            formatNumber(item.indexed),
            formatNumber(item.impressions),
            formatNumber(item.clicks),
            formatNumber(item.landingViews),
            formatNumber(item.toolStarts),
            formatNumber(item.documentStarts),
            formatNumber(item.purchases),
            formatCurrency(item.revenueCzk),
          ])}
        />
        <div className="mt-6">
          <Table
            headers={['URL', 'Typ', 'Zveřejněno', 'Indexace', 'Imprese', 'Kliky', 'Views', 'CTA', 'Nástroj', 'Dokument', 'Nákupy']}
            rows={report.map((row) => [
              <div key={row.path}>
                <div className="font-medium text-[#f7f0de]">{row.path}</div>
                <div className="text-xs text-slate-400">{row.cluster}{row.snapshot?.queryClusters.length ? ` · ${row.snapshot.queryClusters.map((q) => q.label).join(', ')}` : ''}</div>
              </div>,
              row.kind,
              row.publishedAt,
              indexationLabel(row.snapshot?.indexation),
              row.snapshot ? formatNumber(row.snapshot.impressions) : '—',
              row.snapshot ? formatNumber(row.snapshot.clicks) : '—',
              formatNumber(row.landingViews),
              formatNumber(row.ctaClicks),
              formatNumber(row.toolStarts),
              formatNumber(row.documentStarts),
              formatNumber(row.purchases),
            ])}
          />
        </div>
      </Section>
    </div>
  );
}

function PortalContent({ portal }: { portal: PortalDashboardData }) {
  const c = portal.counts;
  return (
    <div className="mx-auto mt-10 max-w-6xl space-y-8">
      <Section
        title="Portál 2.0 — funnel situace → nástroj → dokument → zakázka"
        description={`Nové KPI za posledních ${portal.windowDays} dní. Cíle jsou produktové rozhodovací brány, nikoli statistická dogmata.`}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Situace zobrazeny', c.situation_viewed],
            ['Situace zahájeny (CTA)', c.situation_started],
            ['Nástroje zahájeny', c.tool_started],
            ['Nástroje dokončeny', c.tool_completed],
            ['Nabídka zakázky zobrazena', c.case_offer_viewed],
            ['Zakázky založeny', c.case_started],
            ['Návraty do zakázky', c.case_returned],
            ['Připomínky zapnuty', c.reminder_enabled],
            ['Připomínky odeslány', c.reminder_sent],
            ['Připomínky prokliknuty', c.reminder_clicked],
            ['Navazující dokument zahájen', c.followup_document_started],
            ['Navazující dokument zaplacen', c.followup_document_purchased],
            ['Bundle zobrazen', c.bundle_viewed],
            ['Radar zobrazen', c.legal_change_viewed],
            ['Commercial intent vytvořen', c.commercial_intent_created],
            ['Zájem o předplatné', c.subscription_interest],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-2xl border border-white/[0.08] lg-card p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</div>
              <div className="mt-1 text-2xl font-semibold tabular-nums text-[#f7f0de]">{formatNumber(Number(value))}</div>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Table
            headers={['Metrika', 'Hodnota', 'Čitatel / jmenovatel', 'Cíl']}
            rows={portal.rates.map((item) => [
              item.label,
              item.value === null ? 'N/A' : formatPercent(item.value),
              `${formatNumber(item.numerator)} / ${formatNumber(item.denominator)}`,
              item.target,
            ])}
          />
        </div>
        <p className="mt-3 text-xs text-slate-400">
          Tržby z navazujících dokumentů: {formatCurrency(portal.followupRevenueCzk)} · aktivní zakázky (odhad z událostí):{' '}
          {portal.activeCasesApprox === null ? 'N/A' : formatNumber(Math.max(0, portal.activeCasesApprox))} · naplánované připomínky:{' '}
          {portal.dueRemindersApprox === null ? 'N/A' : formatNumber(portal.dueRemindersApprox)}
        </p>
      </Section>

      <Section title="Situace a nástroje" description="Které vstupy lidé používají a kde nástroj vede dál k dokumentu.">
        <div className="grid gap-6 lg:grid-cols-2">
          <Table headers={['Situace', 'Zobrazení', 'Zahájení']} rows={portal.situations.map((item) => [item.key, formatNumber(item.views), formatNumber(item.starts)])} />
          <Table headers={['Nástroj', 'Start', 'Dokončeno', 'Pokračování k dokumentu']} rows={portal.tools.map((item) => [item.key, formatNumber(item.starts), formatNumber(item.completions), formatNumber(item.saves)])} />
        </div>
      </Section>

      <Section
        title="Commercial intents a partner leady"
        description="Fail-closed: bez zapnutého partnera s doručovací metodou zůstávají leady pending a nikam se neposílají. Kontakty se v reportingu nezobrazují."
      >
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            ['Intenty', portal.intents.intents],
            ['Leady pending', portal.intents.leadsPending],
            ['Leady odeslané', portal.intents.leadsSent],
            ['Leady přijaté', portal.intents.leadsAccepted],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-2xl border border-white/[0.08] lg-card p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">{label}</div>
              <div className="mt-1 text-2xl font-semibold tabular-nums text-[#f7f0de]">{formatNumber(Number(value))}</div>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Table
            headers={['Partner', 'Stav', 'Doručení', 'Kapacita / den', 'Kategorie']}
            rows={portal.intents.partners.map((partner) => [
              partner.displayName,
              partner.state,
              partner.deliveryMethod,
              partner.capacity === 0 ? 'bez limitu' : formatNumber(partner.capacity),
              partner.categories.join(', '),
            ])}
          />
        </div>
      </Section>

      <Section
        title="Právní obsah — stav a revize"
        description={`Radar sleduje ${portal.legalChangesTotal} změn. Položky po 90 dnech od poslední kontroly a šablony po 180 dnech se označují k revizi.`}
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <Table
            headers={['Změna k revizi', 'Status', 'Ověřeno']}
            rows={portal.legalChangesNeedingReview.map((change) => [change.title, change.status, change.verifiedAt])}
          />
          <Table
            headers={['Šablona', 'Verze', 'Platí od', 'Ověřeno', 'Stav']}
            rows={portal.documentVersions.map((version) => [
              version.contractType,
              version.version,
              version.validFrom,
              version.verifiedAt,
              version.status === 'published' ? 'published' : 'needs_review',
            ])}
          />
        </div>
      </Section>
    </div>
  );
}

export default async function InternalAnalyticsPage() {
  const expectedSecret = process.env.INTERNAL_REPORTING_SECRET;
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(INTERNAL_REPORTING_COOKIE)?.value;
  const secretFromCookie = isValidInternalReportingCookie(expectedSecret, cookieValue);

  if (!expectedSecret || !secretFromCookie) {
    notFound();
  }

  let data: AnalyticsDashboardData | null = null;
  let portal: PortalDashboardData | null = null;

  try {
    data = await getAnalyticsDashboardData(ANALYTICS_REPORTING_WINDOW_DAYS);
  } catch (error) {
    console.warn('[analytics] Failed to fetch dashboard data:', error);
  }
  try {
    portal = await getPortalDashboardData(ANALYTICS_REPORTING_WINDOW_DAYS);
  } catch (error) {
    console.warn('[analytics] Failed to fetch portal dashboard data:', error);
  }

  return (
    <div className="min-h-screen bg-transparent px-6 py-12 md:px-10">
      {data ? <DashboardContent data={data} /> : <DashboardError />}
      {data ? <GrowthContent data={data} /> : null}
      {portal ? <PortalContent portal={portal} /> : null}
    </div>
  );
}
