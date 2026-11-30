import { z } from "zod";

import type { ApiContract } from "../api-contract";
import { ExplicitOffsetInstantWireSchema } from "../explicit-offset-instant.schema";

export const StorefrontCustomerRentalsViewSchema = z.enum([
  "CURRENT_AND_UPCOMING",
  "HISTORY",
]);

export const GetStorefrontCustomerRentalsQuerySchema = z.strictObject({
  view: StorefrontCustomerRentalsViewSchema,
  page: z.coerce.number().int().positive().max(1_000_000).default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

export const StorefrontCustomerRentalStateSchema = z.enum([
  "CURRENT",
  "UPCOMING",
  "PAST",
  "COMPLETED",
  "CANCELLED",
]);

export const StorefrontCustomerRentalSchema = z.object({
  id: z.string(),
  rentalNumber: z.number().int().positive(),
  state: StorefrontCustomerRentalStateSchema,
  fulfillmentMethod: z.enum(["PICKUP", "DELIVERY"]),
  pickupAt: ExplicitOffsetInstantWireSchema,
  returnAt: ExplicitOffsetInstantWireSchema,
  branch: z.object({
    name: z.string(),
    timezone: z.string(),
  }),
  selections: z.array(
    z.object({
      name: z.string(),
      quantity: z.number().int().positive(),
    }),
  ),
  remainingSelectionCount: z.number().int().nonnegative(),
});

export const GetStorefrontCustomerRentalsResponseSchema = z.object({
  data: z.array(StorefrontCustomerRentalSchema),
  total: z.number().int().nonnegative(),
  page: z.number().int().positive(),
  pageSize: z.number().int().positive(),
});

export type StorefrontCustomerRentalsViewDto = z.infer<typeof StorefrontCustomerRentalsViewSchema>;
export type StorefrontCustomerRentalStateDto = z.infer<typeof StorefrontCustomerRentalStateSchema>;
export type StorefrontCustomerRentalDto = z.infer<typeof StorefrontCustomerRentalSchema>;
export type GetStorefrontCustomerRentalsQueryDto = z.infer<typeof GetStorefrontCustomerRentalsQuerySchema>;
export type GetStorefrontCustomerRentalsResponseDto = z.infer<typeof GetStorefrontCustomerRentalsResponseSchema>;

export const getStorefrontCustomerRentalsContract = {
  method: "GET",
  path: "/storefront/rental-commitment/rentals",
  query: GetStorefrontCustomerRentalsQuerySchema,
  response: GetStorefrontCustomerRentalsResponseSchema,
} satisfies ApiContract<
  undefined,
  typeof GetStorefrontCustomerRentalsQuerySchema,
  undefined,
  undefined,
  typeof GetStorefrontCustomerRentalsResponseSchema
>;
