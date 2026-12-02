import { queryOptions, useMutation } from "@tanstack/react-query";
import { rentalKeys } from "@/modules/rentals/rental.queries";
import {
	getRentalPayments,
	registerPayment,
	voidPayment,
} from "./rental-payments.api";

const paymentKey = (rentalId: string) =>
	[...rentalKeys.detail(rentalId), "payments"] as const;

export function rentalPaymentsQuery(rentalId: string, enabled: boolean) {
	return queryOptions({
		queryKey: paymentKey(rentalId),
		queryFn: ({ signal }) => getRentalPayments(rentalId, signal),
		enabled,
	});
}

const paymentMutationMeta = {
	invalidates: ({ rentalId }: { rentalId: string }) => paymentKey(rentalId),
};

export function useRegisterPayment() {
	return useMutation({
		mutationFn: registerPayment,
		retry: false,
		meta: paymentMutationMeta,
	});
}

export function useVoidPayment() {
	return useMutation({
		mutationFn: voidPayment,
		retry: false,
		meta: paymentMutationMeta,
	});
}
