import {
	GetPendingCustomerOnboardingCountResponseSchema,
	getPendingCustomerOnboardingCountContract,
} from "@repo/api-contracts";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api/api-fetch";
import { customerKeys } from "../customer.query-keys";

export function usePendingCustomerOnboardingCount(enabled: boolean) {
	return useQuery({
		queryKey: customerKeys.pendingOnboardingCount(),
		queryFn: async () => {
			const { path, method } = getPendingCustomerOnboardingCountContract;
			const response = await apiFetch(path, { method });
			return GetPendingCustomerOnboardingCountResponseSchema.parse(response)
				.count;
		},
		enabled,
		staleTime: Infinity,
		refetchOnMount: false,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: false,
		retryOnMount: false,
	});
}
