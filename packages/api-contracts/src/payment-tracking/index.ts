import { z } from "zod";

import { LocalDateSchema } from "../local-date.schema";

const rentalParams = z.object({ rentalId: z.uuid() });
const rentalPaymentsPath = "/payment-tracking/rentals/:rentalId/payments";
const currency = z.string().regex(/^[A-Z]{3}$/);
const decimal = z.string().regex(/^\d+(?:\.\d+)?$/);

export const PaymentAmountSchema = z
  .string()
  .regex(/^\d{1,15}(?:\.\d{1,2})?$/)
  .refine((value) => /[1-9]/.test(value));

const registerPaymentBody = z.strictObject({
  id: z.uuid(),
  amount: PaymentAmountSchema,
  currency,
  receivedOn: LocalDateSchema,
  note: z.string().trim().max(250).optional(),
});

const voidPaymentBody = z.strictObject({
  reason: z.string().trim().min(1).max(250),
});

const payment = z.object({
  id: z.uuid(),
  receivedOn: LocalDateSchema,
  amount: PaymentAmountSchema,
  note: z.string().nullable(),
  voidReason: z.string().nullable(),
});

const rentalPayments = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("not-confirmed") }),
  z.object({
    kind: z.literal("confirmed"),
    currency,
    recordedTotal: decimal,
    payments: z.array(payment),
    balance: z
      .discriminatedUnion("status", [
        z.object({
          status: z.enum(["unpaid", "partially-paid"]),
          remaining: decimal,
        }),
        z.object({ status: z.enum(["paid", "nothing-due"]) }),
        z.object({ status: z.literal("overpaid"), excess: decimal }),
      ])
      .nullable(),
  }),
]);

export const getRentalPaymentsContract = {
  method: "GET",
  path: rentalPaymentsPath,
  params: rentalParams,
  response: rentalPayments,
} as const;

export const registerPaymentContract = {
  method: "POST",
  path: rentalPaymentsPath,
  params: rentalParams,
  body: registerPaymentBody,
  response: z.object({ id: z.uuid() }),
} as const;

export const voidPaymentContract = {
  method: "POST",
  path: `${rentalPaymentsPath}/:paymentId/void`,
  params: rentalParams.extend({ paymentId: z.uuid() }),
  body: voidPaymentBody,
} as const;

export type RentalPaymentsDto = z.infer<typeof rentalPayments>;
export type RentalPaymentDto = z.infer<typeof payment>;
export type RegisterPaymentBodyDto = z.infer<typeof registerPaymentBody>;
export type VoidPaymentBodyDto = z.infer<typeof voidPaymentBody>;
