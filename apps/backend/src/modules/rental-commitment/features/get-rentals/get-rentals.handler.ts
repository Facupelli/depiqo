import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import Decimal from 'decimal.js';
import type {
  GetRentalsDateLensDto,
  GetRentalsItemDto,
  GetRentalsResponseDto,
  GetRentalsSortByDto,
  GetRentalsSortDirectionDto,
} from '@repo/api-contracts';
import { Prisma } from 'src/generated/prisma/client';
import { V2FulfillmentMethod, V2RentalStatus } from 'src/generated/prisma/enums';

import { PrismaService } from 'src/core/database/prisma.service';
import { BranchFacts } from 'src/modules/tenant-management/public-api/branch-facts.public-api';
import { RentalCustomerIdentityFacts } from 'src/modules/tenant-management/public-api/rental-customer-identity-facts.public-api';

import { AcceptedDeliverySnapshot } from '../../domain/value-objects/accepted-delivery-snapshot.value-object';
import { ConfirmedPriceSnapshot } from '../../domain/value-objects/confirmed-price-snapshot.value-object';
import { GetRentalsQuery } from './get-rentals.query';

type RawRentalRow = {
  id: string;
  rentalNumber: number;
  status: V2RentalStatus;
  fulfillmentMethod: V2FulfillmentMethod;
  createdAt: Date;
  pickupAt: Date;
  returnAt: Date;
  customerId: string | null;
  branchId: string;
  confirmedAt: Date | null;
  acceptedCustomerTotal: Prisma.Decimal | null;
  priceSnapshot: Prisma.JsonValue;
  deliverySnapshot: Prisma.JsonValue;
};

type RawCountRow = {
  total: bigint | number;
};

const UPCOMING_EXCLUDED_STATUSES = [V2RentalStatus.COMPLETED, V2RentalStatus.CANCELLED] as const;

const PICKUP_LOCAL_DATE_SQL = Prisma.sql`
  (r.period_start AT TIME ZONE bf.effective_timezone)::date
`;

const RETURN_LOCAL_DATE_SQL = Prisma.sql`
  (r.period_end AT TIME ZONE bf.effective_timezone)::date
`;

const TODAY_LOCAL_DATE_SQL = Prisma.sql`
  (CURRENT_TIMESTAMP AT TIME ZONE bf.effective_timezone)::date
`;

@QueryHandler(GetRentalsQuery)
export class GetRentalsHandler implements IQueryHandler<GetRentalsQuery, GetRentalsResponseDto> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly branchFacts: BranchFacts,
    private readonly rentalCustomerIdentityFacts: RentalCustomerIdentityFacts,
  ) {}

  async execute(query: GetRentalsQuery): Promise<GetRentalsResponseDto> {
    const branchFactsResult = await this.branchFacts.listBranchFacts({
      tenantId: query.tenantId,
    });

    if (branchFactsResult.isErr()) {
      throw new Error(branchFactsResult.error.message, {
        cause: branchFactsResult.error,
      });
    }

    const effectiveTimezoneByBranchId = new Map(
      branchFactsResult.value.map((branch) => [branch.branchId, branch.effectiveTimezone]),
    );

    const branchFactsCte = this.buildBranchFactsCte(effectiveTimezoneByBranchId);

    const offset = (query.page - 1) * query.limit;
    const whereFilters = this.buildWhereFilters(query);
    const orderBy = this.buildOrderBy(query);

    const [rows, countRows] = await Promise.all([
      this.prisma.client.$queryRaw<RawRentalRow[]>(Prisma.sql`
        WITH ${branchFactsCte}
        SELECT
          r.id AS "id",
          r.rental_number AS "rentalNumber",
          r.status AS "status",
          r.fulfillment_method AS "fulfillmentMethod",
          r.created_at AS "createdAt",
          r.period_start AS "pickupAt",
          r.period_end AS "returnAt",
          r.customer_id AS "customerId",
          r.branch_id AS "branchId",
          r.confirmed_at AS "confirmedAt",
          r.accepted_customer_total AS "acceptedCustomerTotal",
          r.price_snapshot AS "priceSnapshot",
          r.accepted_delivery_snapshot AS "deliverySnapshot"
        FROM v2_rentals r
        JOIN branch_facts bf ON bf.branch_id = r.branch_id
        WHERE ${Prisma.join(whereFilters, ' AND ')}
        ORDER BY ${orderBy}
        OFFSET ${offset}
        LIMIT ${query.limit}
      `),

      this.prisma.client.$queryRaw<RawCountRow[]>(Prisma.sql`
        WITH ${branchFactsCte}
        SELECT COUNT(*) AS "total"
        FROM v2_rentals r
        JOIN branch_facts bf ON bf.branch_id = r.branch_id
        WHERE ${Prisma.join(whereFilters, ' AND ')}
      `),
    ]);

    const customerFacts = await this.rentalCustomerIdentityFacts.getRentalCustomerIdentityFactsBatch({
      tenantId: query.tenantId,
      rentalCustomerIds: rows
        .map((row) => row.customerId)
        .filter((customerId): customerId is string => customerId !== null),
    });
    const customersById = new Map(
      customerFacts.map((customer) => [
        customer.rentalCustomerId,
        {
          id: customer.rentalCustomerId,
          displayName: customer.displayName,
          isCompany: customer.isCompany,
        },
      ]),
    );

    return {
      data: rows.map((row) => ({
        id: row.id,
        rentalNumber: row.rentalNumber,
        status: row.status,
        fulfillmentMethod: row.fulfillmentMethod,
        createdAt: row.createdAt.toISOString(),
        pickupAt: row.pickupAt.toISOString(),
        returnAt: row.returnAt.toISOString(),
        customer: row.customerId ? (customersById.get(row.customerId) ?? null) : null,
        branchId: row.branchId,
        price: this.resolvePrice(row),
      })),
      total: Number(countRows[0]?.total ?? 0),
      page: query.page,
      limit: query.limit,
    };
  }

  private resolvePrice(row: RawRentalRow): GetRentalsItemDto['price'] {
    const acceptedTotal = row.confirmedAt ? row.acceptedCustomerTotal?.toFixed() : undefined;
    if (acceptedTotal === undefined && (row.confirmedAt || row.status !== V2RentalStatus.DRAFT)) return null;

    const snapshot = ConfirmedPriceSnapshot.create(row.priceSnapshot);
    if (snapshot.isErr()) return null;
    const pricing = snapshot.value.snapshot;
    const currency = pricing.final.currency;

    let deliveryCharge = new Decimal(0);
    if (row.fulfillmentMethod === V2FulfillmentMethod.DELIVERY) {
      const delivery = AcceptedDeliverySnapshot.create(row.deliverySnapshot);
      if (delivery.isErr() || delivery.value.snapshot.currency !== currency) return null;
      deliveryCharge = new Decimal(delivery.value.effectiveDeliveryCharge);
    }

    return {
      total: acceptedTotal ?? new Decimal(pricing.total).plus(deliveryCharge).toFixed(),
      currency,
      includesInsurance: pricing.insurance.applied && new Decimal(pricing.insurance.amount).gt(0),
      includesDelivery: deliveryCharge.gt(0),
    };
  }

  private buildBranchFactsCte(effectiveTimezoneByBranchId: Map<string, string>): Prisma.Sql {
    const rows = [...effectiveTimezoneByBranchId].map(
      ([branchId, effectiveTimezone]) => Prisma.sql`(${branchId}::text, ${effectiveTimezone}::text)`,
    );

    if (rows.length === 0) {
      return Prisma.sql`
        branch_facts(branch_id, effective_timezone) AS (
          SELECT NULL::text, NULL::text WHERE FALSE
        )
      `;
    }

    return Prisma.sql`
      branch_facts(branch_id, effective_timezone) AS (
        VALUES ${Prisma.join(rows, ', ')}
      )
    `;
  }

  private buildWhereFilters(query: GetRentalsQuery): Prisma.Sql[] {
    const filters: Prisma.Sql[] = [Prisma.sql`r.tenant_id = ${query.tenantId}`];

    if (query.branchId) {
      filters.push(Prisma.sql`r.branch_id = ${query.branchId}`);
    }

    if (query.customerId) {
      filters.push(Prisma.sql`r.customer_id = ${query.customerId}`);
    }

    if (query.statuses?.length) {
      filters.push(
        Prisma.sql`
          r.status IN (${this.buildRentalStatusList(query.statuses)})
        `,
      );
    }

    if (query.dateLens) {
      filters.push(this.buildDateLensFilter(query.dateLens));
    }

    return filters;
  }

  private buildDateLensFilter(dateLens: GetRentalsDateLensDto): Prisma.Sql {
    switch (dateLens) {
      case 'TODAY':
        return Prisma.sql`
          (
            ${PICKUP_LOCAL_DATE_SQL} = ${TODAY_LOCAL_DATE_SQL}
            OR ${RETURN_LOCAL_DATE_SQL} = ${TODAY_LOCAL_DATE_SQL}
          )
        `;

      case 'UPCOMING':
        return Prisma.sql`
          ${PICKUP_LOCAL_DATE_SQL} >= ${TODAY_LOCAL_DATE_SQL}
          AND r.status NOT IN (
            ${this.buildRentalStatusList(UPCOMING_EXCLUDED_STATUSES)}
          )
        `;

      case 'ACTIVE':
        return Prisma.sql`
          ${PICKUP_LOCAL_DATE_SQL} <= ${TODAY_LOCAL_DATE_SQL}
          AND ${RETURN_LOCAL_DATE_SQL} >= ${TODAY_LOCAL_DATE_SQL}
        `;

      case 'PAST':
        return Prisma.sql`
          ${RETURN_LOCAL_DATE_SQL} < ${TODAY_LOCAL_DATE_SQL}
        `;

      default:
        return Prisma.empty;
    }
  }

  private buildRentalStatusList(statuses: readonly V2RentalStatus[]): Prisma.Sql {
    return Prisma.join(
      statuses.map((status) => Prisma.sql`${status}::"V2RentalStatus"`),
      ', ',
    );
  }

  private buildOrderBy(query: GetRentalsQuery): Prisma.Sql {
    const { sortBy, sortDirection } = this.resolveSort(query);
    const directionSql = sortDirection === 'asc' ? Prisma.sql`ASC` : Prisma.sql`DESC`;

    switch (sortBy) {
      case 'pickupDate':
        return Prisma.sql`
          ${PICKUP_LOCAL_DATE_SQL} ${directionSql},
          r.period_start ${directionSql},
          r.created_at DESC,
          r.id DESC
        `;

      case 'returnDate':
        return Prisma.sql`
          ${RETURN_LOCAL_DATE_SQL} ${directionSql},
          r.period_end ${directionSql},
          r.created_at DESC,
          r.id DESC
        `;

      case 'createdAt':
      default:
        return Prisma.sql`
          r.created_at ${directionSql},
          r.id ${directionSql}
        `;
    }
  }

  private resolveSort(query: GetRentalsQuery) {
    const fallback = this.getDefaultSort(query.dateLens);

    if (!query.sortBy && !query.sortDirection) {
      return fallback;
    }

    const sortBy = query.sortBy ?? fallback.sortBy;
    const sortDirection = query.sortDirection ?? this.getDefaultDirectionForSortBy(sortBy, query.dateLens);

    return { sortBy, sortDirection } satisfies {
      sortBy: GetRentalsSortByDto;
      sortDirection: GetRentalsSortDirectionDto;
    };
  }

  private getDefaultSort(dateLens?: GetRentalsDateLensDto) {
    switch (dateLens) {
      case 'UPCOMING':
        return {
          sortBy: 'pickupDate',
          sortDirection: 'asc',
        } satisfies {
          sortBy: GetRentalsSortByDto;
          sortDirection: GetRentalsSortDirectionDto;
        };

      case 'ACTIVE':
        return {
          sortBy: 'returnDate',
          sortDirection: 'asc',
        } satisfies {
          sortBy: GetRentalsSortByDto;
          sortDirection: GetRentalsSortDirectionDto;
        };

      case 'PAST':
        return {
          sortBy: 'returnDate',
          sortDirection: 'desc',
        } satisfies {
          sortBy: GetRentalsSortByDto;
          sortDirection: GetRentalsSortDirectionDto;
        };

      case 'TODAY':
      default:
        return {
          sortBy: 'createdAt',
          sortDirection: 'desc',
        } satisfies {
          sortBy: GetRentalsSortByDto;
          sortDirection: GetRentalsSortDirectionDto;
        };
    }
  }

  private getDefaultDirectionForSortBy(
    sortBy: GetRentalsSortByDto,
    dateLens?: GetRentalsDateLensDto,
  ): GetRentalsSortDirectionDto {
    if (sortBy === 'createdAt') {
      return 'desc';
    }

    if (sortBy === 'returnDate' && dateLens === 'PAST') {
      return 'desc';
    }

    return 'asc';
  }
}
