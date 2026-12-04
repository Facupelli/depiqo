import { cn } from "@/lib/utils";
import {
	type ConfirmedRentalScheduledPhase,
	RENTAL_SCHEDULED_PHASE_PRESENTATION,
} from "@/modules/rentals/shared/rental-order-status";
import { RENTAL_STATUS_CONFIG } from "@/modules/rentals/shared/rental-status.config";
import { useTenantTimezone } from "@/shared/timezone/operational-timezone.hooks";
import { formatOrderNumber } from "@/shared/utils/formatters";
import type { RentalDetailActions } from "../hooks/use-rental-detail-actions";
import { useRentalDetailContext } from "../rental-detail.context";
import { formatRentalDetailDateTime } from "../rental-detail.utils";
import { RentalDetailActionsMenu } from "./rental-detail-actions-menu";

export function RentalDetailHeader({
	actions,
	phase,
}: {
	actions: RentalDetailActions;
	phase: ConfirmedRentalScheduledPhase | null;
}) {
	const { rental } = useRentalDetailContext();
	const timezone = useTenantTimezone();
	const status = RENTAL_STATUS_CONFIG[rental.status];
	const schedule = phase ? RENTAL_SCHEDULED_PHASE_PRESENTATION[phase] : null;

	return (
		<header className="border-b border-neutral-200 pb-5 @5xl/rental-detail:pb-6">
			<div className="flex flex-col gap-4 @5xl/rental-detail:gap-6">
				<div className="flex min-w-0 flex-col gap-4 @sm/rental-detail:flex-row @sm/rental-detail:items-start @sm/rental-detail:justify-between">
					<div className="min-w-0">
						<div className="mb-1.5 flex min-w-0 flex-wrap items-center gap-3">
							<h1 className="min-w-0 break-all text-3xl font-bold leading-none tracking-tight">
								#{formatOrderNumber(rental.rentalNumber)}
							</h1>
							<div className="flex flex-wrap items-center gap-2">
								<RentalDetailBadge
									label={status.label}
									className={status.className}
								/>
								{schedule ? (
									<RentalDetailBadge
										label={schedule.label}
										className={schedule.badgeClassName}
									/>
								) : null}
							</div>
						</div>
						<p className="mt-2 text-sm text-neutral-400">
							Creado el {formatRentalDetailDateTime(rental.createdAt, timezone)}
						</p>
					</div>
					<div className="flex shrink-0 justify-start @sm/rental-detail:justify-end">
						<RentalDetailActionsMenu actions={actions} />
					</div>
				</div>
			</div>
		</header>
	);
}

function RentalDetailBadge({
	label,
	className,
}: {
	label: string;
	className: string;
}) {
	return (
		<span
			className={cn(
				"inline-flex items-center rounded px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase ring-1 ring-current/15",
				className,
			)}
		>
			{label}
		</span>
	);
}
