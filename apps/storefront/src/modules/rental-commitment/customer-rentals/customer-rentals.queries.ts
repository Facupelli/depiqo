import type { StorefrontCustomerRentalsViewDto } from "@repo/api-contracts";
import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { getCustomerRentalContracts } from "./customer-rental-detail.function";
import { getCustomerRentals } from "./customer-rentals.function";

export const customerRentalsKeys = {
	all: () => ["storefront", "customer-rentals"] as const,
};

export function customerRentalContractsQuery(
	tenantId: string,
	customerId: string,
	rentalId: string,
) {
	return queryOptions({
		queryKey: [
			...customerRentalsKeys.all(),
			tenantId,
			customerId,
			"contracts",
			rentalId,
		],
		queryFn: ({ signal }) =>
			getCustomerRentalContracts({
				data: { rentalId, expectedSession: { tenantId, customerId } },
				signal,
			}),
		staleTime: 0,
		gcTime: 0,
	});
}

export function customerRentalsQuery(
	tenantId: string,
	customerId: string,
	view: StorefrontCustomerRentalsViewDto,
) {
	return infiniteQueryOptions({
		queryKey: [...customerRentalsKeys.all(), tenantId, customerId, view],
		queryFn: ({ pageParam, signal }) =>
			getCustomerRentals({
				data: {
					query: { view, page: pageParam },
					expectedSession: { tenantId, customerId },
				},
				signal,
			}),
		initialPageParam: 1,
		getNextPageParam: (lastPage) =>
			lastPage && lastPage.page * lastPage.pageSize < lastPage.total
				? lastPage.page + 1
				: undefined,
		staleTime: 0,
		gcTime: 0,
	});
}
