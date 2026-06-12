import { CURRENCIES, type CurrencyCode } from '@/lib/constants';

// Fallback exchange rates (used when API is unavailable)
const FALLBACK_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  CRC: 525,
  MXN: 17,
  COP: 3950,
};

// Cache for exchange rates
let ratesCache: {
  rates: Record<CurrencyCode, number>;
  timestamp: number;
} | null = null;

const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

/**
 * Get exchange rates from Open Exchange Rates API
 * Falls back to static rates if API is unavailable
 */
export async function getExchangeRates(): Promise<Record<CurrencyCode, number>> {
  // Return cached rates if still valid
  if (ratesCache && Date.now() - ratesCache.timestamp < CACHE_DURATION) {
    return ratesCache.rates;
  }

  try {
    const response = await fetch(
      `https://openexchangerates.org/api/latest.json?app_id=${process.env.EXCHANGE_RATES_APP_ID}&base=USD`,
      { next: { revalidate: 3600 } } // Revalidate every hour
    );

    if (!response.ok) {
      throw new Error('Failed to fetch exchange rates');
    }

    const data = await response.json();
    
    const rates: Record<CurrencyCode, number> = {
      USD: 1,
      EUR: data.rates.EUR || FALLBACK_RATES.EUR,
      GBP: data.rates.GBP || FALLBACK_RATES.GBP,
      CRC: data.rates.CRC || FALLBACK_RATES.CRC,
      MXN: data.rates.MXN || FALLBACK_RATES.MXN,
      COP: data.rates.COP || FALLBACK_RATES.COP,
    };

    // Update cache
    ratesCache = {
      rates,
      timestamp: Date.now(),
    };

    return rates;
  } catch {
    // Return fallback rates on error
    return FALLBACK_RATES;
  }
}

/**
 * Convert amount from one currency to another
 */
export function convertCurrency(
  amount: number,
  fromCurrency: CurrencyCode,
  toCurrency: CurrencyCode,
  rates: Record<CurrencyCode, number>
): number {
  if (fromCurrency === toCurrency) return amount;

  // Convert to USD first (base currency)
  const inUSD = amount / rates[fromCurrency];
  // Then convert to target currency
  const result = inUSD * rates[toCurrency];

  return Math.round(result * 100) / 100;
}

/**
 * Narrow an arbitrary stored value to a supported currency code.
 */
export function toCurrencyCode(value: string | null | undefined): CurrencyCode {
  return CURRENCIES.some((c) => c.code === value) ? (value as CurrencyCode) : 'MXN';
}

/**
 * Sum amounts in mixed currencies, converting each to the target currency.
 */
export function sumConverted(
  items: { amount: number; currency: CurrencyCode }[],
  target: CurrencyCode,
  rates: Record<CurrencyCode, number>
): number {
  const total = items.reduce(
    (sum, item) => sum + convertCurrency(item.amount, item.currency, target, rates),
    0
  );
  return Math.round(total * 100) / 100;
}

// Currencies shown without a minor unit (no cents in everyday use).
const ZERO_DECIMAL_CURRENCIES = new Set<CurrencyCode>(['CRC', 'COP']);

/**
 * Format amount with currency symbol, correct decimal places and thousands
 * separators (e.g. "$1,234.50", "₡525").
 */
export function formatMoney(
  amount: number,
  currency: CurrencyCode
): string {
  const symbol = getCurrencySymbol(currency);
  const decimals = ZERO_DECIMAL_CURRENCIES.has(currency) ? 0 : 2;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);

  return `${symbol}${formatted}`;
}

/**
 * Get currency symbol for a currency code
 */
export function getCurrencySymbol(currency: CurrencyCode): string {
  const currencyInfo = CURRENCIES.find(c => c.code === currency);
  return currencyInfo?.symbol || '$';
}
