import type {
	StorefrontCustomerRentalDto,
	StorefrontCustomerRentalsViewDto,
} from "@repo/api-contracts";
import { Button, buttonVariants } from "@repo/ui/components/button";
import { Skeleton } from "@repo/ui/components/skeleton";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Link, useLocation } from "@tanstack/react-router";
import {
	ArrowLeft,
	ChevronRight,
	History,
	MapPin,
	Package,
} from "lucide-react";
import { useId } from "react";
import {
	formatRentalHistoryPeriod,
	formatRentalSchedule,
} from "./customer-rental-dates";
import { customerRentalsQuery } from "./customer-rentals.queries";
import { RentalTimeline } from "./rental-timeline";

export function CustomerRentalsPage({
	tenantId,
	customerId,
	view,
}: {
	tenantId: string;
	customerId: string;
	view: StorefrontCustomerRentalsViewDto;
}) {
	const history = view === "HISTORY";

	return (
		<main className="min-h-svh bg-muted/40 p-4">
			<div className="mx-auto max-w-2xl space-y-6">
				<header className="flex flex-col items-start gap-4">
					<Link
						to={history ? "/my-rentals" : "/rental"}
						className={buttonVariants({
							variant: "ghost",
							size: "sm",
							className: "-ml-2 gap-2 text-muted-foreground",
						})}
					>
						<ArrowLeft aria-hidden="true" className="size-4" />
						{history ? "Mis alquileres" : "Volver al catálogo"}
					</Link>
					<div className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-1">
						<h1 className="text-2xl font-bold tracking-tight">
							{history ? "Historial de alquileres" : "Mis alquileres"}
						</h1>
						{!history && (
							<Link
								to="/my-rentals"
								search={{ view: "history" }}
								className={buttonVariants({
									variant: "ghost",
									size: "sm",
									className: "gap-2 text-muted-foreground",
								})}
							>
								<History aria-hidden="true" className="size-4" /> Historial
							</Link>
						)}
					</div>
				</header>
				<RentalsList tenantId={tenantId} customerId={customerId} view={view} />
			</div>
		</main>
	);
}

function RentalsList({
	tenantId,
	customerId,
	view,
}: {
	tenantId: string;
	customerId: string;
	view: StorefrontCustomerRentalsViewDto;
}) {
	const location = useLocation();
	const query = useInfiniteQuery({
		...customerRentalsQuery(tenantId, customerId, view),
		enabled: typeof window !== "undefined",
	});
	const history = view === "HISTORY";

	if (query.data?.pages.some((page) => page === null)) {
		return (
			<ListMessage
				title="Vuelve a iniciar sesión"
				description="Así podrás volver a ver tus alquileres."
			>
				<Link
					to="/login"
					search={{ returnTo: location.href }}
					className={buttonVariants({
						variant: "outline",
						className: "mt-4 min-h-11",
					})}
				>
					Iniciar sesión
				</Link>
			</ListMessage>
		);
	}

	if (!query.data && query.isPending) {
		return (
			<div className="space-y-3">
				<output className="sr-only">Cargando alquileres</output>
				<Skeleton className={history ? "h-36 rounded-xl" : "h-56 rounded-xl"} />
			</div>
		);
	}

	if (
		!query.data ||
		(query.isError && !query.data.pages.some((page) => page?.data.length))
	) {
		return (
			<ListMessage
				title="No pudimos cargar tus alquileres"
				description="Inténtalo de nuevo en unos instantes."
			>
				<Button
					variant="outline"
					className="mt-4 min-h-11"
					onClick={() => void query.refetch()}
					disabled={query.isFetching}
				>
					Reintentar
				</Button>
			</ListMessage>
		);
	}

	const rentals = Array.from(
		new Map(
			query.data.pages
				.flatMap((page) => page?.data ?? [])
				.map((rental) => [rental.id, rental]),
		).values(),
	);

	if (rentals.length === 0) {
		return (
			<ListMessage
				title={
					history
						? "Aún no tienes historial de alquileres"
						: "No tienes reservas activas"
				}
				description={
					history
						? "Aquí podrás consultar tus alquileres anteriores."
						: "Tus próximas reservas aparecerán aquí."
				}
			>
				{!history && (
					<Link
						to="/rental"
						className={buttonVariants({
							variant: "outline",
							className: "mt-4 min-h-11",
						})}
					>
						Explorar catálogo
					</Link>
				)}
			</ListMessage>
		);
	}

	return (
		<div className="space-y-6">
			{history ? (
				<CompactRentals rentals={rentals} history />
			) : (
				<HomeRentals rentals={rentals} />
			)}
			{query.isRefetchError && !query.isFetchNextPageError && (
				<div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background p-4 text-sm">
					<output>No pudimos actualizar tus alquileres.</output>
					<Button
						variant="outline"
						className="min-h-11"
						onClick={() => void query.refetch()}
						disabled={query.isFetching}
					>
						Reintentar
					</Button>
				</div>
			)}
			{query.hasNextPage && (
				<div className="space-y-2 text-center">
					{query.isFetchNextPageError && (
						<output className="block text-sm text-destructive">
							No pudimos cargar más alquileres.
						</output>
					)}
					<Button
						variant="outline"
						className="min-h-11 w-full sm:w-auto"
						onClick={() => void query.fetchNextPage()}
						disabled={query.isFetching}
					>
						{query.isFetchingNextPage
							? "Cargando…"
							: query.isFetchNextPageError
								? "Reintentar"
								: "Ver más alquileres"}
					</Button>
				</div>
			)}
		</div>
	);
}

function HomeRentals({ rentals }: { rentals: StorefrontCustomerRentalDto[] }) {
	const currentId = useId();
	const nextId = useId();
	const laterId = useId();
	const current = rentals.filter((rental) => rental.state === "CURRENT");
	const [next, ...later] = rentals.filter(
		(rental) => rental.state === "UPCOMING",
	);

	return (
		<div className="space-y-6">
			{current.length > 0 && (
				<section aria-labelledby={currentId} className="space-y-3">
					<h2 id={currentId} className="text-lg font-semibold">
						{current.length === 1 ? "Alquiler actual" : "Alquileres actuales"}
					</h2>
					{current.map((rental) => (
						<FeaturedRental key={rental.id} rental={rental} />
					))}
				</section>
			)}
			{next && (
				<section aria-labelledby={nextId} className="space-y-3">
					<h2 id={nextId} className="text-lg font-semibold">
						Próxima reserva
					</h2>
					<FeaturedRental rental={next} />
				</section>
			)}
			{later.length > 0 && (
				<section aria-labelledby={laterId} className="space-y-3">
					<h2 id={laterId} className="text-lg font-semibold">
						Más adelante
					</h2>
					<CompactRentals rentals={later} />
				</section>
			)}
		</div>
	);
}

function FeaturedRental({ rental }: { rental: StorefrontCustomerRentalDto }) {
	const delivery = rental.fulfillmentMethod === "DELIVERY";

	return (
		<Link
			to="/my-rentals/$rentalId"
			params={{ rentalId: rental.id }}
			className="block overflow-hidden rounded-xl border bg-background transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
		>
			<RentalTimeline
				fulfillmentMethod={rental.fulfillmentMethod}
				state={rental.state}
				start={rental.pickupAt}
				end={rental.returnAt}
				timezone={rental.branch.timezone}
			/>
			<div className="space-y-2 border-t p-4">
				<div className="flex items-center justify-between gap-2 text-sm font-medium text-muted-foreground">
					<p>
						{rental.state === "UPCOMING" ? "Reserva" : "Alquiler"} #
						{rental.rentalNumber}
					</p>
					<ChevronRight aria-hidden="true" className="size-4 shrink-0" />
				</div>
				<RentalProducts rental={rental} />
				<p className="flex items-start gap-2 text-sm text-muted-foreground">
					<MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
					<span className="min-w-0 wrap-break-word">
						{delivery ? "Envío a domicilio" : rental.branch.name}
					</span>
				</p>
			</div>
		</Link>
	);
}

const historyLabels: Partial<
	Record<StorefrontCustomerRentalDto["state"], string>
> = {
	PAST: "Terminó el plazo del alquiler",
	COMPLETED: "Completado",
	CANCELLED: "Cancelado",
};

function CompactRentals({
	rentals,
	history = false,
}: {
	rentals: StorefrontCustomerRentalDto[];
	history?: boolean;
}) {
	return (
		<ul className="divide-y overflow-hidden rounded-xl border bg-background">
			{rentals.map((rental) => (
				<li key={rental.id} className="min-w-0">
					<Link
						to="/my-rentals/$rentalId"
						params={{ rentalId: rental.id }}
						className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
					>
						<div className="min-w-0 flex-1 space-y-1">
							<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
								<p className="text-sm font-medium text-muted-foreground">
									{rental.state === "UPCOMING" ? "Reserva" : "Alquiler"} #
									{rental.rentalNumber}
								</p>
								{history && (
									<span
										className={
											rental.state === "CANCELLED"
												? "text-sm font-medium text-destructive"
												: "text-sm text-muted-foreground"
										}
									>
										{historyLabels[rental.state]}
									</span>
								)}
							</div>
							<RentalProducts rental={rental} />
							{history ? (
								<p className="text-sm text-muted-foreground">
									{formatRentalHistoryPeriod(
										rental.pickupAt,
										rental.returnAt,
										rental.branch.timezone,
									)}
								</p>
							) : (
								<CompactRentalSchedule rental={rental} />
							)}
						</div>
						<ChevronRight
							aria-hidden="true"
							className="size-4 shrink-0 text-muted-foreground"
						/>
					</Link>
				</li>
			))}
		</ul>
	);
}

function RentalProducts({ rental }: { rental: StorefrontCustomerRentalDto }) {
	const names = rental.selections
		.slice(0, 2)
		.map(({ name, quantity }) =>
			quantity > 1 ? `${quantity} × ${name}` : name,
		);
	const remaining =
		rental.remainingSelectionCount + rental.selections.length - names.length;
	return (
		<div>
			<p className="wrap-break-word text-base font-semibold">
				{names.length ? names.join(" · ") : "Equipos alquilados"}
			</p>
			{remaining > 0 && (
				<p className="text-sm text-muted-foreground">
					{remaining} {remaining === 1 ? "producto" : "productos"} más
				</p>
			)}
		</div>
	);
}

function CompactRentalSchedule({
	rental,
}: {
	rental: StorefrontCustomerRentalDto;
}) {
	const { date, time } = formatRentalSchedule(
		rental.pickupAt,
		rental.branch.timezone,
	);
	return (
		<p className="text-sm text-muted-foreground">
			<time dateTime={rental.pickupAt}>
				{date} · {time}
			</time>
			{" · "}
			{rental.fulfillmentMethod === "DELIVERY"
				? "Envío a domicilio"
				: "Retiro en sucursal"}
		</p>
	);
}

function ListMessage({
	title,
	description,
	children,
}: {
	title: string;
	description: string;
	children?: React.ReactNode;
}) {
	return (
		<section className="rounded-xl border bg-background p-4 text-center">
			<Package
				aria-hidden="true"
				className="mx-auto mb-3 size-5 text-muted-foreground"
			/>
			<h2 className="text-lg font-semibold">{title}</h2>
			<p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
				{description}
			</p>
			{children}
		</section>
	);
}
