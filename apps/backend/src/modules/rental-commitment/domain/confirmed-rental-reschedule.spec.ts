import { describe, expect, it } from 'vitest';
import { rentalCommitmentFixtureIds } from '../../../../test/support/fixtures/rental-commitment-ids.fixture';
import { AssetBlock } from './asset-block.entity';
import { AssignedAsset } from './assigned-asset.entity';
import { deriveConfirmedAssetBlockPeriod } from './confirmed-asset-block-period';
import {
  RentalCannotBeEditedFromStatusError,
  RentalPeriodCannotStartInPastError,
  RentalPeriodHasStartedError,
} from './errors/rental-commitment.errors';
import { ConfirmedRentalEditedDomainEvent } from './events/rental-lifecycle.domain-events';
import { RentalDemandLineId } from './ids/rental-demand-line-id';
import { RentalSelectionId } from './ids/rental-selection-id';
import { AssetBlockType, FulfillmentMethod, RentalStatus, RentableItemKind } from './rental-status';
import { Rental } from './rental.aggregate';
import { AssignedAssetOwnershipSnapshot } from './value-objects/assigned-asset-ownership-snapshot.value-object';
import { RentalPeriod } from './value-objects/rental-period.value-object';

const operationTime = new Date('2030-01-01T08:00:00.000Z');
const originalStart = new Date('2030-01-10T10:00:00.000Z');
const originalEnd = new Date('2030-01-12T18:00:00.000Z');
const buffer = { beforeBufferMinutes: 30, afterBufferMinutes: 60 };
const tenantOwnership = AssignedAssetOwnershipSnapshot.create({ kind: 'TENANT_OWNED' })._unsafeUnwrap();
const pricePayload = {
  currency: 'USD',
  subtotal: '100.00',
  discountTotal: '10.00',
  total: '90.00',
  chargedDays: 2,
  lines: [
    {
      rentalSelectionId: 'selection-1',
      rentalOfferId: 'offer-1',
      rentableItemId: 'item-1',
      rentableItemName: 'Camera',
      quantity: 1,
      chargedUnits: 2,
      billingUnit: 'DAY' as const,
      pricePerUnit: '50.00',
      subtotal: '100.00',
      discountTotal: '10.00',
      total: '90.00',
      appliedAdjustments: [],
    },
  ],
  appliedPromotions: [],
  durationPolicySnapshot: {
    timezone: 'UTC',
    dailyBillingPolicy: 'IGNORE_PARTIAL_DAY' as const,
    weekendCountsAsOne: false,
    minimumChargedDays: 1,
  },
};
const confirmedPriceSnapshot = {
  schema: 'v2.rental-price-snapshot',
  version: 2,
  calculatedAtIso: '2030-01-01T07:00:00.000Z',
  context: 'CONFIRMED',
  calculated: pricePayload,
  final: pricePayload,
  insurance: { applied: true, rate: '0.10', amount: '9.00' },
  manualAdjustment: { targetTotal: '90.00', reason: 'Accepted quote', actorId: 'user-1' },
  totalBeforeInsurance: '90.00',
  total: '99.00',
};
const acceptedDelivery = {
  schema: 'v2.accepted-delivery',
  version: 2,
  arrangement: 'ROUTED',
  distanceMeters: 12500,
  branchId: 'branch-1',
  resolvedDestination: { formattedAddress: 'Main Street 1, City', latitude: 10, longitude: 20 },
  delivery: {
    scheduledAt: originalStart.toISOString(),
    serviceLevel: 'SPECIAL',
    basePrice: '20.00',
    surcharge: '5.00',
    total: '25.00',
  },
  collection: {
    scheduledAt: originalEnd.toISOString(),
    serviceLevel: 'NORMAL',
    basePrice: '15.00',
    surcharge: '0.00',
    total: '15.00',
  },
  currency: 'USD',
  deliveryTotal: '40.00',
  transportReservationMinutes: 45,
} as const;

const fixtureIds = {
  rental: rentalCommitmentFixtureIds.rental('rental-1'),
  selection: RentalSelectionId.from('selection-1'),
  demandLine: RentalDemandLineId.from('demand-1'),
  equipmentType: rentalCommitmentFixtureIds.equipmentType('equipment-1'),
  current: {
    assignment: rentalCommitmentFixtureIds.assignedAsset('assignment-current'),
    asset: rentalCommitmentFixtureIds.asset('asset-current'),
  },
  historicalUnreleased: {
    assignment: rentalCommitmentFixtureIds.assignedAsset('assignment-history-unreleased'),
    asset: rentalCommitmentFixtureIds.asset('asset-history-unreleased'),
    block: rentalCommitmentFixtureIds.assetBlock('block-history-unreleased'),
  },
  historicalReleased: {
    assignment: rentalCommitmentFixtureIds.assignedAsset('assignment-history-released'),
    asset: rentalCommitmentFixtureIds.asset('asset-history-released'),
    block: rentalCommitmentFixtureIds.assetBlock('block-history-released'),
  },
  accessoryActive: {
    asset: rentalCommitmentFixtureIds.asset('accessory-active'),
    block: rentalCommitmentFixtureIds.assetBlock('block-accessory-active'),
  },
  accessoryReleased: {
    asset: rentalCommitmentFixtureIds.asset('accessory-released'),
    block: rentalCommitmentFixtureIds.assetBlock('block-accessory-released'),
  },
};

function createConfirmed(fulfillmentMethod: FulfillmentMethod = FulfillmentMethod.Pickup): Rental {
  return Rental.createConfirmed({
    id: fixtureIds.rental,
    tenantId: 'tenant-1',
    rentalNumber: 7,
    branchId: 'branch-1',
    rentalCustomerId: 'customer-1',
    period: new RentalPeriod(originalStart, originalEnd),
    fulfillmentMethod,
    notes: 'Preserve this note',
    insuranceSelected: true,
    bookingSnapshot: { channel: 'tenant' },
    ...(fulfillmentMethod === FulfillmentMethod.Delivery
      ? {
          deliveryDetails: {
            address: 'Main Street 1',
            formattedAddress: 'Main Street 1, City',
            latitude: 10,
            longitude: 20,
          },
          acceptedDelivery,
        }
      : {}),
    acceptedAssetBuffer: buffer,
    confirmedPriceSnapshot,
    selections: [
      {
        id: fixtureIds.selection,
        rentalOfferId: 'offer-1',
        rentableItemId: 'item-1',
        rentableItemNameSnapshot: 'Camera',
        rentableItemKindSnapshot: RentableItemKind.Single,
        quantity: 1,
      },
    ],
    demandLines: [
      {
        id: fixtureIds.demandLine,
        rentalSelectionId: fixtureIds.selection,
        equipmentTypeId: fixtureIds.equipmentType,
        equipmentTypeNameSnapshot: 'Camera',
        quantity: 1,
      },
    ],
    assignedAssets: [
      {
        id: fixtureIds.current.assignment,
        rentalDemandLineId: fixtureIds.demandLine,
        assetId: fixtureIds.current.asset,
        ownershipSnapshot: tenantOwnership,
        createdAt: new Date('2029-12-20T10:00:00.000Z'),
      },
    ],
    confirmedAt: operationTime,
  })._unsafeUnwrap();
}

function withHistoryAndAccessoryBlocks(fulfillmentMethod: FulfillmentMethod): Rental {
  const seed = createConfirmed(fulfillmentMethod);
  const closedAt = new Date('2030-01-10T12:00:00.000Z');
  const historicalStart = new Date('2030-01-10T11:00:00.000Z');
  const closedUnreleased = AssignedAsset.reconstitute({
    id: fixtureIds.historicalUnreleased.assignment,
    tenantId: seed.tenantId,
    rentalId: seed.id,
    rentalDemandLineId: fixtureIds.demandLine,
    assetId: fixtureIds.historicalUnreleased.asset,
    ownershipSnapshot: tenantOwnership,
    effectiveFrom: historicalStart,
    effectiveUntil: closedAt,
    createdAt: new Date('2029-12-18T10:00:00.000Z'),
  });
  const closedReleased = AssignedAsset.reconstitute({
    id: fixtureIds.historicalReleased.assignment,
    tenantId: seed.tenantId,
    rentalId: seed.id,
    rentalDemandLineId: fixtureIds.demandLine,
    assetId: fixtureIds.historicalReleased.asset,
    ownershipSnapshot: tenantOwnership,
    effectiveFrom: historicalStart,
    effectiveUntil: closedAt,
    createdAt: new Date('2029-12-17T10:00:00.000Z'),
  });
  const historicalPeriod = deriveConfirmedAssetBlockPeriod({
    participationPeriod: new RentalPeriod(historicalStart, closedAt),
    clampStartAt: historicalStart,
    acceptedBeforeBufferMinutes: buffer.beforeBufferMinutes,
    acceptedAfterBufferMinutes: buffer.afterBufferMinutes,
    acceptedDelivery: seed.acceptedDelivery,
  });
  const historicalUnreleasedBlock = AssetBlock.create({
    id: fixtureIds.historicalUnreleased.block,
    tenantId: seed.tenantId,
    rentalId: seed.id,
    assetId: closedUnreleased.assetId,
    period: historicalPeriod,
    blockType: AssetBlockType.Equipment,
  })._unsafeUnwrap();
  const historicalReleasedBlock = AssetBlock.create({
    id: fixtureIds.historicalReleased.block,
    tenantId: seed.tenantId,
    rentalId: seed.id,
    assetId: closedReleased.assetId,
    period: historicalPeriod,
    blockType: AssetBlockType.Equipment,
    releasedAt: closedAt,
  })._unsafeUnwrap();
  const accessoryActive = AssetBlock.create({
    id: fixtureIds.accessoryActive.block,
    tenantId: seed.tenantId,
    rentalId: seed.id,
    assetId: fixtureIds.accessoryActive.asset,
    period: seed.assetBlocks[0].period,
    blockType: AssetBlockType.Accessory,
  })._unsafeUnwrap();
  const accessoryReleased = AssetBlock.create({
    id: fixtureIds.accessoryReleased.block,
    tenantId: seed.tenantId,
    rentalId: seed.id,
    assetId: fixtureIds.accessoryReleased.asset,
    period: seed.assetBlocks[0].period,
    blockType: AssetBlockType.Accessory,
    releasedAt: operationTime,
  })._unsafeUnwrap();

  const result = Rental.reconstitute({
    id: seed.id,
    tenantId: seed.tenantId,
    rentalNumber: seed.rentalNumber,
    branchId: seed.branchId,
    rentalCustomerId: seed.rentalCustomerId,
    status: seed.status,
    period: seed.period,
    fulfillmentMethod: seed.fulfillmentMethod,
    notes: seed.notes,
    insuranceSelected: seed.insuranceSelected,
    bookingSnapshot: seed.bookingSnapshot,
    deliveryDetails: seed.deliveryDetails,
    confirmedPriceSnapshot: seed.confirmedPriceSnapshot!.toJSON(),
    deliverySnapshot: seed.acceptedDelivery?.toJSON(),
    acceptedCustomerTotal: seed.acceptedCustomerTotal,
    acceptedAssetBuffer: seed.acceptedAssetBuffer,
    selections: [...seed.selections],
    demandLines: [...seed.demandLines],
    assignedAssets: [...seed.assignedAssets, closedUnreleased, closedReleased],
    assetBlocks: [
      ...seed.assetBlocks,
      historicalUnreleasedBlock,
      historicalReleasedBlock,
      accessoryActive,
      accessoryReleased,
    ],
    confirmedAt: seed.confirmedAt,
  });
  if (result.isErr()) throw result.error;
  return result.value;
}

describe('Rental currentOperationalAssetBlocks', () => {
  it('returns a fresh collection containing only active accessories and equipment with open assignments', () => {
    const rental = withHistoryAndAccessoryBlocks(FulfillmentMethod.Pickup);

    const firstRead = rental.currentOperationalAssetBlocks;
    const secondRead = rental.currentOperationalAssetBlocks;

    expect(firstRead).not.toBe(secondRead);
    expect(firstRead.map((block) => block.id).sort()).toEqual(
      [rental.assetBlocks[0].id, 'block-accessory-active'].sort(),
    );
    expect(firstRead.map((block) => block.id)).not.toContain('block-history-unreleased');
    expect(firstRead.map((block) => block.id)).not.toContain('block-history-released');
    expect(firstRead.map((block) => block.id)).not.toContain('block-accessory-released');
  });
});

describe('Rental rescheduleConfirmedPeriod', () => {
  it.each([
    ['later start', new Date('2030-01-11T10:00:00.000Z'), new Date('2030-01-14T18:00:00.000Z')],
    ['earlier future start', new Date('2030-01-05T10:00:00.000Z'), new Date('2030-01-12T18:00:00.000Z')],
    ['end-only change', originalStart, new Date('2030-01-15T18:00:00.000Z')],
  ])('supports a successful %s', (_label, start, end) => {
    const rental = createConfirmed();
    rental.pullDomainEvents();
    const period = new RentalPeriod(start, end);

    const result = rental.rescheduleConfirmedPeriod({ period, operationTime });

    expect(result.isOk()).toBe(true);
    expect(rental.period.equals(period)).toBe(true);
  });

  it('rejects rescheduling at or after the current start', () => {
    const rental = createConfirmed();
    const period = new RentalPeriod(new Date('2030-01-15T10:00:00.000Z'), new Date('2030-01-16T10:00:00.000Z'));

    expect(
      rental.rescheduleConfirmedPeriod({ period, operationTime: originalStart })._unsafeUnwrapErr(),
    ).toBeInstanceOf(RentalPeriodHasStartedError);
  });

  it('rejects a proposed start that is not strictly after operation time', () => {
    const rental = createConfirmed();
    const period = new RentalPeriod(operationTime, new Date('2030-01-02T08:00:00.000Z'));

    expect(rental.rescheduleConfirmedPeriod({ period, operationTime })._unsafeUnwrapErr()).toBeInstanceOf(
      RentalPeriodCannotStartInPastError,
    );
  });

  it('rejects a non-confirmed rental', () => {
    const confirmed = createConfirmed();
    const draft = Rental.reconstitute({
      id: confirmed.id,
      tenantId: confirmed.tenantId,
      rentalNumber: confirmed.rentalNumber,
      branchId: confirmed.branchId,
      rentalCustomerId: confirmed.rentalCustomerId,
      status: RentalStatus.Draft,
      period: confirmed.period,
      fulfillmentMethod: FulfillmentMethod.Pickup,
      selections: [...confirmed.selections],
      demandLines: [...confirmed.demandLines],
      assignedAssets: [],
      assetBlocks: [],
    })._unsafeUnwrap();
    const period = new RentalPeriod(new Date('2030-01-11T10:00:00.000Z'), new Date('2030-01-13T18:00:00.000Z'));

    expect(draft.rescheduleConfirmedPeriod({ period, operationTime })._unsafeUnwrapErr()).toBeInstanceOf(
      RentalCannotBeEditedFromStatusError,
    );
  });

  it('reschedules Pickup without introducing delivery state', () => {
    const rental = createConfirmed(FulfillmentMethod.Pickup);
    const period = new RentalPeriod(new Date('2030-01-11T10:00:00.000Z'), new Date('2030-01-14T18:00:00.000Z'));

    rental.rescheduleConfirmedPeriod({ period, operationTime })._unsafeUnwrap();

    expect(rental.acceptedDelivery).toBeUndefined();
  });

  it('moves only Delivery schedules and preserves every accepted Delivery commercial fact', () => {
    const rental = createConfirmed(FulfillmentMethod.Delivery);
    const original = rental.acceptedDelivery!.snapshot;
    const period = new RentalPeriod(new Date('2030-01-11T10:00:00.000Z'), new Date('2030-01-14T18:00:00.000Z'));

    rental
      .rescheduleConfirmedPeriod({
        period,
        operationTime,
        acceptedDelivery: rental
          .acceptedDelivery!.reschedule({ deliveryScheduledAt: period.start, collectionScheduledAt: period.end })
          ._unsafeUnwrap(),
      })
      ._unsafeUnwrap();

    expect(rental.acceptedDelivery!.snapshot).toEqual({
      ...original,
      delivery: { ...original.delivery, scheduledAt: period.start.toISOString() },
      collection: { ...original.collection, scheduledAt: period.end.toISOString() },
    });
  });

  it('moves open assignments and current blocks while preserving historical identities and unrelated facts', () => {
    const rental = withHistoryAndAccessoryBlocks(FulfillmentMethod.Delivery);
    rental.pullDomainEvents();
    const originalPrice = rental.confirmedPriceSnapshot!.toJSON();
    const originalTotal = rental.acceptedCustomerTotal;
    const originalSelections = rental.selections;
    const originalDemandLines = rental.demandLines;
    const originalClosedAssignments = rental.assignedAssets.filter((assignment) => !assignment.isActive);
    const originalHistoricalBlocks = rental.assetBlocks.filter((block) =>
      ['block-history-unreleased', 'block-history-released', 'block-accessory-released'].includes(block.id),
    );
    const currentAssignment = rental.currentAssignedAssets[0];
    const currentEquipmentBlock = rental.assetBlocks.find((block) => block.id === rental.assetBlocks[0].id)!;
    const currentAccessoryBlock = rental.assetBlocks.find((block) => block.id === 'block-accessory-active')!;
    const period = new RentalPeriod(new Date('2030-01-09T10:00:00.000Z'), new Date('2030-01-14T18:00:00.000Z'));
    const expectedBlockPeriod = deriveConfirmedAssetBlockPeriod({
      participationPeriod: period,
      acceptedBeforeBufferMinutes: buffer.beforeBufferMinutes,
      acceptedAfterBufferMinutes: buffer.afterBufferMinutes,
      acceptedDelivery: rental.acceptedDelivery,
    });

    const result = rental.rescheduleConfirmedPeriod({
      period,
      operationTime,
      acceptedDelivery: rental
        .acceptedDelivery!.reschedule({ deliveryScheduledAt: period.start, collectionScheduledAt: period.end })
        ._unsafeUnwrap(),
    });
    if (result.isErr()) throw result.error;

    const movedAssignment = rental.currentAssignedAssets[0];
    expect(movedAssignment.id).toBe(currentAssignment.id);
    expect(movedAssignment.assetId).toBe(currentAssignment.assetId);
    expect(movedAssignment.ownershipSnapshot).toBe(currentAssignment.ownershipSnapshot);
    expect(movedAssignment.createdAt).toEqual(currentAssignment.createdAt);
    expect(movedAssignment.effectiveFrom).toEqual(period.start);
    expect(rental.assignedAssets.filter((assignment) => !assignment.isActive)).toEqual(originalClosedAssignments);

    const resizedEquipment = rental.assetBlocks.find((block) => block.id === currentEquipmentBlock.id)!;
    const resizedAccessory = rental.assetBlocks.find((block) => block.id === currentAccessoryBlock.id)!;
    expect(resizedEquipment.id).toBe(currentEquipmentBlock.id);
    expect(resizedEquipment.period.equals(expectedBlockPeriod)).toBe(true);
    expect(resizedAccessory.id).toBe(currentAccessoryBlock.id);
    expect(resizedAccessory.period.equals(expectedBlockPeriod)).toBe(true);
    for (const historicalBlock of originalHistoricalBlocks) {
      expect(rental.assetBlocks.find((block) => block.id === historicalBlock.id)).toBe(historicalBlock);
    }

    expect(rental.confirmedPriceSnapshot!.toJSON()).toEqual(originalPrice);
    expect(rental.acceptedCustomerTotal).toBe(originalTotal);
    expect(rental.insuranceSelected).toBe(true);
    expect(rental.notes).toBe('Preserve this note');
    expect(rental.selections).toEqual(originalSelections);
    expect(rental.demandLines).toEqual(originalDemandLines);

    const events = rental.pullDomainEvents();
    expect(events).toHaveLength(1);
    expect(events[0]).toBeInstanceOf(ConfirmedRentalEditedDomainEvent);
    expect(events[0]).toMatchObject({ periodStart: period.start, periodEnd: period.end, occurredAt: operationTime });
  });
});
