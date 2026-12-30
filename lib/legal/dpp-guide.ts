import { formatHourlyMinimum, LABOR_RATES_2026, LABOR_RATES_2027 } from './labor-rates';

export const dppThreshold2026 = LABOR_RATES_2026.dppMonthlyThreshold.toLocaleString('cs-CZ');
export const dppThreshold2027 = LABOR_RATES_2027.dppMonthlyThreshold.toLocaleString('cs-CZ');
export const hourlyMinimums = `${formatHourlyMinimum(LABOR_RATES_2026.hourlyMinimum)} Kč v roce 2026 a ${formatHourlyMinimum(LABOR_RATES_2027.hourlyMinimum)} Kč v roce 2027`;

export const DPP_SOURCES = [
  { label: 'Zákoník práce, zejména § 20, § 74–77a, § 111, § 138 a § 313', href: 'https://e-sbirka.gov.cz/sb/2006/262' },
  { label: 'MPSV — minimální mzda a doplatek do minima', href: 'https://ppropo.mpsv.cz/XVIII1Minimalnimzdaanejnizsiurov' },
  { label: 'ČSSZ — přihlášení zaměstnanců', href: 'https://www.cssz.gov.cz/evidence-zamestnancu-prihlaseni-zmena-odhlaseni-' },
  { label: 'VZP — hranice pojistného u DPP a DPČ v roce 2027', href: 'https://www.vzp.cz/o-nas/tiskove-centrum/otazky-tydne/zmeny-u-odvodu-na-zdravotnim-pojisteni-pro-dpp-a-dpc-2027' },
  { label: 'Finanční správa — zdanění dohod od 1. ledna 2027 a přechod mezi roky', href: 'https://financnisprava.gov.cz/cs/dane/dane/dan-z-prijmu/zamestnanci-zamestnavatele/informace-stanoviska-sdeleni/2026/zmeny-ve-zdanovani-prijmu-ze-zavisle-cin-podle-par6odst4-od01012027' },
];
