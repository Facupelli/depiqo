import type { RentalDocumentPricing } from './rental-remito-pdf-data';

export function formatLocalDate(date: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '00';

  return `${get('day')}/${get('month')}/${get('year')}`;
}

export function formatSignedTimestamp(date: Date, timezone: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '00';

  return `${get('day')}/${get('month')}/${get('year')} ${get('hour')}:${get('minute')}:${get('second')}`;
}

export function formatRentalDocumentPricing(input: {
  equipmentAndInsurance: string;
  deliveryCharge: string | null;
  customerTotal: string;
  currency: string;
}): RentalDocumentPricing {
  const formatAmount = (amount: string) => formatCurrency(Number(amount), input.currency);
  return {
    total: formatAmount(input.customerTotal),
    breakdown:
      input.deliveryCharge === null
        ? null
        : {
            equipmentAndInsurance: formatAmount(input.equipmentAndInsurance),
            delivery: formatAmount(input.deliveryCharge),
          },
  };
}

function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(resolveLocaleForCurrency(currency), {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function resolveLocaleForCurrency(currency: string): string {
  if (currency === 'ARS') return 'es-AR';
  if (currency === 'EUR') return 'es-ES';
  if (currency === 'USD') return 'en-US';

  return 'es-AR';
}
