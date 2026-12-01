import { Injectable } from '@nestjs/common';
import { err, ok, Result } from 'neverthrow';

import { rentalRemitoApplicationError, RentalRemitoApplicationError } from './rental-remito-application.error';
import { formatLocalDate, formatRentalDocumentPricing } from './rental-remito-formatters';
import { RentalRemitoPdfData, RentalRemitoEquipmentLine, SignedContractSummary } from './rental-remito-pdf-data';
import { RentalRemitoSourceReadModel } from './rental-remito-source-read-model';

export interface MapRentalRemitoViewModelOptions {
  signedSummary?: SignedContractSummary;
}

@Injectable()
export class RentalRemitoViewModelMapper {
  map(
    source: RentalRemitoSourceReadModel,
    options: MapRentalRemitoViewModelOptions,
  ): Result<RentalRemitoPdfData, RentalRemitoApplicationError> {
    const timezone = source.branch.timezone;
    const documentNumber = buildDocumentNumber(source);
    const { acceptedCustomerTotal, deliveryCharge, total, chargedUnits } = source.rental.acceptedPricing;

    if (acceptedCustomerTotal === null) {
      return err(
        rentalRemitoApplicationError(
          'PriceSnapshotInvalid',
          `Rental "${source.rental.id}" is missing its accepted customer total.`,
        ),
      );
    }

    return ok({
      document: {
        label: 'REMITO',
        number: documentNumber,
        equipmentTitle: 'LISTA DE EQUIPOS RETIRADOS',
        pickupDate: formatLocalDate(source.rental.periodStart, timezone),
        returnDate: formatLocalDate(source.rental.periodEnd, timezone),
        jornadas: chargedUnits,
        pricing: formatRentalDocumentPricing({
          equipmentAndInsurance: total.amount,
          deliveryCharge,
          customerTotal: acceptedCustomerTotal,
          currency: total.currency,
        }),
        insuranceSelected: source.rental.insuranceSelected,
        logoUrl: source.tenant.branding?.logoUrl ?? null,
        rentalSignatureUrl: source.contractSigner?.signatureUrl ?? null,
        presentation: {
          includeLegalAnnex: true,
          showRentalSignatureBlock: true,
        },
        landlord: {
          fullName: source.contractSigner?.fullName ?? '',
          documentNumber: source.contractSigner?.documentNumber ?? '',
          address: source.contractSigner?.address ?? '',
          phone: source.contractSigner?.phone ?? '',
        },
        tenant: {
          fullName: source.customer?.displayName ?? '',
          documentNumber: source.customer?.documentNumber ?? '',
          address: source.customer?.address ?? '',
          phone: source.customer?.phone ?? '',
        },
        signedSummary: options.signedSummary,
      },
      equipmentLines: this.mapEquipmentLines(source),
    });
  }

  private mapEquipmentLines(source: RentalRemitoSourceReadModel): RentalRemitoEquipmentLine[] {
    return [
      ...source.equipmentLines.map((line) => ({
        name: line.name,
        quantity: line.quantity,
        serialNumbers: line.serialNumbers,
      })),
      ...source.accessoryLines.map((accessory) => ({
        name: accessory.name,
        quantity: accessory.quantity,
        serialNumbers: accessory.serialNumbers,
      })),
    ];
  }
}

function buildDocumentNumber(source: RentalRemitoSourceReadModel): string {
  return `${source.tenant.slug}-${source.rental.rentalNumber}`.toUpperCase();
}
