import {
	type RentalPaymentDto,
	type RentalPaymentsDto,
	TenantPermission,
} from "@repo/api-contracts";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import { Skeleton } from "@repo/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Plus, Wallet } from "lucide-react";
import { useId, useState } from "react";
import { can } from "@/auth/permissions";
import { CardHeaderIcon } from "@/components/card-header-icon";
import { getProblemDetailsStatus } from "@/shared/errors";
import { useRentalDetailContext } from "../rental-detail.context";
import { RegisterPaymentDialog, RemovePaymentDialog } from "./payment-dialogs";
import {
	formatPaymentAmount,
	formatPaymentDate,
	paymentErrorMessage,
} from "./rental-payments.presentation";
import { rentalPaymentsQuery } from "./rental-payments.queries";

type PaymentAction =
	| { kind: "register" }
	| { kind: "remove"; payment: RentalPaymentDto };

const recentPaymentsLimit = 3;

export function RentalPaymentsCard() {
	const { rental, permissions } = useRentalDetailContext();
	const canManage = can(permissions, TenantPermission.PaymentsManage);
	if (!canManage && !can(permissions, TenantPermission.PaymentsRead))
		return null;

	return (
		<AvailableRentalPaymentsCard
			key={rental.id}
			rentalId={rental.id}
			branchId={rental.branchId}
			wasConfirmed={rental.confirmedAt !== null}
			isCancelled={rental.status === "CANCELLED"}
			canManage={canManage}
		/>
	);
}

function AvailableRentalPaymentsCard({
	rentalId,
	branchId,
	wasConfirmed,
	isCancelled,
	canManage,
}: {
	rentalId: string;
	branchId: string;
	wasConfirmed: boolean;
	isCancelled: boolean;
	canManage: boolean;
}) {
	const headingId = useId();
	const recordsId = useId();
	const [action, setAction] = useState<PaymentAction | null>(null);
	const [showRecords, setShowRecords] = useState(false);
	const query = useQuery(rentalPaymentsQuery(rentalId, wasConfirmed));
	const error = wasConfirmed ? query.error : null;
	const errorStatus = getProblemDetailsStatus(error);
	const canRetry =
		errorStatus !== 401 && errorStatus !== 403 && errorStatus !== 404;
	const result = query.data;
	const data: Extract<RentalPaymentsDto, { kind: "confirmed" }> | undefined =
		wasConfirmed && canRetry && result?.kind === "confirmed"
			? result
			: undefined;
	const needsConfirmation = !wasConfirmed || result?.kind === "not-confirmed";
	const hasRecords = Boolean(data?.payments.length);
	const isPaid = data?.balance?.status === "paid";
	const hasVisibleDetails = !isPaid || showRecords || Boolean(error);
	const title = (
		<>
			<CardHeaderIcon>
				<Wallet />
			</CardHeaderIcon>
			<span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5">
				<span>Pagos</span>
				{isPaid ? (
					<Badge variant="secondary" className="bg-emerald-50 text-emerald-800">
						Pagado
					</Badge>
				) : null}
			</span>
		</>
	);
	const total = data ? (
		<dl className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
			<dt className="text-sm font-bold text-neutral-950">Total recibido</dt>
			<dd className="min-w-0 break-words font-mono text-xl font-bold tracking-tight text-neutral-950">
				{formatPaymentAmount(data.recordedTotal, data.currency)}
			</dd>
		</dl>
	) : null;

	return (
		<section
			aria-labelledby={headingId}
			className="order-5 rounded-lg border border-neutral-200 bg-white p-4"
		>
			<div className="flex min-w-0 items-center gap-3">
				<h2
					id={headingId}
					className="flex min-w-0 flex-1 items-center gap-3 text-base font-bold text-neutral-950"
				>
					{title}
				</h2>
				{canManage && data ? (
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="h-7 shrink-0 px-2 text-xs"
						disabled={Boolean(error)}
						onClick={() => setAction({ kind: "register" })}
					>
						<Plus className="size-3.5" /> Registrar pago
					</Button>
				) : null}
				{hasRecords ? (
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						className="size-7 shrink-0 text-neutral-500"
						aria-label="Detalle de pagos"
						aria-controls={recordsId}
						aria-expanded={showRecords}
						onClick={() => setShowRecords((value) => !value)}
					>
						<ChevronDown
							aria-hidden="true"
							className={`transition-transform ${showRecords ? "rotate-180" : ""}`}
						/>
					</Button>
				) : null}
			</div>

			<div hidden={!hasVisibleDetails}>
				<div className="mt-3 flex flex-col gap-3 border-t border-neutral-200 pt-3">
					{error ? (
						<div className="space-y-2 text-sm" role="alert">
							<p className="text-destructive">
								{paymentErrorMessage(
									error,
									data
										? "No pudimos actualizar los pagos. La información podría estar desactualizada."
										: "No pudimos cargar los pagos. Revisá tu conexión e intentá de nuevo.",
								)}
							</p>
							{errorStatus === 401 ? (
								<a
									href="/login"
									className="font-medium text-primary underline underline-offset-4"
								>
									Volver a iniciar sesión
								</a>
							) : canRetry ? (
								<Button
									type="button"
									variant="outline"
									size="sm"
									disabled={query.isFetching}
									onClick={() => void query.refetch()}
								>
									{query.isFetching ? "Actualizando..." : "Reintentar"}
								</Button>
							) : null}
						</div>
					) : needsConfirmation ? (
						<p className="text-sm text-neutral-600">
							{isCancelled
								? "El alquiler se canceló antes de confirmarse."
								: "Podés registrar pagos una vez confirmado el alquiler."}
						</p>
					) : !data ? (
						<>
							<output className="sr-only">Cargando pagos</output>
							<div
								aria-hidden="true"
								className="flex items-center justify-between gap-4"
							>
								<Skeleton className="h-4 w-24" />
								<Skeleton className="h-7 w-28" />
							</div>
						</>
					) : null}

					{data ? (
						<>
							{!isPaid ? total : null}
							{hasRecords ? (
								<div id={recordsId} hidden={!showRecords}>
									{isPaid ? total : null}
									<div
										className={`${isPaid ? "mt-3 " : ""}border-t border-neutral-200 pt-1`}
									>
										<PaymentRecords
											payments={data.payments}
											currency={data.currency}
											onRemove={
												canManage
													? (payment) => setAction({ kind: "remove", payment })
													: undefined
											}
											disabled={Boolean(error)}
										/>
									</div>
								</div>
							) : null}
						</>
					) : null}
				</div>
			</div>
			{data && canManage && action?.kind === "register" ? (
				<RegisterPaymentDialog
					rentalId={rentalId}
					branchId={branchId}
					currency={data.currency}
					onClose={() => setAction(null)}
				/>
			) : null}
			{data && canManage && action?.kind === "remove" ? (
				<RemovePaymentDialog
					rentalId={rentalId}
					payment={action.payment}
					currency={data.currency}
					onClose={() => setAction(null)}
				/>
			) : null}
		</section>
	);
}

function PaymentRecords({
	payments,
	currency,
	onRemove,
	disabled,
}: {
	payments: RentalPaymentDto[];
	currency: string;
	onRemove?: (payment: RentalPaymentDto) => void;
	disabled: boolean;
}) {
	const listId = useId();
	const [showAll, setShowAll] = useState(false);
	const visiblePayments = showAll
		? payments
		: payments.slice(0, recentPaymentsLimit);

	return (
		<>
			<ul
				id={listId}
				aria-label="Pagos registrados"
				className="divide-y divide-neutral-100"
			>
				{visiblePayments.map((payment) => (
					<PaymentRow
						key={payment.id}
						payment={payment}
						currency={currency}
						onRemove={onRemove ? () => onRemove(payment) : undefined}
						disabled={disabled}
					/>
				))}
			</ul>
			{payments.length > recentPaymentsLimit ? (
				<Button
					type="button"
					variant="link"
					size="sm"
					className="mt-2 h-auto px-0 text-xs"
					aria-expanded={showAll}
					aria-controls={listId}
					onClick={() => setShowAll((value) => !value)}
				>
					{showAll
						? "Mostrar menos"
						: `Ver todos los pagos (${payments.length})`}
				</Button>
			) : null}
		</>
	);
}

function PaymentRow({
	payment,
	currency,
	onRemove,
	disabled,
}: {
	payment: RentalPaymentDto;
	currency: string;
	onRemove?: () => void;
	disabled: boolean;
}) {
	const amount = formatPaymentAmount(payment.amount, currency);
	const date = formatPaymentDate(payment.receivedOn);
	return (
		<li className="flex min-w-0 items-start gap-2 py-2">
			<div className="min-w-0 flex-1 space-y-0.5">
				<div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
					<span className="break-all text-sm font-medium tabular-nums text-neutral-950">
						{amount}
					</span>
					<time
						dateTime={payment.receivedOn}
						className="text-xs text-neutral-600"
					>
						{date}
					</time>
				</div>
				{payment.note ? (
					<p className="break-words text-xs text-neutral-600">{payment.note}</p>
				) : null}
				{payment.voidReason ? (
					<p className="break-words text-xs text-neutral-600">
						<span className="font-medium">Quitado:</span> {payment.voidReason}
					</p>
				) : null}
			</div>
			{onRemove && payment.voidReason === null ? (
				<Button
					type="button"
					size="sm"
					variant="ghost"
					className="h-7 shrink-0 px-2 text-xs text-neutral-600"
					disabled={disabled}
					aria-label={`Quitar pago de ${amount} del ${date}`}
					onClick={onRemove}
				>
					Quitar
				</Button>
			) : null}
		</li>
	);
}
