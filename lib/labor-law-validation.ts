import {
  DPP_MAX_HOURS_PER_YEAR,
  ZP_TRIAL_FIXED_TERM_MAX_RATIO,
  ZP_TRIAL_MONTHS_LEADERSHIP,
  ZP_BREAK_MIN_MINUTES,
  ZP_FIXED_TERM_MAX_MONTHS,
  ZP_NON_COMPETE_MAX_MONTHS,
  ZP_TRIAL_MONTHS_STANDARD,
  ZP_VACATION_MIN_WEEKS,
  ZP_WEEKLY_HOURS_MAX,
} from '@/lib/legal-constants-2026';
import { getLaborRates, getMinimumDppRemuneration, getProportionalMonthlyMinimum, parseLaborDate } from '@/lib/legal/labor-rates';
import { parseCzkCents } from '@/lib/money';

export type LaborValidationLocale = 'cs' | 'en' | 'ua';

export type LaborValidationIssue = {
  code:
    | 'labor_pay_invalid'
    | 'hourly_wage_below_minimum'
    | 'monthly_wage_below_minimum'
    | 'weekly_hours_not_positive'
    | 'weekly_hours_above_maximum'
    | 'break_below_minimum'
    | 'vacation_below_minimum'
    | 'non_compete_period_out_of_range'
    | 'fixed_term_above_maximum'
    | 'notice_period_below_minimum'
    | 'trial_period_invalid'
    | 'trial_period_above_role_maximum'
    | 'trial_period_above_fixed_term_half'
    | 'labor_date_invalid'
    | 'fixed_term_dates_invalid'
    | 'dpp_hours_required_for_fixed_remuneration'
    | 'dpp_hours_above_maximum'
    | 'dpp_fixed_remuneration_below_minimum';
  field: string;
  actual?: number;
  minimum?: number;
  minimumTotal?: number;
  maximum?: number;
  year?: number;
};

type EmploymentLegalData = {
  salaryType?: unknown;
  salary?: unknown;
  hourlyRate?: unknown;
  workHours?: unknown;
  noticePeriod?: unknown;
  trialPeriodMonths?: unknown;
  employmentType?: unknown;
  startDate?: unknown;
  endDate?: unknown;
  isManager?: unknown;
  isExecutive?: unknown;
  isLeader?: unknown;
  breakMinutes?: unknown;
  vacationWeeks?: unknown;
  nonCompete?: unknown;
  nonCompetePeriod?: unknown;
  tier?: unknown;
};

type DppLegalData = {
  remunerationType?: unknown;
  hourlyRate?: unknown;
  totalRemuneration?: unknown;
  estimatedHours?: unknown;
  durationType?: unknown;
  startDate?: unknown;
  endDate?: unknown;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** Číselná pole nesmí vyložit třetí desetinné místo jako oddělovač tisíců. */
export function parseLaborPay(value: unknown): number | null {
  const amount = typeof value === 'string' ? value.trim().replace(',', '.') : value;
  const cents = parseCzkCents(amount, { numberInput: true });
  return cents === null ? null : cents / 100;
}

function readPay(data: EmploymentLegalData & DppLegalData, field: 'salary' | 'totalRemuneration' | 'hourlyRate', issues: LaborValidationIssue[]) {
  const amount = parseLaborPay(data[field]);
  if (amount === null && String(data[field] ?? '').trim()) issues.push({ code: 'labor_pay_invalid', field });
  return amount;
}

function finiteNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value !== 'string' || !value.trim()) return null;
  const parsed = Number(value.trim().replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

function getLaborDateIssues(startDate: unknown, fixedEndDate: unknown): LaborValidationIssue[] {
  const issues: LaborValidationIssue[] = [];
  if (startDate && !parseLaborDate(startDate)) issues.push({ code: 'labor_date_invalid', field: 'startDate' });
  if (fixedEndDate && !parseLaborDate(fixedEndDate)) issues.push({ code: 'labor_date_invalid', field: 'endDate' });
  return issues;
}

function addCalendarMonths(date: Date, months: number): Date {
  const targetMonth = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const lastDay = new Date(Date.UTC(
    targetMonth.getUTCFullYear(),
    targetMonth.getUTCMonth() + 1,
    0,
  )).getUTCDate();
  targetMonth.setUTCDate(Math.min(date.getUTCDate(), lastDay));
  return targetMonth;
}

function isLeadershipRole(data: EmploymentLegalData): boolean {
  // § 11 ZP: rozhoduje oprávnění řídit podřízené, ne název pozice.
  return Boolean(data.isManager || data.isExecutive || data.isLeader);
}

export function getMaximumFixedTermTrialMonths(
  startDateValue: unknown,
  endDateValue: unknown,
  roleMaximum: number,
): number | null {
  const startDate = parseLaborDate(startDateValue);
  const endDate = parseLaborDate(endDateValue);
  if (!startDate || !endDate || endDate.getTime() < startDate.getTime()) return null;

  // The fixed term includes its final calendar day. The probation period is
  // expressed by the builder in whole calendar months and must fit into one
  // half of that inclusive term (§ 35(3) ZP).
  const fixedTermDuration = endDate.getTime() + DAY_MS - startDate.getTime();
  const latestTrialEndExclusive = startDate.getTime()
    + fixedTermDuration * ZP_TRIAL_FIXED_TERM_MAX_RATIO;

  let maximum = 0;
  for (let months = 1; months <= roleMaximum; months += 1) {
    if (addCalendarMonths(startDate, months).getTime() <= latestTrialEndExclusive) {
      maximum = months;
    }
  }
  return maximum;
}

/** Defensive rendering fallback; checkout validation still rejects any rewrite. */
export function getEffectiveTrialPeriodMonths<T extends object>(input: T): number {
  const data = input as EmploymentLegalData;
  const requested = finiteNumber(data.trialPeriodMonths);
  if (requested === null || !Number.isInteger(requested) || requested <= 0) return 0;
  const roleMaximum = isLeadershipRole(data)
    ? ZP_TRIAL_MONTHS_LEADERSHIP
    : ZP_TRIAL_MONTHS_STANDARD;
  const fixedTermMaximum = data.employmentType === 'fixed'
    ? getMaximumFixedTermTrialMonths(data.startDate, data.endDate, roleMaximum)
    : null;
  return Math.min(requested, fixedTermMaximum === null ? roleMaximum : fixedTermMaximum);
}

export function getEmploymentLegalIssues(data: EmploymentLegalData): LaborValidationIssue[] {
  const fixedEndDate = data.employmentType === 'fixed' ? data.endDate : undefined;
  const issues = getLaborDateIssues(data.startDate, fixedEndDate);
  const rates = getLaborRates(data.startDate, fixedEndDate);
  const weeklyHours = finiteNumber(data.workHours) ?? 40;
  if (weeklyHours <= 0) issues.push({ code: 'weekly_hours_not_positive', field: 'workHours' });
  if (weeklyHours > ZP_WEEKLY_HOURS_MAX) {
    issues.push({ code: 'weekly_hours_above_maximum', field: 'workHours', actual: weeklyHours, maximum: ZP_WEEKLY_HOURS_MAX });
  }
  const breakMinutes = finiteNumber(data.breakMinutes);
  if (breakMinutes !== null && breakMinutes < ZP_BREAK_MIN_MINUTES) {
    issues.push({ code: 'break_below_minimum', field: 'breakMinutes', actual: breakMinutes, minimum: ZP_BREAK_MIN_MINUTES });
  }
  const vacationWeeks = finiteNumber(data.vacationWeeks);
  if (vacationWeeks !== null && vacationWeeks < ZP_VACATION_MIN_WEEKS) {
    issues.push({ code: 'vacation_below_minimum', field: 'vacationWeeks', actual: vacationWeeks, minimum: ZP_VACATION_MIN_WEEKS });
  }
  // V základní variantě se doložka do smlouvy netiskne a pole není vidět.
  const nonCompetePeriod = data.nonCompete && data.tier !== 'basic' ? finiteNumber(data.nonCompetePeriod) : null;
  if (nonCompetePeriod !== null
    && (!Number.isInteger(nonCompetePeriod) || nonCompetePeriod < 1 || nonCompetePeriod > ZP_NON_COMPETE_MAX_MONTHS)) {
    issues.push({ code: 'non_compete_period_out_of_range', field: 'nonCompetePeriod', actual: nonCompetePeriod, maximum: ZP_NON_COMPETE_MAX_MONTHS });
  }
  const termStart = parseLaborDate(data.startDate);
  const termEnd = parseLaborDate(fixedEndDate);
  if (termStart && termEnd && termEnd.getTime() >= addCalendarMonths(termStart, ZP_FIXED_TERM_MAX_MONTHS).getTime()) {
    issues.push({ code: 'fixed_term_above_maximum', field: 'endDate' });
  }
  const salaryType = data.salaryType === 'hourly'
    || (!String(data.salary ?? '').trim() && String(data.hourlyRate ?? '').trim())
    ? 'hourly'
    : 'monthly';

  if (salaryType === 'hourly') {
    const hourlyRate = readPay(data, 'hourlyRate', issues);
    if (hourlyRate !== null && hourlyRate < rates.hourlyMinimum) {
      issues.push({
        code: 'hourly_wage_below_minimum',
        field: 'hourlyRate',
        actual: hourlyRate,
        minimum: rates.hourlyMinimum,
        year: rates.year,
      });
    }
  } else {
    const salary = readPay(data, 'salary', issues);
    if (salary !== null && weeklyHours > 0) {
      const proportionalMinimum = getProportionalMonthlyMinimum(rates.monthlyMinimum, weeklyHours);
      if (salary < proportionalMinimum) {
        issues.push({
          code: 'monthly_wage_below_minimum',
          field: 'salary',
          actual: salary,
          minimum: proportionalMinimum,
          year: rates.year,
        });
      }
    }
  }

  const noticePeriod = finiteNumber(data.noticePeriod);
  if (noticePeriod !== null && (!Number.isInteger(noticePeriod) || noticePeriod < 2)) {
    issues.push({
      code: 'notice_period_below_minimum',
      field: 'noticePeriod',
      actual: noticePeriod,
      minimum: 2,
    });
  }

  const trialPeriod = finiteNumber(data.trialPeriodMonths);
  if (trialPeriod !== null && (!Number.isInteger(trialPeriod) || trialPeriod < 0)) {
    issues.push({ code: 'trial_period_invalid', field: 'trialPeriodMonths', actual: trialPeriod });
    return issues;
  }

  if (trialPeriod !== null && trialPeriod > 0) {
    const roleMaximum = isLeadershipRole(data)
      ? ZP_TRIAL_MONTHS_LEADERSHIP
      : ZP_TRIAL_MONTHS_STANDARD;
    if (trialPeriod > roleMaximum) {
      issues.push({
        code: 'trial_period_above_role_maximum',
        field: 'trialPeriodMonths',
        actual: trialPeriod,
        maximum: roleMaximum,
      });
    }

    if (data.employmentType === 'fixed') {
      const startDate = parseLaborDate(data.startDate);
      const endDate = parseLaborDate(data.endDate);
      if (startDate && endDate && endDate.getTime() < startDate.getTime()) {
        issues.push({ code: 'fixed_term_dates_invalid', field: 'endDate' });
      } else {
        const fixedTermMaximum = getMaximumFixedTermTrialMonths(
          data.startDate,
          data.endDate,
          roleMaximum,
        );
        if (fixedTermMaximum !== null && trialPeriod > fixedTermMaximum) {
          issues.push({
            code: 'trial_period_above_fixed_term_half',
            field: 'trialPeriodMonths',
            actual: trialPeriod,
            maximum: fixedTermMaximum,
          });
        }
      }
    }
  } else if (data.employmentType === 'fixed') {
    const startDate = parseLaborDate(data.startDate);
    const endDate = parseLaborDate(data.endDate);
    if (startDate && endDate && endDate.getTime() < startDate.getTime()) {
      issues.push({ code: 'fixed_term_dates_invalid', field: 'endDate' });
    }
  }

  return issues;
}

export function getDppLegalIssues(data: DppLegalData): LaborValidationIssue[] {
  const fixedEndDate = data.durationType === 'fixed' ? data.endDate : undefined;
  const issues = getLaborDateIssues(data.startDate, fixedEndDate);
  const rates = getLaborRates(data.startDate, fixedEndDate);
  const estimatedHours = finiteNumber(data.estimatedHours);

  if (estimatedHours !== null && estimatedHours > DPP_MAX_HOURS_PER_YEAR) {
    issues.push({
      code: 'dpp_hours_above_maximum',
      field: 'estimatedHours',
      actual: estimatedHours,
      maximum: DPP_MAX_HOURS_PER_YEAR,
    });
  }

  const remunerationType = data.remunerationType === 'hourly'
    || (!String(data.totalRemuneration ?? '').trim() && String(data.hourlyRate ?? '').trim())
    ? 'hourly'
    : 'fixed';
  if (remunerationType === 'hourly') {
    const hourlyRate = readPay(data, 'hourlyRate', issues);
    if (hourlyRate !== null && hourlyRate < rates.hourlyMinimum) {
      issues.push({
        code: 'hourly_wage_below_minimum',
        field: 'hourlyRate',
        actual: hourlyRate,
        minimum: rates.hourlyMinimum,
        year: rates.year,
      });
    }
  } else {
    const totalRemuneration = readPay(data, 'totalRemuneration', issues);
    if (totalRemuneration !== null && (estimatedHours === null || estimatedHours <= 0)) {
      issues.push({
        code: 'dpp_hours_required_for_fixed_remuneration',
        field: 'estimatedHours',
      });
    } else if (totalRemuneration !== null && estimatedHours !== null && estimatedHours > 0) {
      const minimumTotal = getMinimumDppRemuneration(rates.hourlyMinimum, estimatedHours);
      if (totalRemuneration < minimumTotal) {
        issues.push({
          code: 'dpp_fixed_remuneration_below_minimum',
          field: 'totalRemuneration',
          actual: totalRemuneration / estimatedHours,
          minimumTotal,
          minimum: rates.hourlyMinimum,
          year: rates.year,
        });
      }
    }
  }

  if (data.durationType === 'fixed') {
    const startDate = parseLaborDate(data.startDate);
    const endDate = parseLaborDate(data.endDate);
    if (startDate && endDate && endDate.getTime() < startDate.getTime()) {
      issues.push({ code: 'fixed_term_dates_invalid', field: 'endDate' });
    }
  }

  return issues;
}

function czk(value: number | undefined, locale: LaborValidationLocale): string {
  return new Intl.NumberFormat(locale === 'cs' ? 'cs-CZ' : locale === 'ua' ? 'uk-UA' : 'en-GB', {
    minimumFractionDigits: value && value % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value ?? 0);
}

export function getLaborValidationMessage(
  issue: LaborValidationIssue,
  locale: LaborValidationLocale,
): string {
  const messages = {
    cs: {
      labor_pay_invalid: 'Zadejte kladnou částku v Kč bez mezer a nejvýše se dvěma desetinnými místy.',
      hourly_wage_below_minimum: `Hodinová mzda nebo odměna musí být v roce ${issue.year} alespoň ${czk(issue.minimum, locale)} Kč.`,
      monthly_wage_below_minimum: `Zadaná měsíční mzda je pod poměrnou minimální mzdou ${czk(issue.minimum, locale)} Kč pro uvedený týdenní úvazek v roce ${issue.year}.`,
      weekly_hours_not_positive: 'Týdenní pracovní doba musí být kladná.',
      weekly_hours_above_maximum: `Týdenní pracovní doba může činit nejvýše ${issue.maximum} hodin (§ 79 odst. 1 ZP).`,
      break_below_minimum: `Přestávka na jídlo a oddech musí trvat nejméně ${issue.minimum} minut (§ 88 odst. 1 ZP).`,
      vacation_below_minimum: `Dovolená musí činit nejméně ${issue.minimum} týdny v kalendářním roce (§ 212 odst. 1 ZP).`,
      non_compete_period_out_of_range: `Délku konkurenční doložky zadejte v celých měsících od 1 do ${issue.maximum} (§ 310 odst. 1 ZP).`,
      fixed_term_above_maximum: 'Pracovní poměr na dobu určitou lze sjednat nejdéle na 3 roky (§ 39 odst. 2 ZP). Zvolte dřívější datum konce nebo dobu neurčitou.',
      notice_period_below_minimum: 'Obecná výpovědní doba musí být zadána v celých měsících a činit nejméně 2 měsíce; zvláštní jednoměsíční minimum podle § 52 písm. f) až h) se uplatní podle skutečného důvodu výpovědi.',
      trial_period_invalid: 'Zkušební dobu zadejte jako nezáporný počet celých měsíců.',
      trial_period_above_role_maximum: `Zkušební doba může činit nejvýše ${issue.maximum} měsíců (§ 35 ZP).`,
      trial_period_above_fixed_term_half: `U zadané doby určité lze ve formuláři sjednat zkušební dobu nejvýše ${issue.maximum} měsíců, aby nepřesáhla polovinu pracovního poměru (§ 35 odst. 3 ZP).`,
      fixed_term_dates_invalid: 'Datum konce doby určité nesmí předcházet dni nástupu.',
      labor_date_invalid: 'Zadejte platné datum.',
      dpp_hours_required_for_fixed_remuneration: 'U pevné odměny doplňte předpokládaný počet hodin, aby bylo možné ověřit minimální hodinovou odměnu.',
      dpp_hours_above_maximum: `Rozsah DPP nesmí překročit ${issue.maximum} hodin za kalendářní rok u jednoho zaměstnavatele (§ 75 ZP).`,
      dpp_fixed_remuneration_below_minimum: `Pro zadaný počet hodin zadejte pevnou odměnu alespoň ${czk(issue.minimumTotal, locale)} Kč. Minimum pro rok ${issue.year} je ${czk(issue.minimum, locale)} Kč/hod.`,
    },
    en: {
      labor_pay_invalid: 'Enter a positive CZK amount without spaces and with at most two decimal places.',
      hourly_wage_below_minimum: `Hourly pay must be at least CZK ${czk(issue.minimum, locale)} in ${issue.year}.`,
      monthly_wage_below_minimum: `The monthly pay is below the proportional minimum of CZK ${czk(issue.minimum, locale)} for the stated weekly hours in ${issue.year}.`,
      weekly_hours_not_positive: 'Weekly working hours must be greater than zero.',
      weekly_hours_above_maximum: `Weekly working hours may not exceed ${issue.maximum} (Section 79(1)).`,
      break_below_minimum: `The meal and rest break must be at least ${issue.minimum} minutes (Section 88(1)).`,
      vacation_below_minimum: `Holiday must be at least ${issue.minimum} weeks per calendar year (Section 212(1)).`,
      non_compete_period_out_of_range: `Enter the non-compete period in whole months from 1 to ${issue.maximum} (Section 310(1)).`,
      fixed_term_above_maximum: 'Fixed-term employment may be agreed for at most 3 years (Section 39(2)). Choose an earlier end date or an indefinite term.',
      notice_period_below_minimum: 'Enter the general notice period as a whole number of at least 2 months; the special one-month statutory minimum under Section 52(f)–(h) depends on the actual reason for notice.',
      trial_period_invalid: 'Enter probation as a non-negative whole number of months.',
      trial_period_above_role_maximum: `Probation may not exceed ${issue.maximum} months (Section 35).`,
      trial_period_above_fixed_term_half: `For this fixed term, the builder permits at most ${issue.maximum} whole months of probation so it does not exceed half of the employment term (Section 35(3)).`,
      fixed_term_dates_invalid: 'The fixed-term end date must not precede the start date.',
      labor_date_invalid: 'Enter a valid date.',
      dpp_hours_required_for_fixed_remuneration: 'For fixed remuneration, add estimated hours so the minimum hourly pay can be checked.',
      dpp_hours_above_maximum: `A DPP may not exceed ${issue.maximum} hours per calendar year for one employer (Section 75).`,
      dpp_fixed_remuneration_below_minimum: `For the stated hours, enter fixed pay of at least CZK ${czk(issue.minimumTotal, locale)}. The ${issue.year} minimum is CZK ${czk(issue.minimum, locale)}/hour.`,
    },
    ua: {
      labor_pay_invalid: 'Введіть додатну суму в Kč без пробілів і не більше ніж із двома знаками після коми.',
      hourly_wage_below_minimum: `Погодинна оплата у ${issue.year} році має становити щонайменше ${czk(issue.minimum, locale)} Kč.`,
      monthly_wage_below_minimum: `Місячна зарплата нижча за пропорційний мінімум ${czk(issue.minimum, locale)} Kč для зазначеного тижневого часу у ${issue.year} році.`,
      weekly_hours_not_positive: 'Кількість робочих годин на тиждень має бути більшою за нуль.',
      weekly_hours_above_maximum: `Тижневий робочий час не може перевищувати ${issue.maximum} годин (§ 79(1)).`,
      break_below_minimum: `Перерва для харчування та відпочинку має тривати щонайменше ${issue.minimum} хвилин (§ 88(1)).`,
      vacation_below_minimum: `Відпустка має становити щонайменше ${issue.minimum} тижні на календарний рік (§ 212(1)).`,
      non_compete_period_out_of_range: `Вкажіть тривалість застереження про неконкуренцію в повних місяцях від 1 до ${issue.maximum} (§ 310(1)).`,
      fixed_term_above_maximum: 'Трудові відносини на визначений строк можна укласти щонайбільше на 3 роки (§ 39(2)). Оберіть ранішу дату закінчення або невизначений строк.',
      notice_period_below_minimum: 'Загальний строк попередження вкажіть цілою кількістю щонайменше 2 місяці; спеціальний мінімум один місяць за § 52(f)–(h) залежить від фактичної підстави.',
      trial_period_invalid: 'Вкажіть випробувальний строк як невід’ємну цілу кількість місяців.',
      trial_period_above_role_maximum: `Випробувальний строк не може перевищувати ${issue.maximum} місяців (§ 35).`,
      trial_period_above_fixed_term_half: `Для цього строкового договору форма допускає не більше ${issue.maximum} повних місяців випробування, щоб не перевищити половину строку (§ 35(3)).`,
      fixed_term_dates_invalid: 'Дата закінчення строкового договору не може передувати даті початку.',
      labor_date_invalid: 'Вкажіть дійсну дату.',
      dpp_hours_required_for_fixed_remuneration: 'Для фіксованої винагороди вкажіть орієнтовні години, щоб перевірити мінімальну погодинну оплату.',
      dpp_hours_above_maximum: `DPP не може перевищувати ${issue.maximum} годин на календарний рік в одного роботодавця (§ 75).`,
      dpp_fixed_remuneration_below_minimum: `За вказану кількість годин введіть фіксовану винагороду не менше ${czk(issue.minimumTotal, locale)} Kč. Мінімум у ${issue.year} році — ${czk(issue.minimum, locale)} Kč/год.`,
    },
  } as const;

  return messages[locale][issue.code];
}
