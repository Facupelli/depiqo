import type { Readable } from 'node:stream';

import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import type { GetStorefrontCustomerRentalContractsResponseDto } from '@repo/api-contracts';
import { err, ok, Result } from 'neverthrow';

import { PrismaService } from 'src/core/database/prisma.service';
import { V2ContractArtifactKind, V2ContractArtifactStorageStatus, V2ContractStatus } from 'src/generated/prisma/enums';
import { ObjectStoragePort } from 'src/modules/object-storage/application/ports/object-storage.port';

import { CustomerRentalContractAccess } from './customer-rental-contract-access.service';
import { GetCustomerRentalContractsQuery, GetCustomerRentalSignedPdfQuery } from './customer-rental-contracts.query';

const availableSignedPdf = {
  kind: V2ContractArtifactKind.SIGNED_PDF,
  storageStatus: V2ContractArtifactStorageStatus.AVAILABLE,
  contentType: 'application/pdf',
};

export type CustomerRentalContractsResult = Result<GetStorefrontCustomerRentalContractsResponseDto, 'not_found'>;
export type CustomerRentalSignedPdfResult = Result<{ stream: Readable; byteSize: number }, 'not_found'>;

@QueryHandler(GetCustomerRentalContractsQuery)
export class GetCustomerRentalContractsHandler implements IQueryHandler<
  GetCustomerRentalContractsQuery,
  CustomerRentalContractsResult
> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: CustomerRentalContractAccess,
  ) {}

  async execute(query: GetCustomerRentalContractsQuery): Promise<CustomerRentalContractsResult> {
    if (!(await this.access.canRead(query))) return err('not_found');

    const contract = await this.prisma.client.v2Contract.findUnique({
      where: { tenantId_rentalId: { tenantId: query.tenantId, rentalId: query.rentalId } },
      select: {
        id: true,
        status: true,
        signedAt: true,
        acceptances: {
          where: { tenantId: query.tenantId },
          orderBy: [{ acceptedAt: 'desc' }, { id: 'desc' }],
          select: {
            id: true,
            acceptedAt: true,
            signedArtifact: {
              select: { tenantId: true, contractId: true, kind: true, storageStatus: true, contentType: true },
            },
          },
        },
      },
    });
    if (!contract) return ok({ status: 'NOT_PREPARED', current: null, previous: [] });

    const versions = contract.acceptances.map(({ id, acceptedAt, signedArtifact }) => ({
      id,
      signedAt: acceptedAt.toISOString(),
      available:
        signedArtifact?.tenantId === query.tenantId &&
        signedArtifact.contractId === contract.id &&
        signedArtifact.kind === availableSignedPdf.kind &&
        signedArtifact.storageStatus === availableSignedPdf.storageStatus &&
        signedArtifact.contentType === availableSignedPdf.contentType,
    }));
    const current =
      contract.status === V2ContractStatus.SIGNED
        ? (versions.find((version) => version.signedAt === contract.signedAt?.toISOString()) ?? null)
        : null;

    return ok({
      status: toSigningStatus(contract.status, versions.length > 0),
      current,
      previous: versions.filter((version) => version.id !== current?.id),
    });
  }
}

function toSigningStatus(
  status: V2ContractStatus,
  hasSignedHistory: boolean,
): GetStorefrontCustomerRentalContractsResponseDto['status'] {
  switch (status) {
    case 'SIGNED':
    case 'RESIGN_REQUIRED':
    case 'VOID':
      return status;
    case 'DRAFT':
      return hasSignedHistory ? 'RESIGN_REQUIRED' : 'NOT_PREPARED';
    case 'GENERATED':
    case 'SIGNING_REQUESTED':
      return hasSignedHistory ? 'RESIGN_REQUIRED' : 'PENDING_SIGNATURE';
  }
}

@QueryHandler(GetCustomerRentalSignedPdfQuery)
export class GetCustomerRentalSignedPdfHandler implements IQueryHandler<
  GetCustomerRentalSignedPdfQuery,
  CustomerRentalSignedPdfResult
> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly access: CustomerRentalContractAccess,
    private readonly objectStorage: ObjectStoragePort,
  ) {}

  async execute(query: GetCustomerRentalSignedPdfQuery): Promise<CustomerRentalSignedPdfResult> {
    if (!(await this.access.canRead(query))) return err('not_found');

    const acceptance = await this.prisma.client.v2DocumentSignatureAcceptance.findFirst({
      where: {
        id: query.versionId,
        tenantId: query.tenantId,
        contract: { tenantId: query.tenantId, rentalId: query.rentalId },
        signedArtifact: { tenantId: query.tenantId, ...availableSignedPdf },
      },
      select: {
        contractId: true,
        signedArtifact: { select: { contractId: true, storageKey: true, byteSize: true } },
      },
    });
    const artifact = acceptance?.signedArtifact;
    if (!artifact || artifact.contractId !== acceptance?.contractId) return err('not_found');

    return ok({
      stream: await this.objectStorage.getObjectStream({ key: artifact.storageKey }),
      byteSize: artifact.byteSize,
    });
  }
}
