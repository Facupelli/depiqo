import { PrismaTransactionClient } from 'src/core/database/prisma-unit-of-work';

import type { FulfillmentMethod } from '../domain/rental-status';
import { Rental } from '../domain/rental.aggregate';
import { RentalOwnerSplitDraft } from '../owner-split/owner-split-calculator.types';

export interface ConfirmationOperationPersistence {
  operationId: string;
  fingerprint: string;
}

export interface DraftCreationOperationPersistence {
  operationId: string;
  fingerprint: string;
}

export interface SaveRentalOptions {
  persistence?: 'DETAILS';
  ownerSplits?: RentalOwnerSplitDraft[];
  confirmationOperation?: ConfirmationOperationPersistence;
  draftCreationOperation?: DraftCreationOperationPersistence;
  expectedVersion?: number;
  tx?: PrismaTransactionClient;
}

export interface SaveRentalResult {
  version: number;
  updatedAt: Date;
}

export interface ReplaceDraftRentalOptions {
  expectedVersion: number;
  tx?: PrismaTransactionClient;
}

export interface RescheduleConfirmedRentalOptions {
  expectedVersion: number;
  tx: PrismaTransactionClient;
}

export interface ChangeConfirmedDeliveryOptions {
  expectedVersion: number;
  previousFulfillmentMethod: FulfillmentMethod;
  changedBlockIds: readonly string[];
  tx: PrismaTransactionClient;
}

export class RentalPersistenceStateMismatchError extends Error {
  constructor(
    public readonly rentalId: string,
    public readonly resource: 'assignment' | 'asset block' | 'delivery details',
    public readonly resourceId: string,
  ) {
    super(`Rental "${rentalId}" expected current ${resource} "${resourceId}" was not updated.`);
    this.name = 'RentalPersistenceStateMismatchError';
  }
}

export class UnsafeDraftRentalReplacementError extends Error {
  constructor(
    public readonly rentalId: string,
    public readonly forbiddenState: string[],
  ) {
    super(
      `Draft rental "${rentalId}" cannot be replaced because it contains forbidden operational state: ${forbiddenState.join(', ')}.`,
    );
  }
}

export abstract class RentalRepository {
  abstract findById(tenantId: string, rentalId: string, tx?: PrismaTransactionClient): Promise<Rental | null>;
  abstract save(rental: Rental, options?: SaveRentalOptions): Promise<SaveRentalResult | null>;
  abstract rescheduleConfirmedPeriod(
    rental: Rental,
    options: RescheduleConfirmedRentalOptions,
  ): Promise<SaveRentalResult | null>;
  abstract changeConfirmedDelivery(
    rental: Rental,
    options: ChangeConfirmedDeliveryOptions,
  ): Promise<SaveRentalResult | null>;
  abstract replaceDraft(rental: Rental, options: ReplaceDraftRentalOptions): Promise<SaveRentalResult | null>;
}
