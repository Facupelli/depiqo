import { z } from "zod";

import type { ApiContract } from "../api-contract";

export const GetPendingCustomerOnboardingCountResponseSchema = z.object({
  count: z.number().int().nonnegative(),
});

export type GetPendingCustomerOnboardingCountResponseDto = z.infer<
  typeof GetPendingCustomerOnboardingCountResponseSchema
>;

export const getPendingCustomerOnboardingCountContract = {
  method: "GET",
  path: "/tenant-management/rental-customers/onboarding/pending-count",
  response: GetPendingCustomerOnboardingCountResponseSchema,
} satisfies ApiContract<undefined, undefined, undefined, undefined, typeof GetPendingCustomerOnboardingCountResponseSchema>;
