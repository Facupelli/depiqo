import { describe, expect, it } from 'vitest';

import { formatRentalDocumentPricing } from './rental-remito-formatters';

const normalizeSpaces = (value: string) => value.replace(/\u00a0/g, ' ');

describe('Rental document monetary precision', () => {
  it.each([
    ['56.80', '56,80 €'],
    ['57', '57,00 €'],
    ['56.01', '56,01 €'],
  ])('preserves cents for EUR %s in remitos and budgets', (amount, expected) => {
    const pricing = formatRentalDocumentPricing({
      equipmentAndInsurance: amount,
      deliveryCharge: null,
      customerTotal: amount,
      currency: 'EUR',
    });
    expect(normalizeSpaces(pricing.total)).toBe(expected);
    expect(pricing.breakdown).toBeNull();
  });

  it.each([
    ['ARS', '$ 56,01'],
    ['USD', '$56.01'],
    ['INVALID', 'INVALID 56.01'],
  ])('preserves precision for %s, including the unsupported-currency fallback', (currency, expected) => {
    const pricing = formatRentalDocumentPricing({
      equipmentAndInsurance: '56.01',
      deliveryCharge: null,
      customerTotal: '56.01',
      currency,
    });
    expect(normalizeSpaces(pricing.total)).toBe(expected);
  });
});
