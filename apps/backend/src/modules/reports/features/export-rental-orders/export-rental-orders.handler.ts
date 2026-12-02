import { IQueryHandler, QueryBus, QueryHandler } from '@nestjs/cqrs';
import { err, ok, type Result } from 'neverthrow';

import { PrismaService } from 'src/core/database/prisma.service';
import type { ApplicationError } from 'src/core/errors/application-error';
import { Prisma } from 'src/generated/prisma/client';
import { deriveRentalPaymentBalance } from 'src/modules/payment-tracking/public-api/rental-payment-balance';
import { BranchFacts } from 'src/modules/tenant-management/public-api/branch-facts.public-api';
import {
  GetCurrentTenantQuery,
  type GetCurrentTenantResult,
} from 'src/modules/tenant-management/public-api/get-current-tenant.public-api';

import { getReportingPeriod, rentalEligibilitySql } from '../../application/reporting-filters';
import { ExportRentalOrdersQuery } from './export-rental-orders.query';

export const RENTAL_EXPORT_ROW_LIMIT = 10_000;

type RentalExportRow = {
  rentalNumber: number;
  branchId: string;
  createdAt: Date;
  confirmedAt: Date | null;
  customerName: string | null;
  email: string | null;
  phone: string | null;
  periodStart: Date;
  periodEnd: Date;
  rentalAmount: string | null;
  insuranceAmount: string | null;
  hasDelivery: boolean;
  deliveryAmount: string | null;
  totalAmount: string | null;
  currency: string | null;
  hasInvoice: boolean;
  recordedPaymentTotal: string | null;
};

export type MonthlyRentalExportRow = Omit<RentalExportRow, 'branchId' | 'recordedPaymentTotal'> & {
  branchName: string | null;
  timezone: string;
  paymentStatus: ReturnType<typeof deriveRentalPaymentBalance>['status'] | null;
};

interface ExportRentalOrdersError extends ApplicationError {
  code: 'reports.rentals_export_tenant_not_found' | 'reports.rentals_export_limit_exceeded';
}

export type ExportRentalOrdersResult = Result<MonthlyRentalExportRow[], ExportRentalOrdersError>;

@QueryHandler(ExportRentalOrdersQuery)
export class ExportRentalOrdersHandler implements IQueryHandler<ExportRentalOrdersQuery, ExportRentalOrdersResult> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly queryBus: QueryBus,
    private readonly branchFacts: BranchFacts,
  ) {}

  async execute(query: ExportRentalOrdersQuery): Promise<ExportRentalOrdersResult> {
    const tenant = await this.queryBus.execute<GetCurrentTenantQuery, GetCurrentTenantResult>(
      new GetCurrentTenantQuery(query.tenantId),
    );
    if (tenant.isErr()) {
      return err({
        code: 'reports.rentals_export_tenant_not_found',
        message: tenant.error.message,
        cause: tenant.error,
      });
    }

    const timezone = tenant.value.config.timezone;
    const period = getReportingPeriod(query.year, query.month, timezone);
    const eligibility = rentalEligibilitySql(
      { tenantId: query.tenantId, branchId: query.branchId, statuses: ['CONFIRMED', 'COMPLETED'] },
      period,
    );
    const rows = await this.prisma.client.$queryRaw<RentalExportRow[]>(Prisma.sql`
      WITH eligible_rentals AS (
        SELECT r.id, r.tenant_id, r.rental_number, r.branch_id, r.customer_id, r.created_at, r.confirmed_at,
          r.period_start, r.period_end, r.price_snapshot, r.fulfillment_method, r.accepted_delivery_snapshot,
          r.accepted_customer_total
        FROM v2_rentals r
        WHERE ${eligibility}
        ORDER BY r.period_start DESC, r.id DESC
        LIMIT ${RENTAL_EXPORT_ROW_LIMIT + 1}
      )
      SELECT r.rental_number AS "rentalNumber", r.branch_id AS "branchId",
        r.created_at AS "createdAt", r.confirmed_at AS "confirmedAt",
        CASE WHEN c.id IS NULL THEN NULL
          WHEN c.is_company THEN COALESCE(cp.business_name, c.company_name, cp.full_name,
            trim(concat_ws(' ', c.first_name, c.last_name)))
          ELSE COALESCE(cp.full_name, trim(concat_ws(' ', c.first_name, c.last_name)))
        END AS "customerName",
        c.email, COALESCE(cp.phone, c.phone) AS phone,
        r.period_start AS "periodStart", r.period_end AS "periodEnd",
        r.price_snapshot #>> '{final,total}' AS "rentalAmount",
        r.price_snapshot #>> '{insurance,amount}' AS "insuranceAmount",
        r.fulfillment_method = 'DELIVERY' AS "hasDelivery",
        CASE WHEN r.fulfillment_method = 'PICKUP' THEN '0'
          WHEN r.accepted_delivery_snapshot ? 'staffAgreement' THEN
            r.accepted_delivery_snapshot #>> '{staffAgreement,amount}'
          WHEN r.accepted_delivery_snapshot ->> 'arrangement' = 'ROUTED' THEN
            r.accepted_delivery_snapshot ->> 'deliveryTotal'
        END AS "deliveryAmount",
        r.accepted_customer_total::text AS "totalAmount",
        r.price_snapshot #>> '{final,currency}' AS currency,
        EXISTS (
          SELECT 1 FROM v2_invoices i
          WHERE i.tenant_id = r.tenant_id AND i.rental_id = r.id AND i.removed_at IS NULL
        ) AS "hasInvoice",
        CASE WHEN r.accepted_customer_total > 0 THEN (
          SELECT COALESCE(SUM(p.amount), 0)::text FROM v2_payment_registrations p
          WHERE p.tenant_id = r.tenant_id AND p.rental_id = r.id AND p.voided_at IS NULL
        ) END AS "recordedPaymentTotal"
      FROM eligible_rentals r
      LEFT JOIN v2_rental_customers c ON c.id = r.customer_id AND c.tenant_id = r.tenant_id
      LEFT JOIN v2_customer_profiles cp ON cp.customer_id = c.id
      ORDER BY r.period_start DESC, r.id DESC
    `);

    if (rows.length > RENTAL_EXPORT_ROW_LIMIT) {
      return err({
        code: 'reports.rentals_export_limit_exceeded',
        message: `Rental export exceeds the ${RENTAL_EXPORT_ROW_LIMIT}-row limit.`,
      });
    }
    if (rows.length === 0) return ok([]);

    const branches = await this.branchFacts.listBranchFacts({ tenantId: query.tenantId });
    if (branches.isErr()) throw new Error(branches.error.message);
    const branchById = new Map(branches.value.map((branch) => [branch.branchId, branch]));

    return ok(
      rows.map(({ branchId, recordedPaymentTotal, ...row }) => {
        const branch = branchById.get(branchId);
        const paymentStatus =
          recordedPaymentTotal !== null && row.totalAmount !== null
            ? deriveRentalPaymentBalance(row.totalAmount, recordedPaymentTotal).status
            : null;
        return {
          ...row,
          branchName: branch?.displayName ?? null,
          timezone: branch?.effectiveTimezone ?? timezone,
          paymentStatus,
        };
      }),
    );
  }
}
