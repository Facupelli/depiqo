import type { GetRentalsStatusDto } from "@repo/api-contracts";
import type { Dayjs } from "dayjs";

export const RENTAL_ORDER_STATUS_OPTIONS = [
	"DRAFT",
	"PENDING",
	"CONFIRMED",
	"CANCELLED",
	"COMPLETED",
] as const satisfies readonly GetRentalsStatusDto[];

export type RentalOrderEffectiveStatus =
	| GetRentalsStatusDto
	| "IN_PROGRESS"
	| "FINISHED";

export type ConfirmedRentalScheduledPhase =
	| "UPCOMING"
	| "IN_PROGRESS"
	| "FINISHED";

export type RentalOrderStatusPresentation = {
	status: RentalOrderEffectiveStatus;
	label: string;
	badgeClassName: string;
	calendarEventClassName: string;
	dotClassName: string;
	headingClassName: string;
	legendDotClassName: string;
};

export const RENTAL_ORDER_STATUS_PRESENTATION: Record<
	RentalOrderEffectiveStatus,
	RentalOrderStatusPresentation
> = {
	DRAFT: {
		status: "DRAFT",
		label: "Borrador",
		badgeClassName: "bg-stone-100 text-stone-700 ring-1 ring-stone-300",
		calendarEventClassName: "orders-calendar-event--draft",
		dotClassName: "bg-stone-500",
		headingClassName: "text-stone-700",
		legendDotClassName: "bg-stone-500",
	},
	PENDING: {
		status: "PENDING",
		label: "Pendiente Revisión",
		badgeClassName: "bg-orange-100 text-orange-800 ring-1 ring-orange-300",
		calendarEventClassName: "orders-calendar-event--pending",
		dotClassName: "bg-orange-500",
		headingClassName: "text-orange-800",
		legendDotClassName: "bg-orange-500",
	},
	CONFIRMED: {
		status: "CONFIRMED",
		label: "Confirmado",
		badgeClassName: "bg-blue-100 text-blue-800 ring-1 ring-blue-300",
		calendarEventClassName: "orders-calendar-event--confirmed",
		dotClassName: "bg-blue-500",
		headingClassName: "text-blue-800",
		legendDotClassName: "bg-blue-500",
	},
	IN_PROGRESS: {
		status: "IN_PROGRESS",
		label: "En curso",
		badgeClassName: "bg-violet-100 text-violet-800 ring-1 ring-violet-300",
		calendarEventClassName: "orders-calendar-event--in-progress",
		dotClassName: "bg-violet-500",
		headingClassName: "text-violet-800",
		legendDotClassName: "bg-violet-500",
	},
	FINISHED: {
		status: "FINISHED",
		label: "Terminado",
		badgeClassName: "bg-teal-100 text-teal-800 ring-1 ring-teal-300",
		calendarEventClassName: "orders-calendar-event--finished",
		dotClassName: "bg-teal-500",
		headingClassName: "text-teal-800",
		legendDotClassName: "bg-teal-500",
	},
	COMPLETED: {
		status: "COMPLETED",
		label: "Completado",
		badgeClassName: "bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300",
		calendarEventClassName: "orders-calendar-event--completed",
		dotClassName: "bg-emerald-500",
		headingClassName: "text-emerald-800",
		legendDotClassName: "bg-emerald-500",
	},
	CANCELLED: {
		status: "CANCELLED",
		label: "Cancelado",
		badgeClassName: "bg-red-100 text-red-700 ring-1 ring-red-300",
		calendarEventClassName: "orders-calendar-event--cancelled",
		dotClassName: "bg-red-500",
		headingClassName: "text-red-700",
		legendDotClassName: "bg-red-500",
	},
};

export const RENTAL_SCHEDULED_PHASE_PRESENTATION = {
	UPCOMING: {
		label: "Programado",
		badgeClassName: "bg-muted text-muted-foreground",
	},
	IN_PROGRESS: {
		label: "En curso",
		badgeClassName: RENTAL_ORDER_STATUS_PRESENTATION.IN_PROGRESS.badgeClassName,
	},
	FINISHED: {
		label: "Finalizado",
		badgeClassName: "bg-muted text-muted-foreground",
	},
} satisfies Record<
	ConfirmedRentalScheduledPhase,
	Pick<RentalOrderStatusPresentation, "label" | "badgeClassName">
>;

const RENTAL_ORDER_LEGEND_STATUSES = [
	"DRAFT",
	"CONFIRMED",
	"IN_PROGRESS",
	"FINISHED",
] as const satisfies readonly RentalOrderEffectiveStatus[];

export const RENTAL_ORDER_STATUS_LEGEND_ITEMS =
	RENTAL_ORDER_LEGEND_STATUSES.map((status) => ({
		label: RENTAL_ORDER_STATUS_PRESENTATION[status].label,
		colorClass: RENTAL_ORDER_STATUS_PRESENTATION[status].legendDotClassName,
	}));

export function getRentalOrderStatusPresentation(
	rental: Pick<RentalOrderPeriodAware, "status" | "pickupAt" | "returnAt">,
	referenceDate: Dayjs,
): RentalOrderStatusPresentation {
	return RENTAL_ORDER_STATUS_PRESENTATION[
		getRentalOrderEffectiveStatus(rental, referenceDate)
	];
}

export function getRentalOrderStatusLabel(status: GetRentalsStatusDto): string {
	return RENTAL_ORDER_STATUS_PRESENTATION[status].label;
}

type RentalOrderPeriodAware = {
	status: GetRentalsStatusDto;
	pickupAt: Dayjs;
	returnAt: Dayjs;
};

function getRentalOrderEffectiveStatus(
	rental: RentalOrderPeriodAware,
	referenceDate: Dayjs,
): RentalOrderEffectiveStatus {
	const phase = getConfirmedRentalScheduledPhase(
		rental.status,
		rental.pickupAt,
		rental.returnAt,
		referenceDate,
	);
	return phase === "IN_PROGRESS" || phase === "FINISHED"
		? phase
		: rental.status;
}

export function getConfirmedRentalScheduledPhase(
	status: GetRentalsStatusDto,
	start: Dayjs,
	end: Dayjs,
	now: Dayjs,
): ConfirmedRentalScheduledPhase | null {
	if (status !== "CONFIRMED") return null;
	if (!now.isBefore(end)) return "FINISHED";
	return now.isBefore(start) ? "UPCOMING" : "IN_PROGRESS";
}
