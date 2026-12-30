import type { ContractType } from '@/lib/contracts';
import { DPP_THRESHOLD_2027_SOURCE, formatHourlyMinimum, LABOR_RATES_2026, LABOR_RATES_2027, MINIMUM_WAGE_2027_SOURCE } from '@/lib/legal/labor-rates';

/**
 * Legislativní radar 2027 — datový model a obsah.
 *
 * Každá položka nese explicitní status, datum účinnosti (pokud existuje),
 * oficiální zdroje a datum poslední kontroly. Návrh zákona se nikdy
 * neprezentuje jako platná úprava: status `proposal` / `in_progress` musí
 * být v UI vidět stejně výrazně jako `in_force`.
 *
 * Obsah je informativní. Nejde o právní poradenství ani o právní službu.
 * Před rozhodnutím ověřte aktuální znění v uvedených zdrojích.
 */

export const LEGAL_CHANGE_STATUSES = ['in_force', 'approved_pending', 'in_progress', 'proposal'] as const;
export type LegalChangeStatus = (typeof LEGAL_CHANGE_STATUSES)[number];

export const LEGAL_CHANGE_STATUS_LABELS: Record<LegalChangeStatus, string> = {
  in_force: 'PLATÍ',
  approved_pending: 'SCHVÁLENO – ČEKÁ NA ÚČINNOST',
  in_progress: 'PROJEDNÁVÁ SE',
  proposal: 'NÁVRH',
};

export const LEGAL_CHANGE_STATUS_DESCRIPTIONS: Record<LegalChangeStatus, string> = {
  in_force: 'Předpis je účinný. Uvedená pravidla dnes platí.',
  approved_pending: 'Změna byla schválena, účinnost teprve nastane. Stav vyhlášení a podrobnosti uvádí konkrétní položka.',
  in_progress: 'Návrh je v legislativním procesu. Obsah i termíny se mohou změnit.',
  proposal: 'Zatím jen záměr nebo návrh. Nejde o platné právo.',
};

export const LEGAL_AUDIENCES = [
  'employers',
  'self_employed',
  'consumers',
  'drivers',
  'contracts_online',
] as const;
export type LegalAudience = (typeof LEGAL_AUDIENCES)[number];

export type LegalAudienceHub = {
  key: LegalAudience;
  slug: string;
  href: string;
  title: string;
  shortTitle: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  /** Kam z hubu pokračovat k dokumentům nebo nástrojům. */
  nextSteps: readonly { href: string; label: string }[];
};

export const LEGAL_AUDIENCE_HUBS: Record<LegalAudience, LegalAudienceHub> = {
  employers: {
    key: 'employers',
    slug: 'zamestnavatele',
    href: '/zmeny-2027/zamestnavatele',
    title: 'Změny 2027 pro zaměstnavatele',
    shortTitle: 'Zaměstnavatelé',
    description:
      'Minimální mzda, jednotné měsíční hlášení, dohody a pracovní smlouvy — co platí, co se schvaluje a co má zaměstnavatel udělat.',
    metaTitle: 'Změny 2027 pro zaměstnavatele: minimální mzda, JMHZ, dohody',
    metaDescription:
      'Legislativní změny pro zaměstnavatele se statusem (platí / schváleno / projednává se), datem účinnosti a oficiálními zdroji. Co udělat a které dokumenty upravit.',
    nextSteps: [
      { href: '/zamestnavam', label: 'Zaměstnávám — co potřebuji vyřešit' },
      { href: '/nastroje/kontrola-pripravenosti-2027', label: 'Kontrola připravenosti na změny 2027' },
      { href: '/pracovni', label: 'Pracovní smlouva online' },
      { href: '/dpp', label: 'Dohoda o provedení práce online' },
    ],
  },
  self_employed: {
    key: 'self_employed',
    slug: 'osvc-a-podnikatele',
    href: '/zmeny-2027/osvc-a-podnikatele',
    title: 'Změny 2027 pro OSVČ a podnikatele',
    shortTitle: 'OSVČ a podnikatelé',
    description:
      'Minimální zálohy, paušální daň, evidence tržeb, účetnictví a smluvní vztahy podnikatelů — status, termíny a oficiální zdroje.',
    metaTitle: 'Změny 2027 pro OSVČ: zálohy, paušální daň, účetnictví',
    metaDescription:
      'Legislativní radar pro OSVČ a menší firmy: minimální zálohy na pojistné, paušální daň, nový zákon o účetnictví. Každá změna se statusem, datem a oficiálním zdrojem.',
    nextSteps: [
      { href: '/zakazka', label: 'Řeším zakázku — smlouva o dílo a navazující dokumenty' },
      { href: '/smlouva-o-dilo', label: 'Smlouva o dílo online' },
      { href: '/spoluprace', label: 'Smlouva o spolupráci online' },
    ],
  },
  consumers: {
    key: 'consumers',
    slug: 'spotrebitele',
    href: '/zmeny-2027/spotrebitele',
    title: 'Změny 2027 pro spotřebitele',
    shortTitle: 'Spotřebitelé',
    description:
      'Právo na opravu, delší doba pro vytknutí vady, greenwashing a další spotřebitelské změny — co je schválené a co se teprve projednává.',
    metaTitle: 'Změny 2027 pro spotřebitele: právo na opravu a záruka',
    metaDescription:
      'Co se mění pro spotřebitele: novela zákona o ochraně spotřebitele a občanského zákoníku (opravy a doba pro vytknutí vady). Status, datum a oficiální zdroje.',
    nextSteps: [
      { href: '/kupni', label: 'Kupní smlouva online' },
      { href: '/blog/odstoupeni-od-smlouvy-2026', label: 'Odstoupení od smlouvy — kdy lze' },
    ],
  },
  drivers: {
    key: 'drivers',
    slug: 'ridici-a-vozidla',
    href: '/zmeny-2027/ridici-a-vozidla',
    title: 'Změny 2027 pro řidiče a vozidla',
    shortTitle: 'Řidiči a vozidla',
    description:
      'Digitální řidičský průkaz, evropská peněženka digitální identity a převod vozidla — co platí a co teprve přijde.',
    metaTitle: 'Změny 2027 pro řidiče: digitální řidičák, převod vozidla',
    metaDescription:
      'Legislativní radar pro řidiče: nová směrnice o řidičských průkazech, digitální identita a dopady na prodej a přepis vozidla. Status a oficiální zdroje.',
    nextSteps: [
      { href: '/prodej-vozidla', label: 'Prodávám nebo kupuji auto' },
      { href: '/nastroje/prepis-vozidla-co-potrebuji', label: 'Přepis vozidla — co potřebuji' },
      { href: '/auto', label: 'Kupní smlouva na vozidlo online' },
    ],
  },
  contracts_online: {
    key: 'contracts_online',
    slug: 'smlouvy-online',
    href: '/zmeny-2027/smlouvy-online',
    title: 'Změny 2027 pro smlouvy online',
    shortTitle: 'Smlouvy online',
    description:
      'Elektronická identita, digitální peněženka a elektronické podepisování — co ovlivní uzavírání smluv na dálku.',
    metaTitle: 'Změny 2027 pro smlouvy online: digitální identita, e-podpis',
    metaDescription:
      'Jak se mění uzavírání smluv online: evropská peněženka digitální identity, elektronický podpis a e-Sbírka. Status, termíny a oficiální zdroje.',
    nextSteps: [
      { href: '/blog/elektronicky-podpis-elegalizace-2026', label: 'Elektronický podpis a eLegalizace' },
      { href: '/#smlouvy', label: 'Vybrat dokument' },
    ],
  },
};

export type LegalSource = {
  label: string;
  href: string;
  /** Kdo zdroj vydává — pomáhá odlišit primární předpis od výkladu úřadu. */
  publisher: 'e-Sbírka' | 'MPSV' | 'ČSSZ' | 'Finanční správa' | 'PSP ČR' | 'MPO' | 'EUR-Lex' | 'Evropská komise' | 'MF ČR' | 'DIA';
};

export type LegalChange = {
  key: string;
  title: string;
  audiences: readonly LegalAudience[];
  /** U schválené změny stačí `approved_pending`; na `in_force` se přepne sama podle effectiveFrom. */
  status: LegalChangeStatus;
  /** Datum je lhůta, ne účinnost: na `in_force` se přepne jen ručně po ověření. */
  manualStatus?: true;
  /** ISO datum účinnosti, nebo null, pokud není známo. */
  effectiveFrom: string | null;
  /** Lidsky čitelný termín (např. „od 1. 7. 2026“, „očekává se na podzim 2026“). */
  dateLabel: string;
  summary: string;
  whatChanges: readonly string[];
  whatToDo: readonly string[];
  affectedDocuments: readonly { contractType?: ContractType; href: string; label: string }[];
  sources: readonly LegalSource[];
  /** ISO datum poslední ruční kontroly proti oficiálním zdrojům. */
  verifiedAt: string;
  /** Kdy zobrazit doporučení individuálního posouzení. */
  escalation?: string;
};

const VERIFIED = '2026-09-17';
const VERIFIED_LABOR_RATES = '2026-11-26';
const wage2026 = LABOR_RATES_2026.monthlyMinimum.toLocaleString('cs-CZ');
const wage2027 = LABOR_RATES_2027.monthlyMinimum.toLocaleString('cs-CZ');
const hourlyWage2027 = formatHourlyMinimum(LABOR_RATES_2027.hourlyMinimum);
const dppThreshold2026 = LABOR_RATES_2026.dppMonthlyThreshold.toLocaleString('cs-CZ');
const dppThreshold2027 = LABOR_RATES_2027.dppMonthlyThreshold.toLocaleString('cs-CZ');

/**
 * Schválená změna začne platit v den účinnosti (o půlnoci českého času),
 * aby se stav na webu nemusel přepínat ručně.
 */
export function getLegalChangeStatus(
  change: Pick<LegalChange, 'status' | 'effectiveFrom' | 'manualStatus'>,
  now: Date = new Date(),
): LegalChangeStatus {
  const today = now.toLocaleDateString('sv-SE', { timeZone: 'Europe/Prague' });
  return change.status === 'approved_pending' && !change.manualStatus && change.effectiveFrom !== null && change.effectiveFrom <= today
    ? 'in_force'
    : change.status;
}

const RADAR_ENTRIES: readonly LegalChange[] = [
  {
    key: 'minimalni-mzda-2027',
    title: `Minimální mzda 2027: od 1. ledna ${wage2027} Kč měsíčně`,
    audiences: ['employers', 'self_employed'],
    status: 'approved_pending',
    effectiveFrom: '2027-01-01',
    dateLabel: 'Vyhlášeno sdělením MPSV č. 171/2026 Sb. pro období od 1. 1. 2027',
    summary:
      `Od 1. 1. 2027 činí minimální mzda ${wage2027} Kč měsíčně a ${hourlyWage2027} Kč za hodinu při stanovené týdenní pracovní době 40 hodin. Pro rok 2026 platí ${wage2026} Kč měsíčně.`,
    whatChanges: [
      'Vláda schválila koeficient 0,446 pro rok 2027 a 0,458 pro rok 2028.',
      'Sdělení MPSV č. 171/2026 Sb. vyhlašuje minimální mzdu pro rok 2027.',
    ],
    whatToDo: [
      'Připravte přepočet mzdových nákladů na rok 2027 a zkontrolujte odměny v pracovních smlouvách i dohodách.',
      'Použijte sazbu platnou v období, kdy zaměstnanec práci vykonává.',
    ],
    affectedDocuments: [
      { contractType: 'employment', href: '/pracovni', label: 'Pracovní smlouva' },
      { contractType: 'dpp', href: '/dpp', label: 'Dohoda o provedení práce' },
    ],
    sources: [
      { label: 'Sdělení MPSV č. 171/2026 Sb.', href: MINIMUM_WAGE_2027_SOURCE, publisher: 'e-Sbírka' },
      { label: 'MPSV — oznámení minimální mzdy 2027 (7. 9. 2026)', href: 'https://mpsv.gov.cz/minimalni-mzda-v-roce-2027-vzroste-na-24-900-korun', publisher: 'MPSV' },
      { label: 'MPSV — Minimální mzda a vyhlášené předpisy', href: 'https://mpsv.gov.cz/minimalni-mzda', publisher: 'MPSV' },
      { label: 'Zákoník práce, § 111 (e-Sbírka)', href: 'https://e-sbirka.gov.cz/sb/2006/262', publisher: 'e-Sbírka' },
    ],
    verifiedAt: VERIFIED_LABOR_RATES,
  },
  {
    key: 'jmhz-jednotne-mesicni-hlaseni',
    title: 'Jednotné měsíční hlášení zaměstnavatele (JMHZ)',
    audiences: ['employers'],
    status: 'in_force',
    effectiveFrom: '2026-01-01',
    dateLabel: 'Zákon účinný od 1. 1. 2026; hlavní povinnosti od 1. 4. 2026',
    summary:
      'Zákon č. 323/2025 Sb. zavedl jednotné elektronické měsíční hlášení, které nahrazuje řadu dosavadních výkazů zaměstnavatele vůči ČSSZ, úřadům práce a dalším institucím.',
    whatChanges: [
      'Zaměstnavatel podává jedno souhrnné elektronické hlášení za měsíc místo desítek formulářů.',
      'Hlášení za leden až březen 2026 se podávalo v období od 1. 4. do 30. 6. 2026; od dubna 2026 běží řádný měsíční režim.',
      'Od 1. 7. 2026 se zaměstnanec registruje u ČSSZ nejpozději před nástupem do práce.',
      'Údaje z hlášení sdílejí ČSSZ, Úřad práce a další úřady, což mění i některé navazující oznamovací povinnosti.',
    ],
    whatToDo: [
      'Ověřte, že mzdový software nebo účetní hlášení skutečně odesílá a evidujte potvrzení o podání.',
      'Při nástupu zaměstnance nebo dohodáře držte údaje potřebné pro hlášení (identifikace, druh vztahu, vyměřovací základ).',
      'Sledujte aktuality ČSSZ k JMHZ — technické pokyny se během roku upřesňují.',
    ],
    affectedDocuments: [
      { contractType: 'employment', href: '/pracovni', label: 'Pracovní smlouva' },
      { contractType: 'dpp', href: '/dpp', label: 'Dohoda o provedení práce' },
      { href: '/balicek-zamestnavatel', label: 'Zaměstnavatel Start 2026 (nástupní podklady)' },
    ],
    sources: [
      { label: 'ČSSZ — Co je JMHZ', href: 'https://www.cssz.gov.cz/co-je-jmhz-', publisher: 'ČSSZ' },
      { label: 'ČSSZ — Kdo podává JMH, způsob, lhůty a obsah', href: 'https://www.cssz.gov.cz/kdo-podava-jmh-', publisher: 'ČSSZ' },
      { label: 'ČSSZ — Evidence zaměstnanců: přihlášení, změna, odhlášení', href: 'https://www.cssz.gov.cz/evidence-zamestnancu-prihlaseni-zmena-odhlaseni-', publisher: 'ČSSZ' },
      { label: 'MPSV — Legislativní změny účinné od 1. 1. 2026', href: 'https://mpsv.gov.cz/prehledne-legislativni-zmeny-z-gesce-mpsv-ucinne-od-1-ledna-2026', publisher: 'MPSV' },
    ],
    verifiedAt: '2026-12-22',
  },
  {
    key: 'dpp-rozhodna-castka-2026',
    title: 'DPP: rozhodná částka pro účast na pojištění v letech 2026 a 2027',
    audiences: ['employers'],
    status: 'in_force',
    effectiveFrom: '2026-01-01',
    dateLabel: `Rok 2026: ${dppThreshold2026} Kč měsíčně. Od 1. 1. 2027: ${dppThreshold2027} Kč měsíčně.`,
    summary:
      `U DPP se posuzuje měsíční příjem z dohod u jednoho zaměstnavatele. Rozhodná částka pro účast na nemocenském a důchodovém pojištění je ${dppThreshold2026} Kč v roce 2026 a ${dppThreshold2027} Kč od 1. 1. 2027. Limit 300 hodin ročně zůstává.`,
    whatChanges: [
      'Rozhodná částka se odvozuje od průměrné mzdy. Hodnotu pro rok 2027 vyhlásilo sdělení MPSV č. 184/2026 Sb.',
      'Při dosažení částky vzniká odvodová povinnost zaměstnavatele i zaměstnance.',
      'U odměny z DPP pod rozhodnou částkou bez podepsaného prohlášení k dani se od 1. 1. 2027 místo srážkové daně sráží záloha na daň (§ 6 odst. 4 zákona o daních z příjmů).',
      'Obecný rozhodný příjem, který platí i pro dohodu o pracovní činnosti, je 4 500 Kč v roce 2026 a 5 000 Kč od 1. 1. 2027.',
    ],
    whatToDo: [
      'V DPP uvádějte odměnu tak, aby bylo zřejmé, zda se očekává dosažení rozhodné částky.',
      'Hlídejte součet odměn u jednoho zaměstnavatele za měsíc, nikoli jen hodiny.',
    ],
    affectedDocuments: [{ contractType: 'dpp', href: '/dpp', label: 'Dohoda o provedení práce' }],
    sources: [
      { label: 'Sdělení MPSV č. 184/2026 Sb.', href: DPP_THRESHOLD_2027_SOURCE, publisher: 'e-Sbírka' },
      { label: 'MPSV — Legislativní změny účinné od 1. 1. 2026 (sdělení o rozhodné částce)', href: 'https://mpsv.gov.cz/prehledne-legislativni-zmeny-z-gesce-mpsv-ucinne-od-1-ledna-2026', publisher: 'MPSV' },
      { label: 'ČSSZ — Přehled údajů pro sociální zabezpečení v roce 2027', href: 'https://www.cssz.gov.cz/documents/20143/3256204/tz-prehled-nejdulezitejsich-udaju-pro-socialni-zabezpeceni-v-roce-2027.pdf/e52d1b99-8543-f0bb-e445-dc322c0ef6e9', publisher: 'ČSSZ' },
      { label: 'Zákon o daních z příjmů, § 6 (e-Sbírka)', href: 'https://e-sbirka.gov.cz/sb/1992/586', publisher: 'e-Sbírka' },
      { label: 'Zákoník práce, § 75 a násl. (e-Sbírka)', href: 'https://e-sbirka.gov.cz/sb/2006/262', publisher: 'e-Sbírka' },
    ],
    verifiedAt: '2026-12-22',
  },
  {
    key: 'flexinovela-zakoniku-prace',
    title: 'Flexinovela zákoníku práce (zákon č. 120/2025 Sb.)',
    audiences: ['employers'],
    status: 'in_force',
    effectiveFrom: '2025-06-01',
    dateLabel: 'Účinná od 1. 6. 2025',
    summary:
      'Delší zkušební doba (4 měsíce, u vedoucích 8), výpovědní doba běžící od doručení, nová pravidla pro rodiče a další změny, které ovlivňují text pracovních smluv i ukončení pracovního poměru.',
    whatChanges: [
      'Zkušební doba až 4 měsíce (vedoucí zaměstnanci až 8 měsíců), u poměru na dobu určitou nejvýše polovina sjednané doby.',
      'Výpovědní doba zpravidla začíná běžet dnem doručení výpovědi.',
      'Další změny se týkají např. doručování a práce rodičů malých dětí.',
    ],
    whatToDo: [
      'Starší vzory pracovních smluv porovnejte s novou úpravou zkušební doby a doručování.',
      'Při ukončení pracovního poměru počítejte výpovědní dobu podle nových pravidel.',
    ],
    affectedDocuments: [
      { contractType: 'employment', href: '/pracovni', label: 'Pracovní smlouva' },
      { href: '/blog/flexinovela-zakoniku-prace-2026', label: 'Flexinovela — podrobný průvodce' },
      { href: '/blog/vypovedni-doba-pracovni-pomer-2026', label: 'Výpovědní doba 2026' },
    ],
    sources: [
      { label: 'Zákon č. 120/2025 Sb. (e-Sbírka)', href: 'https://e-sbirka.gov.cz/sb/2025/120', publisher: 'e-Sbírka' },
      { label: 'Zákoník práce (e-Sbírka)', href: 'https://e-sbirka.gov.cz/sb/2006/262', publisher: 'e-Sbírka' },
    ],
    verifiedAt: VERIFIED,
  },
  {
    key: 'osvc-minimalni-zalohy-35-procent',
    title: 'Zálohy OSVČ na důchodové pojištění v letech 2026 a 2027',
    audiences: ['self_employed'],
    status: 'in_force',
    effectiveFrom: '2026-07-01',
    dateLabel: 'Změna od 1. 7. 2026 a nová minima od 1. 1. 2027',
    summary:
      'Při hlavní činnosti mimo paušální režim se běžná minimální záloha od ledna 2027 zvyšuje z 5 005 Kč na 5 281 Kč. Vychází z minimálního měsíčního základu ve výši 35 % průměrné mzdy.',
    whatChanges: [
      'Minimální záloha na pojistné pro hlavní činnost: do června 2026 5 720 Kč, od července 2026 5 005 Kč.',
      'Snížení minima od července mění měsíční předpis záloh do budoucna. Zaplacené zálohy se následně zohledňují při ročním Přehledu o příjmech a výdajích; případný doplatek nebo přeplatek závisí na skutečném ročním vyměřovacím základu a evidovaných platbách.',
      'Pro rok 2027 činí průměrná mzda 51 663 Kč. Po zaokrouhlení 35 % této částky nahoru vychází základ 18 083 Kč. Z něj činí 29,2 % po zaokrouhlení nahoru 5 281 Kč měsíčně.',
      'Při vedlejší činnosti s povinností platit zálohy je minimum 1 660 Kč. Kdo začíná s hlavní činností po alespoň 20 předchozích kalendářních letech bez samostatné činnosti, má v roce zahájení a dalších dvou letech snížený základ. Pro rok 2027 z něj vychází 3 772 Kč.',
    ],
    whatToDo: [
      'Zkontrolujte lednový předpis v ePortálu ČSSZ. Je-li předepsaná záloha vyšší než minimum, nesnižujte ji na minimum.',
      'Při zahájení po roce 2024 bez samostatné činnosti v předchozích pěti kalendářních letech se mimo paušální režim zálohy v roce zahájení ani následujícím roce neplatí. Po podání přehledu ale může vzniknout doplatek.',
      'Pokud jste po změně platili vyšší částku, nejdříve zkontrolujte předpis a evidované platby v ePortálu ČSSZ. Konečné roční vypořádání vychází z podaného Přehledu o příjmech a výdajích OSVČ; samotné snížení minimální zálohy proto automaticky neznamená stejnou částku vratitelného přeplatku.',
    ],
    affectedDocuments: [
      { contractType: 'work_contract', href: '/smlouva-o-dilo', label: 'Smlouva o dílo (OSVČ jako zhotovitel)' },
      { contractType: 'cooperation', href: '/spoluprace', label: 'Smlouva o spolupráci' },
    ],
    sources: [
      { label: 'ČSSZ – minimální zálohy OSVČ v roce 2027', href: 'https://www.cssz.gov.cz/zmena-vyse-minimalnich-zaloh-osvc-v-roce-2024', publisher: 'ČSSZ' },
      { label: 'ČSSZ — Informace pro OSVČ o změně pojistného od 1. 7. 2026', href: 'https://www.cssz.gov.cz/-/informace-pro-osvc-o-zmene-pojistneho-na-duchodove-pojisteni-od-1-7-2026', publisher: 'ČSSZ' },
      { label: 'ČSSZ — Zálohy na pojistné na důchodové pojištění', href: 'https://www.cssz.gov.cz/zalohy-na-pojistne-na-duchodove-pojisteni', publisher: 'ČSSZ' },
      { label: 'Nařízení vlády č. 177/2026 Sb. a výpočet průměrné mzdy 2027', href: 'https://e-sbirka.gov.cz/sb/2026/177/2027-01-01?zalozka=duvodovazprava', publisher: 'e-Sbírka' },
      { label: 'Zákon č. 589/1992 Sb. (§ 7, § 14 a § 23b)', href: 'https://e-sbirka.gov.cz/sb/1992/589?zalozka=text', publisher: 'e-Sbírka' },
    ],
    verifiedAt: '2026-12-30',
  },
  {
    key: 'pausalni-dan-2027',
    title: 'Paušální režim 2027: termín oznámení a výše záloh',
    audiences: ['self_employed'],
    status: 'approved_pending',
    effectiveFrom: '2027-01-01',
    dateLabel: '11. 1. 2027 – poslední den pro oznámení vstupu nebo změny pásma od začátku roku',
    summary:
      'Od ledna 2027 činí běžná měsíční záloha v I. pásmu 9 661 Kč. Ve II. pásmu zůstává 16 745 Kč a ve III. pásmu 27 139 Kč.',
    whatChanges: [
      'Pokud splňujete podmínky a pokračujete ve stejném pásmu, nové oznámení o vstupu nepodáváte. Volba EET OFF v takovém případě vyžaduje samostatné oznámení o přihlášení k přirážce.',
      'Pro vstup, dobrovolné vystoupení, změnu pásma nebo volbu EET OFF od začátku roku 2027 je posledním dnem lhůty pondělí 11. 1. 2027. Stejná lhůta platí pro oznámení jiné výše paušální daně za rok 2026. Běžný termín 10. ledna připadá na neděli (§ 33 odst. 4 daňového řádu).',
      'EET OFF mohou zvolit OSVČ v I. pásmu s příjmy ze samostatné činnosti za rok 2026 nejvýše 1 milion Kč. Nemusejí pak evidovat tržby a v jedné měsíční platbě odvádějí 11 061 Kč včetně přirážky 1 400 Kč.',
    ],
    whatToDo: [
      'Ověřte příjmy pro zvolené pásmo, povinnosti k DPH a případný souběh se zaměstnáním. Máte-li datovou schránku zřízenou ze zákona, oznámení o vstupu podejte elektronicky.',
      'Zkontrolujte trvalý příkaz. Běžná záloha musí být na účtu finančního úřadu do 20. dne daného měsíce. Při pokračování v I. pásmu bez EET OFF je lednová záloha 9 661 Kč splatná 20. 1. 2027.',
      'Začínáte-li podnikat až během roku a splňujete podmínky, oznamte vstup i případnou volbu EET OFF nejpozději v den zahájení činnosti. První zálohu zaplaťte spolu s další do 20. dne následujícího měsíce.',
    ],
    affectedDocuments: [
      { contractType: 'cooperation', href: '/spoluprace', label: 'Smlouva o spolupráci' },
      { contractType: 'service', href: '/sluzby', label: 'Smlouva o poskytování služeb' },
    ],
    sources: [
      { label: 'Finanční správa — Paušální daň 2027: nové zálohy a termíny', href: 'https://financnisprava.gov.cz/cs/financni-sprava/media-a-verejnost/tiskove-zpravy-gfr/tiskove-zpravy-2026/pausalni-dan-2027-nove-zalohy-a-moznost-eet-off', publisher: 'Finanční správa' },
      { label: 'Finanční správa — Tiskopisy pro EET OFF v roce 2027', href: 'https://financnisprava.gov.cz/cs/financni-sprava/novinky/novinky-2026/eet-off-pro-rok-2027-ktery-tiskopis', publisher: 'Finanční správa' },
      { label: 'Finanční správa — Podmínky vstupu a splatnost první zálohy', href: 'https://financnisprava.gov.cz/cs/dane/dane/dan-z-prijmu/pausalni-dan/obecne-informace', publisher: 'Finanční správa' },
      { label: 'Zákon č. 180/2026 Sb., o evidenci tržeb', href: 'https://e-sbirka.gov.cz/sb/2026/180/2027-01-01', publisher: 'e-Sbírka' },
      { label: 'Nařízení vlády č. 177/2026 Sb. a výpočet průměrné mzdy 2027', href: 'https://e-sbirka.gov.cz/sb/2026/177/2027-01-01?zalozka=duvodovazprava', publisher: 'e-Sbírka' },
    ],
    verifiedAt: '2026-12-30',
  },
  {
    key: 'evidence-trzeb-2027',
    title: 'Evidence tržeb od 1. 1. 2027 (EET 2.0)',
    audiences: ['self_employed'],
    status: 'approved_pending',
    effectiveFrom: '2027-01-01',
    dateLabel: 'Od 1. 1. 2027, zákon č. 180/2026 Sb.',
    summary:
      'Zákon č. 180/2026 Sb. znovu zavádí evidenci tržeb. Podnikatel posílá finanční správě údaje o platbách, které přijme při osobním kontaktu, v provozovně nebo v dopravním prostředku.',
    whatChanges: [
      'Evidují se platby na místě: v hotovosti, kartou nebo QR kódem. Platby na dálku, například přes platební bránu, se neevidují.',
      'Zákon stanoví výjimky (§ 11 až 13). Evidovat nemusí například podnikatel v paušálním režimu, který platí zálohu s přirážkou (EET OFF).',
    ],
    whatToDo: [
      'Zjistěte, zda přijímáte platby na místě a zda se na vás vztahuje některá výjimka.',
      'Ověřte, že vaše pokladna nebo aplikace umí údaje odesílat; postup zveřejňuje Finanční správa.',
    ],
    affectedDocuments: [],
    sources: [
      { label: 'e-Sbírka — zákon č. 180/2026 Sb., o evidenci tržeb', href: 'https://e-sbirka.gov.cz/sb/2026/180', publisher: 'e-Sbírka' },
      { label: 'Finanční správa — EET 2.0', href: 'https://financnisprava.gov.cz/assets/cs/prilohy/fs-financni-sprava-cr/ETR_EET2.0.pdf', publisher: 'Finanční správa' },
    ],
    verifiedAt: '2026-12-22',
  },
  {
    key: 'novy-zakon-o-ucetnictvi',
    title: 'Nový zákon o účetnictví (sněmovní tisk 63)',
    audiences: ['self_employed'],
    status: 'in_progress',
    effectiveFrom: null,
    dateLabel: 'V Poslanecké sněmovně; datum účinnosti není dosud jisté',
    summary:
      'Vláda předložila nový zákon o účetnictví Sněmovně 12. 12. 2025 (tisk 63). Po prvním čtení jej garanční rozpočtový výbor přerušil. Dokud není schválen a vyhlášen, platí dosavadní zákon č. 563/1991 Sb.',
    whatChanges: [
      'Návrh přepracovává koncepci účetnictví (účetní jednotky, výkaznictví, návaznost na evropské předpisy).',
      'Konečná podoba i účinnost vzejdou až z dalšího projednávání.',
    ],
    whatToDo: [
      'Zatím není třeba nic měnit; sledujte průběh tisku 63 a informace MF ČR.',
      'Pokud vedete účetnictví (ne daňovou evidenci), počítejte s přechodným obdobím po schválení.',
    ],
    affectedDocuments: [],
    sources: [
      { label: 'PSP ČR — Sněmovní tisk 63 (nový zákon o účetnictví)', href: 'https://www.psp.cz/sqw/historie.sqw?o=10&t=63', publisher: 'PSP ČR' },
      { label: 'Finanční správa — Účetnictví: obecné informace', href: 'https://financnisprava.gov.cz/cs/dane/dane/dan-z-prijmu/ucetnictvi/obecne-informace', publisher: 'Finanční správa' },
    ],
    verifiedAt: VERIFIED,
  },
  {
    key: 'pravo-na-opravu-novela-ochrany-spotrebitele',
    title: 'Delší doba pro vytknutí vady po opravě (zákon č. 271/2026 Sb.)',
    audiences: ['consumers', 'self_employed'],
    status: 'approved_pending',
    effectiveFrom: '2027-01-01',
    dateLabel: 'Od 1. 1. 2027, zákon č. 271/2026 Sb. (vyhlášen 18. 12. 2026)',
    summary:
      'Novela mění pravidla proti klamavým tvrzením o udržitelnosti a některá práva při opravě zboží. Smlouvy uzavřené před 1. 1. 2027 se řídí dosavadní úpravou.',
    whatChanges: [
      'Je-li vada odstraněna opravou, prodlužuje se doba k vytknutí vady ze dvou na tři roky od převzetí (§ 2165 odst. 4 OZ). Nezavádí se plošná tříletá záruka.',
      'U použité věci, u které strany dobu zkrátily, se tato doba při prvním odstranění vady opravou prodlužuje o jeden rok (§ 2168 odst. 2 OZ).',
      'Zákaz klamavých ekologických tvrzení a nové informační povinnosti prodejců.',
    ],
    whatToDo: [
      'Při reklamaci výrobku upozorněte spotřebitele na delší dobu pro vytknutí vady při opravě a zaznamenejte způsob vyřízení reklamace.',
      'Spotřebitelé: uschovejte potvrzení o reklamaci a opravě; účinek na dobu k vytknutí vady závisí na použitelném režimu.',
    ],
    affectedDocuments: [
      { contractType: 'general_sale', href: '/kupni', label: 'Kupní smlouva' },
      { contractType: 'car_sale', href: '/auto', label: 'Kupní smlouva na vozidlo' },
    ],
    sources: [
      { label: 'e-Sbírka — zákon č. 271/2026 Sb.', href: 'https://e-sbirka.gov.cz/sb/2026/271', publisher: 'e-Sbírka' },
      { label: 'PSP ČR — Sněmovní tisk 53 a stav projednání', href: 'https://www.psp.cz/sqw/historie.sqw?o=10&t=53', publisher: 'PSP ČR' },
      { label: 'PSP ČR — Schválené znění, včetně účinnosti', href: 'https://www.psp.cz/sqw/text/orig2.sqw?idd=281943', publisher: 'PSP ČR' },
      { label: 'MPO — Vláda schválila novelu zákona o ochraně spotřebitele a OZ', href: 'https://mpo.gov.cz/cz/rozcestnik/pro-media/tiskove-zpravy/delsi-zarucni-doba--stopka-pro-klamava-tvrzeni-a-konec-lakovani-nazeleno--vlada-schvalila-novelu-zakona-o-ochrane-spotrebitele-a-obcanskeho-zakoniku--289118/', publisher: 'MPO' },
      { label: 'Směrnice (EU) 2024/1799 o právu na opravu (EUR-Lex)', href: 'https://eur-lex.europa.eu/eli/dir/2024/1799/oj', publisher: 'EUR-Lex' },
    ],
    verifiedAt: '2026-12-30',
    escalation: 'Nové povinnosti pro prodejce mohou vyžadovat úpravu obchodních podmínek — u složitějšího sortimentu doporučujeme individuální posouzení.',
  },
  {
    key: 'online-odstoupeni-2027',
    title: 'Online odstoupení od spotřebitelské smlouvy (§ 1830a OZ)',
    audiences: ['consumers', 'self_employed', 'contracts_online'],
    status: 'approved_pending',
    effectiveFrom: '2027-01-01',
    dateLabel: 'Od 1. 1. 2027, zákon č. 159/2026 Sb.',
    summary:
      'U spotřebitelských smluv uzavřených na dálku přes online rozhraní musí podnikatel umožnit online odstoupení, pokud spotřebiteli toto právo náleží.',
    whatChanges: [
      'Funkce pro odeslání a potvrzení odstoupení musí být snadno dostupná po dobu, kdy lze odstoupit.',
      'Spotřebitel dostane bez zbytečného odkladu potvrzení s obsahem prohlášení a datem a časem odeslání v textové podobě.',
      'Funkce sama nevytváří právo odstoupit tam, kde je zákon vylučuje nebo již zaniklo.',
    ],
    whatToDo: [
      'Prodejci: ověřte rozsah podle jednotlivých produktů, umístění a poučení před uzavřením smlouvy i skutečné doručení potvrzení.',
      'Spotřebitelé: pokud právo na odstoupení máte, uložte si potvrzení o odeslání.',
    ],
    affectedDocuments: [],
    sources: [
      { label: 'e-Sbírka — zákon č. 159/2026 Sb.', href: 'https://e-sbirka.gov.cz/sb/2026/159', publisher: 'e-Sbírka' },
      { label: 'EUR-Lex — směrnice (EU) 2023/2673, čl. 11a', href: 'https://eur-lex.europa.eu/eli/dir/2023/2673/oj', publisher: 'EUR-Lex' },
    ],
    verifiedAt: '2026-12-08',
  },
  {
    key: 'eudi-penezenka-digitalni-identity',
    title: 'Evropská peněženka digitální identity a česká Valetka',
    audiences: ['contracts_online', 'drivers', 'consumers'],
    status: 'in_force',
    effectiveFrom: '2024-05-20',
    dateLabel: 'Nařízení (EU) 2024/1183 platí od 20. 5. 2024. Česká aplikace se připravuje.',
    summary:
      'Digitální a informační agentura plánuje zpřístupnit českou peněženku Valetka do konce roku 2027. Její používání bude dobrovolné. Aplikace eDoklady funguje dál.',
    whatChanges: [
      'Unijní lhůta pro zpřístupnění alespoň jedné evropské peněženky v každém členském státě připadá na prosinec 2026. Český harmonogram počítá s pozdějším spuštěním.',
      'Valetka má umožnit prokázání totožnosti i podpis smlouvy na dálku. Samotným přihlášením do služby smlouvu nepodepisujete.',
      'Nejpozději v prosinci 2027 musí evropské peněženky na žádost uživatele začít přijímat i soukromí poskytovatelé služeb, pokud jim právní předpis nebo smlouva ukládá silnou autentizaci uživatele při online identifikaci. Podle čl. 5f odst. 2 se tato povinnost nevztahuje na mikropodniky a malé podniky.',
    ],
    whatToDo: [
      'Před podpisem si ověřte, jakou formu konkrétní smlouva vyžaduje. Kvalifikovaný elektronický podpis má stejné právní účinky jako vlastnoruční podpis.',
      'Pokud potřebujete úředně ověřený podpis, ověřte si předem u příjemce dokumentu postup pro elektronické podání.',
    ],
    affectedDocuments: [
      { href: '/blog/elektronicky-podpis-elegalizace-2026', label: 'Elektronický podpis a eLegalizace' },
      { contractType: 'power_of_attorney', href: '/plna-moc', label: 'Plná moc' },
    ],
    sources: [
      { label: 'Nařízení (EU) 2024/1183 (EUR-Lex)', href: 'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX%3A32024R1183', publisher: 'EUR-Lex' },
      { label: 'Nařízení eIDAS (EU) č. 910/2014, čl. 5a, 5f a 25', href: 'https://eur-lex.europa.eu/legal-content/CS/TXT/?uri=CELEX%3A02014R0910-20241018', publisher: 'EUR-Lex' },
      { label: 'Evropská komise — lhůta pro zpřístupnění peněženek', href: 'https://digital-strategy.ec.europa.eu/en/policies/eudi-regulation', publisher: 'Evropská komise' },
      { label: 'DIA — plán spuštění české peněženky Valetka', href: 'https://www.dia.gov.cz/cs/aktuality/stat-vybral-dodavatele-evropske-penezenky-digitalni-identity', publisher: 'DIA' },
    ],
    verifiedAt: '2026-12-30',
  },
  {
    key: 'smernice-ridicske-prukazy-2025-2205',
    title: 'Nová evropská směrnice o řidičských průkazech (směrnice (EU) 2025/2205)',
    audiences: ['drivers'],
    status: 'approved_pending',
    effectiveFrom: '2029-11-26',
    dateLabel: 'Vyhlášena 5. 11. 2025; transpozice do 26. 11. 2028, použití od 26. 11. 2029',
    summary:
      'Směrnice modernizuje pravidla pro řidičské průkazy v EU: zavádí digitální řidičský průkaz v mobilu uznávaný ve všech členských státech, upravuje pravidla pro začínající řidiče a zdravotní způsobilost. Česko ji musí provést do listopadu 2028.',
    whatChanges: [
      'Digitální řidičský průkaz jako rovnocenná forma, do budoucna v evropské peněžence digitální identity.',
      'Změny pro začínající řidiče a doprovázené řízení podle evropských pravidel.',
      'Vnitrostátní zákon vzejde až z transpozice; do té doby platí dosavadní úprava.',
    ],
    whatToDo: [
      'Pro rok 2027 se v této oblasti nic nemění; sledujte transpoziční návrh Ministerstva dopravy.',
      'Při prodeji nebo koupi auta postupujte podle dnešních pravidel přepisu (viz průvodce).',
    ],
    affectedDocuments: [
      { contractType: 'car_sale', href: '/auto', label: 'Kupní smlouva na vozidlo' },
      { href: '/blog/prepis-vozidla-2026', label: 'Přepis vozidla 2026' },
    ],
    sources: [
      { label: 'Směrnice (EU) 2025/2205 (EUR-Lex)', href: 'https://eur-lex.europa.eu/eli/dir/2025/2205/oj', publisher: 'EUR-Lex' },
      { label: 'Evropská komise — Modernised EU rules on driving licences enter into force', href: 'https://transport.ec.europa.eu/news-events/news/modernised-eu-rules-driving-licences-and-driving-disqualifications-enter-force-2025-11-25_en', publisher: 'Evropská komise' },
    ],
    verifiedAt: VERIFIED,
  },
];

/** Položky radaru; `status` se počítá při každém čtení podle data účinnosti. */
export const LEGAL_CHANGES: readonly LegalChange[] = RADAR_ENTRIES.map((entry) => ({
  ...entry,
  get status() {
    return getLegalChangeStatus(entry);
  },
}));

export function getLegalChange(key: string): LegalChange | null {
  return LEGAL_CHANGES.find((change) => change.key === key) ?? null;
}

export function getLegalChangesForAudience(audience: LegalAudience): LegalChange[] {
  const order: Record<LegalChangeStatus, number> = { in_force: 0, approved_pending: 1, in_progress: 2, proposal: 3 };
  return LEGAL_CHANGES.filter((change) => change.audiences.includes(audience)).sort(
    (a, b) => order[a.status] - order[b.status],
  );
}

export function getLegalChangesForContract(contractType: ContractType): LegalChange[] {
  return LEGAL_CHANGES.filter((change) =>
    change.affectedDocuments.some((document) => document.contractType === contractType),
  );
}

export const LEGAL_AUDIENCE_LIST = LEGAL_AUDIENCES.map((key) => LEGAL_AUDIENCE_HUBS[key]);

/** Nejnovější datum kontroly napříč radarem — pro „Aktualizováno“. */
export function getRadarUpdatedAt(): string {
  return LEGAL_CHANGES.reduce((latest, change) => (change.verifiedAt > latest ? change.verifiedAt : latest), VERIFIED);
}

/** Nejstarší datum kontroly napříč radarem — pro „Právní stav ověřen“. */
export function getRadarVerifiedAt(): string {
  return LEGAL_CHANGES.reduce((oldest, change) => (change.verifiedAt < oldest ? change.verifiedAt : oldest), VERIFIED);
}

/** Položky, které jsou po lhůtě kontroly (90 dní) — pro interní admin. */
export function getLegalChangesNeedingReview(now: Date = new Date(), maxAgeDays = 90): LegalChange[] {
  const threshold = now.getTime() - maxAgeDays * 86_400_000;
  return LEGAL_CHANGES.filter((change) => Date.parse(change.verifiedAt) < threshold);
}
