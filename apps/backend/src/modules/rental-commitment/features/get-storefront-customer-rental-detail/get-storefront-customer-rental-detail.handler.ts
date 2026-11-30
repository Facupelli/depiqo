import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { GetStorefrontCustomerRentalDetailResponseDto } from '@repo/api-contracts';
import { err, ok, Result } from 'neverthrow';

import { PrismaService } from 'src/core/database/prisma.service';
import { BranchFacts } from 'src/modules/tenant-management/public-api/branch-facts.public-api';

import { toCustomerRentalState, visibleCustomerRentals } from '../../application/customer-rental-visibility';
import { COMPOSITE_RENTABLE_ITEM_KINDS } from '../../domain/rental-status';
import { AcceptedDeliverySnapshot } from '../../domain/value-objects/accepted-delivery-snapshot.value-object';
import { ConfirmedPriceSnapshot } from '../../domain/value-objects/confirmed-price-snapshot.value-object';
import { GetStorefrontCustomerRentalDetailQuery } from './get-storefront-customer-rental-detail.query';

export type CustomerRentalDetailResult = Result<GetStorefrontCustomerRentalDetailResponseDto, 'rental_not_found'>;

@QueryHandler(GetStorefrontCustomerRentalDetailQuery)
export class GetStorefrontCustomerRentalDetailHandler implements IQueryHandler<
  GetStorefrontCustomerRentalDetailQuery,
  CustomerRentalDetailResult
> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly branchFacts: BranchFacts,
  ) {}

  async execute({
    tenantId,
    customerId,
    rentalId,
  }: GetStorefrontCustomerRentalDetailQuery): Promise<CustomerRentalDetailResult> {
    const rental = await this.prisma.client.v2Rental.findFirst({
      where: { id: rentalId, ...visibleCustomerRentals(tenantId, customerId) },
      select: {
        id: true,
        rentalNumber: true,
        status: true,
        branchId: true,
        periodStart: true,
        periodEnd: true,
        fulfillmentMethod: true,
        deliveryDetails: { select: { address: true, formattedAddress: true } },
        deliverySnapshot: true,
        priceSnapshot: true,
        acceptedCustomerTotal: true,
        selections: {
          where: { tenantId, removedAt: null },
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
          select: {
            id: true,
            rentableItemNameSnapshot: true,
            rentableItemKindSnapshot: true,
            quantity: true,
            demandLines: {
              where: { tenantId, removedAt: null },
              orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
              select: { id: true, equipmentTypeNameSnapshot: true, quantity: true, removedQuantity: true },
            },
          },
        },
        accessorySelections: {
          where: { tenantId },
          orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
          select: { id: true, equipmentTypeNameSnapshot: true, quantity: true },
        },
      },
    });
    if (!rental) return err('rental_not_found');

    const branch = await this.branchFacts.getBranchFacts({ tenantId, branchId: rental.branchId });
    if (branch.isErr()) throw new Error(branch.error.message, { cause: branch.error });

    const deliveryResult =
      rental.deliverySnapshot === null ? null : AcceptedDeliverySnapshot.create(rental.deliverySnapshot);
    if (deliveryResult && deliveryResult.isErr()) throw deliveryResult.error;
    const delivery = deliveryResult?.value;
    const priceResult = rental.priceSnapshot === null ? null : ConfirmedPriceSnapshot.create(rental.priceSnapshot);
    if (priceResult && priceResult.isErr()) throw priceResult.error;
    const price = priceResult?.value.snapshot;
    const adjustment = price?.manualPricingAdjustment;
    const pickupAt = rental.periodStart.toISOString();
    const returnAt = rental.periodEnd.toISOString();

    return ok({
      id: rental.id,
      rentalNumber: rental.rentalNumber,
      state: toCustomerRentalState(rental.status, rental.periodStart, rental.periodEnd, new Date()),
      fulfillmentMethod: rental.fulfillmentMethod,
      pickupAt,
      returnAt,
      branch: { name: branch.value.displayName, timezone: branch.value.effectiveTimezone },
      schedule:
        rental.fulfillmentMethod === 'DELIVERY'
          ? {
              start: delivery?.snapshot.delivery.scheduledAt ?? pickupAt,
              end: delivery?.snapshot.collection.scheduledAt ?? returnAt,
              address: rental.deliveryDetails?.formattedAddress ?? rental.deliveryDetails?.address ?? null,
            }
          : { start: pickupAt, end: returnAt, address: branch.value.displayAddress },
      selections: rental.selections.map((selection) => ({
        id: selection.id,
        name: selection.rentableItemNameSnapshot,
        quantity: selection.quantity,
        components: COMPOSITE_RENTABLE_ITEM_KINDS.some((kind) => kind === selection.rentableItemKindSnapshot)
          ? selection.demandLines
              .map((line) => ({
                id: line.id,
                name: line.equipmentTypeNameSnapshot,
                quantity: line.quantity - line.removedQuantity,
              }))
              .filter((line) => line.quantity > 0)
          : null,
      })),
      accessories: rental.accessorySelections.map((line) => ({
        id: line.id,
        name: line.equipmentTypeNameSnapshot,
        quantity: line.quantity,
      })),
      pricing:
        price && rental.acceptedCustomerTotal !== null
          ? {
              currency: price.final.currency,
              subtotal: price.calculated.subtotal,
              discount: price.calculated.discountTotal,
              adjustment:
                adjustment && adjustment.direction !== 'NONE'
                  ? { direction: adjustment.direction, amount: adjustment.adjustmentTotal }
                  : null,
              insurance: price.insurance.applied ? price.insurance.amount : null,
              delivery: delivery?.effectiveDeliveryCharge ?? null,
              total: rental.acceptedCustomerTotal.toString(),
            }
          : null,
    });
  }
}
