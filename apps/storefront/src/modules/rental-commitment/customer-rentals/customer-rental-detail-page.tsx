import type { GetStorefrontCustomerRentalDetailResponseDto } from "@repo/api-contracts";
import { Badge } from "@repo/ui/components/badge";
import { buttonVariants } from "@repo/ui/components/button";
import { Link } from "@tanstack/react-router";
import {
	ArrowLeft,
	CalendarClock,
	ChevronDown,
	MapPin,
	Package,
	ReceiptText,
} from "lucide-react";
import { formatExactCurrencyRate } from "@/shared/utils/price.utils";
import { CustomerRentalContractSection } from "./customer-rental-contract-section";
import { formatRentalHistoryPeriod } from "./customer-rental-dates";
import { RentalDetailSection } from "./rental-detail-section";
import { RentalTimeline } from "./rental-timeline";

type RentalDetail = GetStorefrontCustomerRentalDetailResponseDto;

const statusLabels = {
	UPCOMING: "Próximo",
	CURRENT: "En curso",
	PAST: "Terminó el plazo del alquiler",
	COMPLETED: "Completado",
	CANCELLED: "Cancelado",
} satisfies Record<RentalDetail["state"], string>;

export function CustomerRentalDetailPage({
	rental,
	tenantId,
	customerId,
}: {
	rental: RentalDetail;
	tenantId: string;
	customerId: string;
}) {
	const history = rental.state !== "UPCOMING" && rental.state !== "CURRENT";
	return (
		<main className="min-h-svh bg-muted/40 px-4 py-4 sm:px-6 sm:py-6">
			<div className="mx-auto max-w-5xl space-y-6">
				<header className="space-y-3">
					<Link
						to="/my-rentals"
						search={history ? { view: "history" } : {}}
						className={buttonVariants({
							variant: "ghost",
							size: "sm",
							className: "-ml-2 min-h-11 gap-2 text-muted-foreground",
						})}
					>
						<ArrowLeft aria-hidden="true" className="size-4" />
						{history ? "Historial de alquileres" : "Mis alquileres"}
					</Link>
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-x-3 gap-y-2">
							<h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
								{rental.state === "UPCOMING" ? "Reserva" : "Alquiler"} #
								{rental.rentalNumber}
							</h1>
							<Badge
								variant={
									rental.state === "CANCELLED"
										? "destructive"
										: history
											? "outline"
											: "secondary"
								}
							>
								{statusLabels[rental.state]}
							</Badge>
						</div>
						<p className="text-sm text-muted-foreground sm:text-base">
							{formatRentalHistoryPeriod(
								rental.pickupAt,
								rental.returnAt,
								rental.branch.timezone,
							)}
						</p>
					</div>
				</header>
				<div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-6">
					<div className="grid min-w-0 gap-4 lg:gap-6">
						<ScheduleSection rental={rental} />
						<EquipmentSection
							selections={rental.selections}
							accessories={rental.accessories}
						/>
					</div>
					<div className="grid min-w-0 gap-4 lg:gap-6">
						<PriceSection pricing={rental.pricing} />
						{rental.state !== "CANCELLED" && (
							<CustomerRentalContractSection
								rentalId={rental.id}
								tenantId={tenantId}
								customerId={customerId}
								timezone={rental.branch.timezone}
							/>
						)}
					</div>
				</div>
			</div>
		</main>
	);
}

function ScheduleSection({ rental }: { rental: RentalDetail }) {
	const delivery = rental.fulfillmentMethod === "DELIVERY";
	return (
		<RentalDetailSection title="Horarios y ubicación" icon={CalendarClock}>
			<div className="overflow-hidden rounded-lg border">
				<RentalTimeline
					fulfillmentMethod={rental.fulfillmentMethod}
					state={rental.state}
					start={rental.schedule.start}
					end={rental.schedule.end}
					timezone={rental.branch.timezone}
				/>
				<div className="flex items-start gap-2 border-t p-4 text-sm">
					<MapPin
						aria-hidden="true"
						className="mt-0.5 size-4 shrink-0 text-muted-foreground"
					/>
					<div className="min-w-0 space-y-1 wrap-break-word">
						<p className="font-medium">
							{delivery ? "Envío a domicilio" : rental.branch.name}
						</p>
						<p className="text-muted-foreground">
							{rental.schedule.address ??
								(delivery
									? "Consulta con el negocio para confirmar la dirección de entrega."
									: "Consulta con la sucursal para confirmar la dirección de retiro.")}
						</p>
					</div>
				</div>
			</div>
		</RentalDetailSection>
	);
}

function EquipmentSection({
	selections,
	accessories,
}: Pick<RentalDetail, "selections" | "accessories">) {
	return (
		<RentalDetailSection title="Equipamiento" icon={Package}>
			{selections.length > 0 ? (
				<ul className="divide-y overflow-hidden rounded-lg border">
					{selections.map((selection) => (
						<li key={selection.id}>
							{selection.components === null ? (
								<div className="p-3">
									<EquipmentRow
										name={selection.name}
										quantity={selection.quantity}
									/>
								</div>
							) : (
								<details className="group">
									<summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-md p-3 hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
										<EquipmentRow
											name={selection.name}
											quantity={selection.quantity}
										/>
										<ChevronDown
											aria-hidden="true"
											className="size-4 shrink-0 text-muted-foreground group-open:rotate-180"
										/>
									</summary>
									<div className="space-y-2 border-t bg-muted/30 p-3 text-sm text-muted-foreground">
										<p className="font-medium text-foreground">
											Contenido del combo
										</p>
										{selection.components.length ? (
											<ul className="space-y-2">
												{selection.components.map((component) => (
													<li key={component.id}>
														<EquipmentRow
															name={component.name}
															quantity={component.quantity}
														/>
													</li>
												))}
											</ul>
										) : (
											<p>No podemos mostrar qué incluye este combo.</p>
										)}
									</div>
								</details>
							)}
						</li>
					))}
				</ul>
			) : (
				<p className="text-sm text-muted-foreground">
					No podemos mostrar los equipos de este alquiler.
				</p>
			)}
			{accessories.length > 0 && (
				<div className="mt-4 space-y-2">
					<h3 className="text-sm font-medium">Accesorios</h3>
					<ul className="divide-y rounded-lg border">
						{accessories.map((accessory) => (
							<li key={accessory.id} className="p-3">
								<EquipmentRow
									name={accessory.name}
									quantity={accessory.quantity}
								/>
							</li>
						))}
					</ul>
				</div>
			)}
		</RentalDetailSection>
	);
}

function EquipmentRow({ name, quantity }: { name: string; quantity: number }) {
	return (
		<span className="flex min-w-0 flex-1 items-baseline justify-between gap-3 text-sm">
			<span className="wrap-break-word font-medium">{name}</span>
			<span className="shrink-0 text-muted-foreground tabular-nums">
				<span className="sr-only">Cantidad: </span>
				<span aria-hidden="true">×</span>
				{quantity}
			</span>
		</span>
	);
}

function PriceSection({ pricing }: Pick<RentalDetail, "pricing">) {
	return (
		<RentalDetailSection title="Resumen del precio" icon={ReceiptText}>
			{pricing ? (
				<PriceBreakdown pricing={pricing} />
			) : (
				<p className="text-sm text-muted-foreground">
					Consulta con el negocio para confirmar el precio de este alquiler.
				</p>
			)}
		</RentalDetailSection>
	);
}

function PriceBreakdown({
	pricing,
}: {
	pricing: NonNullable<RentalDetail["pricing"]>;
}) {
	const money = (amount: string) => {
		const [integer, fraction = ""] = amount.split(".");
		return formatExactCurrencyRate(
			`${integer}.${fraction.replace(/0+$/, "").padEnd(2, "0")}`,
			pricing.currency,
			"es-AR",
		);
	};

	return (
		<dl className="space-y-2.5 text-sm">
			<PriceRow
				label="Subtotal de equipamiento"
				value={money(pricing.subtotal)}
			/>
			{Number(pricing.discount) > 0 && (
				<PriceRow label="Descuentos" value={`−${money(pricing.discount)}`} />
			)}
			{pricing.adjustment && (
				<PriceRow
					label="Ajuste de precio"
					value={`${pricing.adjustment.direction === "DECREASE" ? "−" : "+"}${money(pricing.adjustment.amount)}`}
				/>
			)}
			{pricing.insurance !== null && (
				<PriceRow label="Seguro" value={money(pricing.insurance)} />
			)}
			{pricing.delivery !== null && (
				<PriceRow
					label="Entrega y retiro a domicilio"
					value={money(pricing.delivery)}
				/>
			)}
			<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-t pt-3 font-semibold">
				<dt>Total acordado</dt>
				<dd className="text-base tabular-nums">{money(pricing.total)}</dd>
			</div>
		</dl>
	);
}

function PriceRow({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
			<dt className="text-muted-foreground">{label}</dt>
			<dd className="tabular-nums">{value}</dd>
		</div>
	);
}
