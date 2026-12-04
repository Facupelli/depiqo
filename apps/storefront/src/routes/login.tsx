import {
	createFileRoute,
	Link,
	notFound,
	redirect,
} from "@tanstack/react-router";
import { z } from "zod";
import { CustomerAuthCard } from "@/modules/tenant-management/auth/components/customer-auth-card";
import { CustomerGoogleAction } from "@/modules/tenant-management/auth/components/customer-google-action";
import { CustomerPasswordLogin } from "@/modules/tenant-management/auth/components/customer-password-login";
import { resolveCustomerReturnTo } from "@/modules/tenant-management/auth/customer-return-to";
import { getCurrentCustomerForStorefront } from "@/modules/tenant-management/auth/get-current-customer.function";
import { getTenantBranding } from "@/modules/tenant-management/tenant-branding/tenant-branding";

export const Route = createFileRoute("/login")({
	validateSearch: z.object({ returnTo: z.unknown().optional() }),
	beforeLoad: async ({ context, search }) => {
		if (!context.tenantContext || context.tenantContext.face !== "storefront")
			throw notFound();

		const returnTo = resolveCustomerReturnTo(search.returnTo);
		const customer = await getCurrentCustomerForStorefront();
		if (customer) throw redirect({ href: returnTo, replace: true });

		return { storefrontTenant: context.tenantContext, returnTo };
	},
	component: CustomerLoginPage,
});

function CustomerLoginPage() {
	const { storefrontTenant, returnTo } = Route.useRouteContext();
	const branding = getTenantBranding(storefrontTenant.tenant);

	return (
		<CustomerAuthCard
			branding={branding}
			title="Iniciar sesión"
			description={`Accede a tu cuenta de ${branding.tenantName}.`}
			footer={
				<>
					¿No tienes una cuenta?{" "}
					<Link to="/register" search={{ returnTo }}>
						Crear cuenta
					</Link>
				</>
			}
		>
			<div className="space-y-4">
				<CustomerGoogleAction returnTo={returnTo} />
				<CustomerPasswordLogin returnTo={returnTo} />
			</div>
		</CustomerAuthCard>
	);
}
