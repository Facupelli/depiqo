import type { StorefrontCustomerRentalDto } from "@repo/api-contracts";
import { formatRentalSchedule } from "./customer-rental-dates";

type RentalTimelineProps = Pick<
	StorefrontCustomerRentalDto,
	"fulfillmentMethod" | "state"
> & {
	start: string;
	end: string;
	timezone: string;
};

export function RentalTimeline({
	fulfillmentMethod,
	state,
	start,
	end,
	timezone,
}: RentalTimelineProps) {
	const delivery = fulfillmentMethod === "DELIVERY";
	const events = [
		{ label: delivery ? "Entrega" : "Retiro", instant: start },
		{ label: delivery ? "Retiro a domicilio" : "Devolución", instant: end },
	];
	const nextEvent = state === "UPCOMING" ? 0 : state === "CURRENT" ? 1 : null;
	const now = new Date();

	return (
		<ol
			aria-label={
				state === "UPCOMING" ? "Horario de la reserva" : "Horario del alquiler"
			}
			className="bg-primary/5 p-4"
		>
			{events.map(({ label, instant }, index) => {
				const schedule = formatRentalSchedule(instant, timezone, now);
				return (
					<li
						key={label}
						data-next={index === nextEvent ? "" : undefined}
						className="group relative pl-5 not-last:pb-3 not-last:before:absolute not-last:before:top-2.5 not-last:before:-bottom-2.5 not-last:before:left-1 not-last:before:w-px not-last:before:-translate-x-1/2 not-last:before:bg-border not-last:before:content-['']"
					>
						<span
							aria-hidden="true"
							className="absolute top-1.5 left-0 size-2 rounded-full border border-muted-foreground bg-background group-data-next:border-primary group-data-next:bg-primary"
						/>
						<p className="text-sm font-medium text-muted-foreground group-data-next:text-foreground">
							{label}
						</p>
						<time
							dateTime={instant}
							className="mt-0.5 flex flex-wrap items-baseline justify-between gap-x-2 text-sm text-muted-foreground group-data-next:font-semibold group-data-next:text-foreground"
						>
							<span>{schedule.date}</span>{" "}
							<span className="shrink-0 tabular-nums">{schedule.time}</span>
						</time>
					</li>
				);
			})}
		</ol>
	);
}
