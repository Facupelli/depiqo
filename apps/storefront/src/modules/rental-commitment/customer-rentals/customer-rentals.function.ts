import { getStorefrontCustomerRentalsContract } from "@repo/api-contracts";
import { createServerFn } from "@tanstack/react-start";
import {
	getRequestHeader,
	setResponseHeader,
} from "@tanstack/react-start/server";
import { z } from "zod";
import { readStorefrontCustomerSession } from "@/modules/tenant-management/auth/get-current-customer.function";
import { storefrontFunctionRequestContextMiddleware } from "@/modules/tenant-management/resolve-public-tenant-context/function-request-context.middleware";
import { getProblemDetailsStatus } from "@/shared/errors";
import { storefrontApiFetch } from "@/shared/server/storefront-transport/storefront-api-fetch.server";

const contract = getStorefrontCustomerRentalsContract;
const inputSchema = z.object({
	query: contract.query,
	expectedSession: z.object({ tenantId: z.string(), customerId: z.string() }),
});

export const getCustomerRentals = createServerFn({ method: "GET" })
	.middleware([storefrontFunctionRequestContextMiddleware])
	.inputValidator((data) => inputSchema.parse(data))
	.handler(async ({ context: { storefrontRequest }, data }) => {
		setResponseHeader("cache-control", "private, no-store");
		const cookie = getRequestHeader("cookie");
		const customer = await readStorefrontCustomerSession(
			storefrontRequest,
			cookie,
		);
		if (
			!customer ||
			customer.tenantId !== data.expectedSession.tenantId ||
			customer.id !== data.expectedSession.customerId
		) {
			return null;
		}

		try {
			const response = await storefrontApiFetch(storefrontRequest, {
				path: contract.path,
				method: contract.method,
				query: data.query,
				headers: cookie ? { cookie } : undefined,
			});
			return contract.response.parse(response);
		} catch (error) {
			if ([401, 403].includes(getProblemDetailsStatus(error) ?? 0)) {
				return null;
			}
			throw error;
		}
	});
