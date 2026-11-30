import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";
import { CustomerRentalsPage } from "@/modules/rental-commitment/customer-rentals/customer-rentals-page";
import { requireStorefrontCustomerSession } from "@/modules/tenant-management/auth/customer-session.policy";

const searchSchema = z.object({
	view: z.literal("history").optional().catch(undefined),
});

export const Route = createFileRoute("/my-rentals")({
	validateSearch: searchSchema,
	beforeLoad: async ({ context, location }) => {
		if (context.tenantContext?.face !== "storefront") throw notFound();
		const customer = await requireStorefrontCustomerSession(location.href);
		return { customer };
	},
	headers: () => ({ "cache-control": "private, no-store" }),
	head: ({ match }) => ({
		meta: [
			{
				title:
					match.search.view === "history"
						? "Historial de alquileres"
						: "Mis alquileres",
			},
			{ name: "robots", content: "noindex" },
		],
	}),
	component: CustomerRentalsRoute,
});

function CustomerRentalsRoute() {
	const { customer } = Route.useRouteContext();
	const { view } = Route.useSearch();
	return (
		<CustomerRentalsPage
			tenantId={customer.tenantId}
			customerId={customer.id}
			view={view === "history" ? "HISTORY" : "CURRENT_AND_UPCOMING"}
		/>
	);
}
