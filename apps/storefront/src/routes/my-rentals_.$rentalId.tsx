import { StorefrontCustomerRentalParamsSchema } from "@repo/api-contracts";
import { buttonVariants } from "@repo/ui/components/button";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { getCustomerRentalDetail } from "@/modules/rental-commitment/customer-rentals/customer-rental-detail.function";
import { CustomerRentalDetailPage } from "@/modules/rental-commitment/customer-rentals/customer-rental-detail-page";
import { requireStorefrontCustomerSession } from "@/modules/tenant-management/auth/customer-session.policy";

export const Route = createFileRoute("/my-rentals_/$rentalId")({
	beforeLoad: async ({ context, location, params }) => {
		if (context.tenantContext?.face !== "storefront") {
			throw notFound({ routeId: "__root__" });
		}
		if (!StorefrontCustomerRentalParamsSchema.safeParse(params).success) {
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
					? `${loaderData.state === "UPCOMING" ? "Reserva" : "Alquiler"} #${loaderData.rentalNumber}`
					: "Detalle del alquiler",
			},
			{ name: "robots", content: "noindex" },
		],
	}),
	component: CustomerRentalDetailRoute,
	notFoundComponent: RentalNotFound,
});

function RentalNotFound() {
	return (
		<main className="min-h-svh bg-muted/40 p-4">
			<section className="mx-auto max-w-2xl space-y-4 rounded-xl border bg-background p-6 text-center">
				<h1 className="text-2xl font-bold">No encontramos este alquiler</h1>
				<Link
					to="/my-rentals"
					className={buttonVariants({
						variant: "outline",
						className: "min-h-11",
					})}
				>
					Volver a Mis alquileres
				</Link>
			</section>
		</main>
	);
}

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
