import {
	type GetCurrentCustomerResponseDto,
	GetCurrentCustomerResponseSchema,
	getCurrentCustomerContract,
} from "@repo/api-contracts";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { getProblemDetailsStatus } from "@/shared/errors";
import { storefrontApiFetch } from "@/shared/server/storefront-transport/storefront-api-fetch.server";
import { storefrontFunctionRequestContextMiddleware } from "../resolve-public-tenant-context/function-request-context.middleware";
import type { StorefrontRequestContext } from "../resolve-public-tenant-context/request-context.middleware";

export const getCurrentCustomerForStorefront = createServerFn({
	method: "GET",
})
	.middleware([storefrontFunctionRequestContextMiddleware])
	.handler(({ context }) =>
		readStorefrontCustomerSession(
			context.storefrontRequest,
			getRequestHeader("cookie"),
		),
	);

export const readStorefrontCustomerSession = createServerOnlyFn(
	async (
		request: StorefrontRequestContext,
		cookie: string | undefined,
	): Promise<GetCurrentCustomerResponseDto | null> => {
		try {
			const customer = await storefrontApiFetch(request, {
				path: getCurrentCustomerContract.path,
				method: getCurrentCustomerContract.method,
				headers: cookie ? { cookie } : undefined,
			});
			return GetCurrentCustomerResponseSchema.parse(customer);
		} catch (error) {
			if ([401, 403].includes(getProblemDetailsStatus(error) ?? 0)) {
				return null;
			}

			throw error;
		}
	},
);
