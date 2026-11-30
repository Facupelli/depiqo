import { createFileRoute } from "@tanstack/react-router";
import { serveCustomerRentalSignedPdf } from "@/modules/rental-commitment/customer-rentals/customer-rental-signed-pdf.server";

export const Route = createFileRoute(
	"/api/customer-rental-contracts/$rentalId/$versionId",
)({
	server: {
		handlers: {
			GET: ({ request, context, params }) =>
				serveCustomerRentalSignedPdf(
					request,
					context.storefrontRequest,
					params,
				),
		},
	},
});
