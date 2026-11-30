import {
	getStorefrontCustomerRentalContractsContract,
	getStorefrontCustomerRentalDetailContract,
	StorefrontCustomerRentalParamsSchema,
} from "@repo/api-contracts";
import { createServerFn } from "@tanstack/react-start";
import {
	getRequestHeader,
	setResponseHeader,
} from "@tanstack/react-start/server";
import { z } from "zod";
import { readStorefrontCustomerSession } from "@/modules/tenant-management/auth/get-current-customer.function";
import { storefrontFunctionRequestContextMiddleware } from "@/modules/tenant-management/resolve-public-tenant-context/function-request-context.middleware";
import type { StorefrontRequestContext } from "@/modules/tenant-management/resolve-public-tenant-context/request-context.middleware";
import { getProblemDetailsStatus } from "@/shared/errors";
import { storefrontApiFetch } from "@/shared/server/storefront-transport/storefront-api-fetch.server";

const inputSchema = StorefrontCustomerRentalParamsSchema.extend({
	expectedSession: z.object({ tenantId: z.string(), customerId: z.string() }),
});

export const getCustomerRentalDetail = createServerFn({ method: "GET" })
	.middleware([storefrontFunctionRequestContextMiddleware])
	.inputValidator((data) => inputSchema.parse(data))
	.handler(({ context: { storefrontRequest }, data }) => {
		setResponseHeader("cache-control", "private, no-store");
		return readCustomerRental(
			storefrontRequest,
			getRequestHeader("cookie"),
			data,
			getStorefrontCustomerRentalDetailContract,
		);
	});

export const getCustomerRentalContracts = createServerFn({ method: "GET" })
	.middleware([storefrontFunctionRequestContextMiddleware])
	.inputValidator((data) => inputSchema.parse(data))
	.handler(({ context: { storefrontRequest }, data }) => {
		setResponseHeader("cache-control", "private, no-store");
		return readCustomerRental(
			storefrontRequest,
			getRequestHeader("cookie"),
			data,
			getStorefrontCustomerRentalContractsContract,
		);
	});

async function readCustomerRental<T>(
	storefrontRequest: StorefrontRequestContext,
	cookie: string | undefined,
	{ rentalId, expectedSession }: z.infer<typeof inputSchema>,
	contract: {
		path: (rentalId: string) => string;
		method: "GET";
		response: z.ZodType<T>;
	},
): Promise<T | null> {
	const customer = await readStorefrontCustomerSession(
		storefrontRequest,
		cookie,
	);
	if (
		customer?.tenantId !== expectedSession.tenantId ||
		customer.id !== expectedSession.customerId
	) {
		return null;
	}

	try {
		const response = await storefrontApiFetch(storefrontRequest, {
			path: contract.path(rentalId),
			method: contract.method,
			headers: cookie ? { cookie } : undefined,
		});
		return contract.response.parse(response);
	} catch (error) {
		if ([401, 403, 404].includes(getProblemDetailsStatus(error) ?? 0)) {
			return null;
		}
		throw error;
	}
}
