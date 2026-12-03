import {
	TenantPermission,
	type TenantPermission as TenantPermissionId,
} from "@repo/api-contracts";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@repo/ui/components/breadcrumb";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { can } from "@/auth/permissions";
import dayjs from "@/lib/dates/dayjs";
import { getConfirmedRentalScheduledPhase } from "@/modules/rentals/shared/rental-order-status";
import { formatOrderNumber } from "@/shared/utils/formatters";
import { RentalActivityLog } from "./components/rental-activity-log";
import { RentalDetailHeader } from "./components/rental-detail-header";
import { RentalEquipmentSection } from "./components/rental-equipment-section";
import { RentalOperationalSummary } from "./components/rental-operational-summary";
import { RentalSidebarCards } from "./components/rental-sidebar-cards";
import { rentalCustomerQueries } from "./customer-summary/rental-customer-summary.queries";
import { useRentalContractSigningSummary } from "./documents/signing/rental-contract-signing.queries";
import { useRentalDetailActions } from "./hooks/use-rental-detail-actions";
import {
	RentalDetailProvider,
	useRentalDetailContext,
} from "./rental-detail.context";
import { rentalDetailViewQueries } from "./rental-detail.queries";

type RentalDetailPageProps = {
	orderId: string;
	permissions: readonly TenantPermissionId[];
};

export function RentalDetailPage({
	orderId,
	permissions,
}: RentalDetailPageProps) {
	const { data: rental } = useSuspenseQuery(
		rentalDetailViewQueries.detail(orderId),
	);
	const {
		data: customerSummary = null,
		isLoading: isCustomerSummaryLoading,
		isError: isCustomerSummaryError,
	} = useQuery(rentalCustomerQueries.summary(rental.customerId ?? undefined));
	const {
		data: contractSigningSummary = null,
		isLoading: isContractSigningSummaryLoading,
		isError: isContractSigningSummaryError,
	} = useRentalContractSigningSummary(rental.id, {
		enabled: can(permissions, TenantPermission.ContractsRead),
	});

	return (
		<div className="@container/rental-detail text-neutral-950">
			<Breadcrumb className="pb-4">
				<BreadcrumbList>
					<BreadcrumbItem>
						<BreadcrumbLink
							render={<Link to="/dashboard/orders">Alquileres</Link>}
						/>
					</BreadcrumbItem>
					<BreadcrumbSeparator className="hidden @5xl/rental-detail:block" />
					<BreadcrumbItem className="hidden min-w-0 @5xl/rental-detail:block">
						<BreadcrumbPage className="break-all">
							{formatOrderNumber(rental.rentalNumber)}
						</BreadcrumbPage>
					</BreadcrumbItem>
				</BreadcrumbList>
			</Breadcrumb>

			<RentalDetailProvider
				rental={rental}
				permissions={permissions}
				customerSummary={customerSummary}
				isCustomerSummaryLoading={isCustomerSummaryLoading}
				isCustomerSummaryError={isCustomerSummaryError}
				contractSigningSummary={contractSigningSummary}
				isContractSigningSummaryLoading={isContractSigningSummaryLoading}
				isContractSigningSummaryError={isContractSigningSummaryError}
			>
				<RentalDetailContent />
			</RentalDetailProvider>
		</div>
	);
}

function RentalDetailContent() {
	const { rental } = useRentalDetailContext();
	const actions = useRentalDetailActions();
	const [now] = useState(() => dayjs());
	const phase = getConfirmedRentalScheduledPhase(
		rental.status,
		dayjs.utc(rental.period.start),
		dayjs.utc(rental.period.end),
		now,
	);

	return (
		<>
			<RentalDetailHeader actions={actions} phase={phase} />
			<RentalOperationalSummary />
			<div className="grid gap-6 pt-6 pb-8 @5xl/rental-detail:grid-cols-[minmax(0,1fr)_360px] @5xl/rental-detail:gap-8 @5xl/rental-detail:py-10">
				<RentalEquipmentSection phase={phase} />
				<div className="min-w-0 @5xl/rental-detail:col-start-2 @5xl/rental-detail:row-span-2 @5xl/rental-detail:row-start-1">
					<RentalSidebarCards periodEditAction={actions.periodEditAction} />
				</div>
				<RentalActivityLog />
			</div>
		</>
	);
}
