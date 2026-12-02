import { ReportCurrencySchema } from '@repo/api-contracts';
import { stringify } from 'csv-stringify/sync';

import type { MonthlyRentalExportRow } from './export-rental-orders.handler';

const paymentStatusLabels = {
  paid: 'Pagado',
  overpaid: 'Pagado',
  'partially-paid': 'Parcial',
  unpaid: 'Pendiente',
  'nothing-due': '',
} satisfies Record<NonNullable<MonthlyRentalExportRow['paymentStatus']>, string>;

export function serializeRentalOrdersCsv(rows: readonly MonthlyRentalExportRow[]): Buffer {
  const formatters = new Map<string, ReturnType<typeof createFormatters>>();
  const records = rows.map((row) => {
    let formatter = formatters.get(row.timezone);
    if (!formatter) {
      formatter = createFormatters(row.timezone);
      formatters.set(row.timezone, formatter);
    }
    const { date, time } = formatter;

    return {
      orderNumber: `ORD-${String(row.rentalNumber).padStart(5, '0')}`,
      branchName: protectText(row.branchName),
      createdOn: date.format(row.createdAt),
      confirmedOn: row.confirmedAt ? date.format(row.confirmedAt) : '',
      customerName: protectText(row.customerName),
      email: protectText(row.email),
      phone: protectText(row.phone),
      startDate: date.format(row.periodStart),
      startTime: time.format(row.periodStart),
      endDate: date.format(row.periodEnd),
      endTime: time.format(row.periodEnd),
      rentalAmount: formatAmount(row.rentalAmount),
      insuranceAmount: formatAmount(row.insuranceAmount),
      hasDelivery: row.hasDelivery ? 'Sí' : 'No',
      deliveryAmount: formatAmount(row.deliveryAmount),
      totalAmount: formatAmount(row.totalAmount),
      currency: ReportCurrencySchema.safeParse(row.currency).data ?? '',
      hasInvoice: row.hasInvoice ? 'Sí' : 'No',
      paymentStatus: row.paymentStatus === null ? '' : paymentStatusLabels[row.paymentStatus],
    };
  });

  return Buffer.from(
    stringify(records, {
      header: true,
      bom: true,
      delimiter: ';',
      record_delimiter: 'windows',
      escape_formulas: true,
      columns: {
        orderNumber: 'N.º de pedido',
        branchName: 'Sucursal',
        createdOn: 'Fecha de creación',
        confirmedOn: 'Fecha de confirmación',
        customerName: 'Cliente',
        email: 'Email',
        phone: 'Teléfono',
        startDate: 'Fecha de inicio',
        startTime: 'Hora de inicio',
        endDate: 'Fecha de fin',
        endTime: 'Hora de fin',
        rentalAmount: 'Importe alquiler',
        insuranceAmount: 'Importe seguro',
        hasDelivery: 'Envío a domicilio',
        deliveryAmount: 'Importe envío',
        totalAmount: 'Importe total',
        currency: 'Moneda',
        hasInvoice: 'Facturado',
        paymentStatus: 'Estado de pago',
      },
    }),
    'utf8',
  );
}

function createFormatters(timeZone: string) {
  return {
    date: new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }),
    time: new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }),
  };
}

function formatAmount(amount: string | null): string {
  if (amount === null || !/^\d+(?:\.\d+)?$/.test(amount)) return '';
  const [integer, fraction = ''] = amount.split('.');
  return `${integer},${fraction.replace(/0+$/, '').padEnd(2, '0')}`;
}

function protectText(value: string | null): string {
  if (value === null) return '';
  return /^(?:\n|\s+[=+\-@＝＋－＠])/u.test(value) ? `'${value}` : value;
}
