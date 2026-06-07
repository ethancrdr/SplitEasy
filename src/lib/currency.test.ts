import { describe, it, expect } from 'vitest';
import { formatMoney, getCurrencySymbol, convertCurrency } from './currency';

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
