import { StorefrontCustomerRentalParamsSchema } from "@repo/api-contracts";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { getCustomerRentalDetail } from "@/modules/rental-commitment/customer-rentals/customer-rental-detail.function";
import { CustomerRentalDetailPage } from "@/modules/rental-commitment/customer-rentals/customer-rental-detail-page";
import { requireStorefrontCustomerSession } from "@/modules/tenant-management/auth/customer-session.policy";

export const Route = createFileRoute("/my-rentals_/$rentalId")({
	beforeLoad: async ({ context, location, params }) => {
		if (
			context.tenantContext?.face !== "storefront" ||
			!StorefrontCustomerRentalParamsSchema.safeParse(params).success
		) {
			throw notFound();
		}
		const customer = await requireStorefrontCustomerSession(location.href);
		return { customer };
	},
	loader: async ({
		abortController,
		context: { customer },
		params: { rentalId },
	}) => {
		const rental = await getCustomerRentalDetail({
			data: {
				rentalId,
				expectedSession: {
					tenantId: customer.tenantId,
					customerId: customer.id,
				},
			},
			signal: abortController.signal,
		});
		if (!rental) throw notFound();
		return rental;
	},
	gcTime: 0,
	preloadGcTime: 0,
	headers: () => ({ "cache-control": "private, no-store" }),
	head: ({ loaderData }) => ({
		meta: [
			{
				title: loaderData
					? `Alquiler #${loaderData.rentalNumber}`
					: "Detalle del alquiler",
			},
			{ name: "robots", content: "noindex" },
		],
	}),
	component: CustomerRentalDetailRoute,
});

function CustomerRentalDetailRoute() {
	const { customer } = Route.useRouteContext();
	const rental = Route.useLoaderData();
	return (
		<CustomerRentalDetailPage
			rental={rental}
			tenantId={customer.tenantId}
			customerId={customer.id}
		/>
	);
}
