import type { GetRentalDetailAcceptedDeliveryDto } from "@repo/api-contracts";

export function RentalDeliveryReasons({
	delivery,
}: {
	delivery: GetRentalDetailAcceptedDeliveryDto | null | undefined;
}) {
	const chargeReason = delivery?.staffAgreement?.reason?.trim();
	const exceptionReason =
		delivery?.arrangement === "ROUTED"
			? delivery.policyException?.reason?.trim()
			: undefined;

	if (!chargeReason && !exceptionReason) return null;

	return (
		<div className="mt-2 space-y-1 whitespace-pre-line break-words text-xs text-neutral-500">
			{exceptionReason ? (
				<p>
					{chargeReason ? "Motivo de la excepción" : "Motivo"}:{" "}
					{exceptionReason}
				</p>
			) : null}
			{chargeReason ? (
				<p>
					{exceptionReason ? "Motivo del importe" : "Motivo"}: {chargeReason}
				</p>
			) : null}
		</div>
	);
}
