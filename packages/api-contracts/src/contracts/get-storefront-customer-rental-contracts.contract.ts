import { z } from "zod";
import { ExplicitOffsetInstantWireSchema } from "../explicit-offset-instant.schema";
import { StorefrontCustomerRentalParamsSchema } from "../rental-commitment/get-storefront-customer-rental-detail.contract";

const signedVersionSchema = z.object({
  id: z.string().uuid(),
  signedAt: ExplicitOffsetInstantWireSchema,
  available: z.boolean(),
});

export const GetStorefrontCustomerRentalContractsResponseSchema = z.object({
  status: z.enum(["NOT_PREPARED", "PENDING_SIGNATURE", "SIGNED", "RESIGN_REQUIRED", "VOID"]),
  current: signedVersionSchema.nullable(),
  previous: z.array(signedVersionSchema),
});

export type GetStorefrontCustomerRentalContractsResponseDto = z.infer<typeof GetStorefrontCustomerRentalContractsResponseSchema>;
export type StorefrontSignedRentalContractDto = z.infer<typeof signedVersionSchema>;

export const getStorefrontCustomerRentalContractsContract = {
  method: "GET",
  path: (rentalId: string) => `/storefront/contracts/rentals/${encodeURIComponent(rentalId)}`,
  params: StorefrontCustomerRentalParamsSchema,
  response: GetStorefrontCustomerRentalContractsResponseSchema,
} as const;

export const getStorefrontCustomerRentalSignedPdfContract = {
  method: "GET",
  path: (rentalId: string, versionId: string) =>
    `${getStorefrontCustomerRentalContractsContract.path(rentalId)}/signed/${encodeURIComponent(versionId)}`,
  params: StorefrontCustomerRentalParamsSchema.extend({ versionId: z.string().uuid() }),
  query: z.object({ disposition: z.enum(["inline", "attachment"]).default("inline") }),
} as const;
