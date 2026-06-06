/** Locale et devise uniques pour l'affichage monétaire (dashboard). */
export const MONEY_LOCALE = 'fr-FR' as const;
export const MONEY_CURRENCY = 'EUR' as const;

export type FormatEurosOptions = {
  /** Texte si la valeur est absente ou non numérique (défaut : "—"). */
  empty?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
};

const euroFormatterCache = new Map<string, Intl.NumberFormat>();

function getEuroFormatter(options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = JSON.stringify(options);
  let fmt = euroFormatterCache.get(key);
  if (!fmt) {
    fmt = new Intl.NumberFormat(MONEY_LOCALE, {
      style: 'currency',
      currency: MONEY_CURRENCY,
      ...options,
    });
    euroFormatterCache.set(key, fmt);
  }
  return fmt;
}

/**
 * Montant en euros (Intl), ex. 250 000 €.
 */
/** Ex. 4 850 €/m² (pas d’arrondi forcé : arrondir côté appel si besoin). */
export function formatEurosPerSqm(
  value: number | null | undefined,
  options?: { empty?: string },
): string {
  const empty = options?.empty ?? '—';
  if (value === null || value === undefined || Number.isNaN(value)) {
    return empty;
  }
  return `${new Intl.NumberFormat(MONEY_LOCALE, { maximumFractionDigits: 0 }).format(value)} €/m²`;
}

export function formatEuros(
  value: number | null | undefined,
  options?: FormatEurosOptions,
): string {
  const empty = options?.empty ?? '—';
  if (value === null || value === undefined || Number.isNaN(value)) {
    return empty;
  }
  const min = options?.minimumFractionDigits ?? 0;
  const max = options?.maximumFractionDigits ?? 0;
  return getEuroFormatter({
    minimumFractionDigits: min,
    maximumFractionDigits: max,
  }).format(value);
}

/**
 * Affichage compact (CA programme, cartes) : 1,2M€, 350K€.
 * Les chaînes sont renvoyées telles quelles (données déjà formatées).
 */
export function formatEurosCompact(value?: number | string | null): string {
  if (value === null || value === undefined) return '---';
  if (typeof value === 'string') return value;
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    const formatted = new Intl.NumberFormat(MONEY_LOCALE, {
      maximumFractionDigits: 1,
      minimumFractionDigits: abs < 10_000_000 ? 1 : 0,
    }).format(abs / 1_000_000);
    return `${sign}${formatted}M€`;
  }
  if (abs >= 1_000) {
    const formatted = new Intl.NumberFormat(MONEY_LOCALE, {
      maximumFractionDigits: 0,
    }).format(abs / 1_000);
    return `${sign}${formatted}K€`;
  }
  const formatted = new Intl.NumberFormat(MONEY_LOCALE, {
    maximumFractionDigits: 0,
  }).format(abs);
  return `${sign}${formatted}€`;
}

/** Alias historique (CA programme, cartes) — identique à `formatEurosCompact`. */
export const formatCurrency = formatEurosCompact;

function formatAmountWithoutCurrency(amount: number): string {
  if (Number.isNaN(amount) || amount === 0) {
    return '0';
  }
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `${millions.toFixed(1).replace('.', ',')}M`;
  }
  if (amount >= 1_000) {
    const thousands = amount / 1_000;
    return `${thousands.toFixed(0)}k`;
  }
  return `${Math.round(amount)}`;
}

/**
 * Abrégé leads / kanban : "3,2M €", "350k €", "0 €".
 */
export function formatAmount(amount: number | null | undefined): string {
  if (amount == null || Number.isNaN(amount) || amount === 0) {
    return '0 €';
  }
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `${millions.toFixed(1).replace('.', ',')}M €`;
  }
  if (amount >= 1_000) {
    const thousands = amount / 1_000;
    return `${thousands.toFixed(0)}k €`;
  }
  return `${Math.round(amount)} €`;
}

/**
 * Plage budget (prospects), ex. "350k - 400k €".
 */
export function formatBudget(
  budget: { min?: number; max?: number } | null | undefined,
  numberOfUnits: number = 1,
): string {
  if (!budget) return 'N/A';

  const { min, max } = budget;
  const units = numberOfUnits || 1;
  const suffix = units > 1 ? ' total' : '';

  const totalMin = min != null ? min * units : null;
  const totalMax = max != null ? max * units : null;

  if (totalMin != null && totalMax != null && totalMin !== totalMax) {
    return `${formatAmountWithoutCurrency(totalMin)} - ${formatAmountWithoutCurrency(totalMax)} €${suffix}`;
  }
  if (totalMin != null && totalMax == null) {
    return `${formatAmountWithoutCurrency(totalMin)}+ €${suffix}`;
  }
  if (totalMin != null && totalMax != null && totalMin === totalMax) {
    return `${formatAmountWithoutCurrency(totalMin)} €${suffix}`;
  }
  if (totalMax != null) {
    return `${formatAmountWithoutCurrency(totalMax)} €${suffix}`;
  }

  return 'N/A';
}

/**
 * Saisie libre → nombre (ex. "350k €", "3,2M €").
 */
export function parseAmountInput(input: string): number | undefined {
  if (!input || input.trim() === '') return undefined;
  const cleaned = input.trim().toLowerCase().replace(/€/g, '').trim();
  const match = cleaned.match(/^([\d,.]+)\s*([km])?/);
  if (!match) return undefined;

  const numberStr = match[1].replace(/,/g, '.');
  const number = parseFloat(numberStr);
  if (isNaN(number)) return undefined;

  const multiplier = match[2];
  switch (multiplier) {
    case 'k':
      return number * 1000;
    case 'm':
      return number * 1000000;
    default:
      return number;
  }
}
