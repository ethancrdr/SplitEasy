import { describe, it, expect } from 'vitest';
import { formatMoney, getCurrencySymbol, convertCurrency, sumConverted, toCurrencyCode } from './currency';

describe('formatMoney', () => {
  it('formats two-decimal currencies with cents and thousands separators', () => {
    expect(formatMoney(33.5, 'USD')).toBe('$33.50');
    expect(formatMoney(1234.5, 'USD')).toBe('$1,234.50');
    expect(formatMoney(1000, 'EUR')).toBe('€1,000.00');
  });

  it('formats zero-decimal currencies without cents', () => {
    expect(formatMoney(525, 'CRC')).toBe('₡525');
    expect(formatMoney(3950.4, 'COP')).toBe('$3,950');
    expect(formatMoney(1234567, 'COP')).toBe('$1,234,567');
  });
});

describe('getCurrencySymbol', () => {
  it('returns the configured symbol', () => {
    expect(getCurrencySymbol('CRC')).toBe('₡');
    expect(getCurrencySymbol('GBP')).toBe('£');
  });
});

describe('convertCurrency', () => {
  it('returns the same amount when currencies match', () => {
    const rates = { USD: 1, EUR: 0.92, GBP: 0.79, CRC: 525, MXN: 17, COP: 3950 };
    expect(convertCurrency(100, 'USD', 'USD', rates)).toBe(100);
  });

  it('converts via the USD base', () => {
    const rates = { USD: 1, EUR: 0.5, GBP: 0.79, CRC: 525, MXN: 17, COP: 3950 };
    // 100 EUR -> 200 USD
    expect(convertCurrency(100, 'EUR', 'USD', rates)).toBe(200);
  });
});

describe('sumConverted', () => {
  const rates = { USD: 1, EUR: 0.5, GBP: 0.79, CRC: 525, MXN: 20, COP: 3950 };

  it('sums same-currency amounts without conversion', () => {
    expect(
      sumConverted(
        [
          { amount: 10.25, currency: 'USD' },
          { amount: 5.75, currency: 'USD' },
        ],
        'USD',
        rates
      )
    ).toBe(16);
  });

  it('converts mixed currencies to the target before summing', () => {
    // 100 EUR -> 200 USD; 200 MXN -> 10 USD
    expect(
      sumConverted(
        [
          { amount: 100, currency: 'EUR' },
          { amount: 200, currency: 'MXN' },
        ],
        'USD',
        rates
      )
    ).toBe(210);
  });

  it('returns 0 for an empty list', () => {
    expect(sumConverted([], 'MXN', rates)).toBe(0);
  });

  it('rounds the result to cents', () => {
    // 1 USD -> 525 CRC, 0.333 USD -> 174.825 CRC; total 699.83 after rounding
    expect(
      sumConverted(
        [
          { amount: 1, currency: 'USD' },
          { amount: 0.333, currency: 'USD' },
        ],
        'CRC',
        rates
      )
    ).toBe(699.83);
  });
});

describe('toCurrencyCode', () => {
  it('passes through supported codes', () => {
    expect(toCurrencyCode('USD')).toBe('USD');
    expect(toCurrencyCode('CRC')).toBe('CRC');
  });

  it('falls back to MXN for unknown or missing values', () => {
    expect(toCurrencyCode('XYZ')).toBe('MXN');
    expect(toCurrencyCode(null)).toBe('MXN');
    expect(toCurrencyCode(undefined)).toBe('MXN');
  });
});
