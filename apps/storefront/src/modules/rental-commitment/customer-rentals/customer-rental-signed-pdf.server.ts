import { getStorefrontCustomerRentalSignedPdfContract } from "@repo/api-contracts";
import type { StorefrontRequestContext } from "@/modules/tenant-management/resolve-public-tenant-context/request-context.middleware";
import { getProblemDetailsStatus } from "@/shared/errors";
import { storefrontApiResponse } from "@/shared/server/storefront-transport/storefront-api-fetch.server";

const contract = getStorefrontCustomerRentalSignedPdfContract;
const privateHeaders = {
	"cache-control": "private, no-store",
	"x-content-type-options": "nosniff",
	"x-robots-tag": "noindex",
};

export async function serveCustomerRentalSignedPdf(
	request: Request,
	storefrontRequest: StorefrontRequestContext,
	params: unknown,
): Promise<Response> {
	const pathParams = contract.params.safeParse(params);
	const query = contract.query.safeParse({
		disposition:
			new URL(request.url).searchParams.get("disposition") ?? undefined,
	});
	if (!pathParams.success || !query.success) return notFound();

	const cookie = request.headers.get("cookie");
	if (!cookie) return notFound();

	try {
		const { rentalId, versionId } = pathParams.data;
		const { disposition } = query.data;
		const response = await storefrontApiResponse(storefrontRequest, {
			path: contract.path(rentalId, versionId),
			method: contract.method,
			query: query.data,
			headers: { cookie },
			redirect: "manual",
			signal: request.signal,
		});
		if (
			response.status !== 200 ||
			!response.body ||
			response.headers.get("content-type") !== "application/pdf"
		) {
			await response.body?.cancel();
			return unavailable();
		}
		return new Response(response.body, {
			headers: {
				...privateHeaders,
				"content-type": "application/pdf",
				"content-disposition": `${disposition}; filename="contrato-alquiler.pdf"`,
			},
		});
	} catch (error) {
		const status = getProblemDetailsStatus(error);
		if (status === 401 || status === 403 || status === 404) return notFound();
		return unavailable();
	}
}

function notFound() {
	return new Response("No encontramos el contrato.", {
		status: 404,
		headers: privateHeaders,
	});
}

function unavailable() {
	return new Response("No pudimos cargar el contrato.", {
		status: 502,
		headers: privateHeaders,
	});
}
