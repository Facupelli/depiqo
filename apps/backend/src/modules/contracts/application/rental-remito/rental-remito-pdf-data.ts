export type RentalRemitoPdfData = {
  document: {
    label: 'REMITO' | 'PRESUPUESTO';
    number: string;
    equipmentTitle: string;
    pickupDate: string;
    returnDate: string;
    jornadas: number;
    pricing: RentalDocumentPricing;
    budgetDeliveryArrangement?: 'ROUTED' | 'STAFF_ARRANGED' | null;
    insuranceSelected: boolean;
    logoUrl: string | null;
    rentalSignatureUrl: string | null;
    presentation: {
      includeLegalAnnex: boolean;
      showRentalSignatureBlock: boolean;
    };
    landlord: ContractPartyData;
    tenant: ContractPartyData;
    signedSummary?: SignedContractSummary;
  };
  equipmentLines: RentalRemitoEquipmentLine[];
};

export type RentalDocumentPricing = {
  total: string;
  breakdown: { equipmentAndInsurance: string; delivery: string } | null;
};

export type ContractPartyData = {
  fullName: string;
  documentNumber: string;
  address: string;
  phone: string;
};

export type RentalRemitoEquipmentLine = {
  name: string;
  quantity: number;
  serialNumbers: string[];
};

export type SignedContractSummary = {
  signatureImageDataUrl: string;
  signerEmail: string | null;
  signedAt: string;
  sessionReference: string;
};
