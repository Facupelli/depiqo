import { z } from "zod";
import { ExplicitOffsetInstantWireSchema } from "../explicit-offset-instant.schema";
import {
  getStorefrontCustomerRentalsContract,
  StorefrontCustomerRentalSchema,
} from "./get-storefront-customer-rentals.contract";

export const StorefrontCustomerRentalParamsSchema = z.object({ rentalId: z.string().uuid() });

const equipmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  quantity: z.number().int().positive(),
});

const scheduleSchema = z.object({
  start: ExplicitOffsetInstantWireSchema,
  end: ExplicitOffsetInstantWireSchema,
  address: z.string().nullable(),
});

const pricingSchema = z.object({
  currency: z.string(),
  subtotal: z.string(),
  discount: z.string(),
  adjustment: z.object({ direction: z.enum(["INCREASE", "DECREASE"]), amount: z.string() }).nullable(),
  insurance: z.string().nullable(),
  delivery: z.string().nullable(),
  total: z.string(),
});

export const GetStorefrontCustomerRentalDetailResponseSchema = StorefrontCustomerRentalSchema.omit({
  remainingSelectionCount: true,
  selections: true,
}).extend({
  schedule: scheduleSchema,
  selections: z.array(equipmentSchema.extend({ components: z.array(equipmentSchema).nullable() })),
  accessories: z.array(equipmentSchema),
  pricing: pricingSchema.nullable(),
});

export type GetStorefrontCustomerRentalDetailResponseDto = z.infer<typeof GetStorefrontCustomerRentalDetailResponseSchema>;

export const getStorefrontCustomerRentalDetailContract = {
  method: "GET",
  path: (rentalId: string) => `${getStorefrontCustomerRentalsContract.path}/${encodeURIComponent(rentalId)}`,
  params: StorefrontCustomerRentalParamsSchema,
  response: GetStorefrontCustomerRentalDetailResponseSchema,
} as const;
