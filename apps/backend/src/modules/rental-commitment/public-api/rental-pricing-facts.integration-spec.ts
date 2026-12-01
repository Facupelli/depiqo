import { TestingModule } from '@nestjs/testing';
import { describe, expect, it } from 'vitest';

import { PrismaService } from 'src/core/database/prisma.service';
import { Prisma } from 'src/generated/prisma/client';
import {
  ACCEPTED_DELIVERY_SNAPSHOT_SCHEMA,
  ACCEPTED_DELIVERY_SNAPSHOT_VERSION,
} from '../domain/value-objects/accepted-delivery-snapshot.value-object';
import { ConfirmedPriceSnapshot } from '../domain/value-objects/confirmed-price-snapshot.value-object';
import { ConfirmRentalFixtures } from '../features/confirm-rental/testing/confirm-rental.fixtures';
import { AcceptedRentalPricingFacts } from './accepted-rental-pricing-facts.public-api';
import { DraftRentalFinancialFacts } from './draft-rental-financial-facts.public-api';

import { createTestFixtures } from '../../../../test/support/fixtures';
import { createRentalCommitmentIntegrationContext } from '../../../../test/support/integration-contexts/rental-commitment';
import { useIntegrationTestContext } from '../../../../test/support/integration-test-context';

describe('Rental document pricing facts integration', () => {
  let moduleRef: TestingModule;
  let prisma: PrismaService;

  useIntegrationTestContext(async () => {
    moduleRef = await createRentalCommitmentIntegrationContext();
    prisma = moduleRef.get(PrismaService);
    return moduleRef;
  });

  it.each([
    { deliveryCharge: null, insuranceSelected: true, equipment: '106', customerTotal: '106' },
    { deliveryCharge: '20', insuranceSelected: false, equipment: '100', customerTotal: '120' },
    { deliveryCharge: '0', insuranceSelected: true, equipment: '106', customerTotal: '106' },
  ])('preserves delivery charge $deliveryCharge from proposal to remito facts', async (scenario) => {
    const core = createTestFixtures(prisma);
    const rentals = new ConfirmRentalFixtures(prisma);
    const tenant = await core.createTenant();
    const branch = await core.createBranch({ tenantId: tenant.id });
    const period = { start: new Date('2030-01-02T10:00:00Z'), end: new Date('2030-01-03T10:00:00Z') };
    const rental = await rentals.createRental({ tenantId: tenant.id, branchId: branch.id, period });
    const price = ConfirmedPriceSnapshot.create(rental.priceSnapshot)._unsafeUnwrap().snapshot;
    const input = { tenantId: tenant.id, rentalId: rental.rentalId };
    const where = { id: rental.rentalId };
    const { deliveryCharge, insuranceSelected, equipment, customerTotal } = scenario;

    await prisma.client.v2Rental.update({
      where,
      data: {
        fulfillmentMethod: deliveryCharge === null ? 'PICKUP' : 'DELIVERY',
        insuranceSelected,
        priceSnapshot: {
          ...price,
          insurance: { applied: insuranceSelected, amount: insuranceSelected ? '6.00' : '0.00' },
          total: equipment,
        },
        deliverySnapshot:
          deliveryCharge === null
            ? Prisma.DbNull
            : {
                schema: ACCEPTED_DELIVERY_SNAPSHOT_SCHEMA,
                version: ACCEPTED_DELIVERY_SNAPSHOT_VERSION,
                arrangement: 'STAFF_ARRANGED',
                delivery: { scheduledAt: period.start.toISOString() },
                collection: { scheduledAt: period.end.toISOString() },
                currency: 'USD',
                staffAgreement: { amount: deliveryCharge, agreedBy: 'staff', agreedAt: '2030-01-01T00:00:00Z' },
                transportReservationMinutes: 15,
              },
      },
    });

    const draft = await moduleRef.get(DraftRentalFinancialFacts).getDraftRentalFinancialFacts(input);
    if (draft.isErr()) throw new Error(draft.error.message);
    expect(draft.value).toMatchObject({
      equipmentAndInsuranceAmount: equipment,
      insuranceSelected,
      deliveryCharge,
      customerTotal,
    });

    await prisma.client.v2Rental.update({
      where,
      data: {
        status: 'CONFIRMED',
        confirmedAt: new Date('2030-01-01T00:00:00Z'),
        acceptedCustomerTotal: customerTotal,
      },
    });
    const accepted = await moduleRef.get(AcceptedRentalPricingFacts).getAcceptedRentalPricingFacts(input);
    if (accepted.isErr()) throw new Error(accepted.error.message);
    expect(accepted.value).toMatchObject({
      total: { amount: equipment, currency: 'USD' },
      deliveryCharge,
      acceptedCustomerTotal: customerTotal,
    });
  });
});
