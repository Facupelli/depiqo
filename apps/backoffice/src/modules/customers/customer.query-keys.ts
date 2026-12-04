import type { GetRentalCustomersQueryDto } from "@repo/api-contracts";

export const customerKeys = {
	all: () => ["v2", "tenant-management", "rental-customers"] as const,
	pendingOnboardingCount: () =>
		[...customerKeys.all(), "pending-onboarding-count"] as const,
	lists: () => [...customerKeys.all(), "list"] as const,
	list: (query?: GetRentalCustomersQueryDto) =>
		[...customerKeys.lists(), query ?? {}] as const,
	details: () => [...customerKeys.all(), "detail"] as const,
	backofficeProfile: (customerId: string) =>
		[...customerKeys.details(), customerId, "backoffice-profile"] as const,
	profileDetail: (customerId?: string) =>
		[...customerKeys.details(), customerId, "profile"] as const,
};
