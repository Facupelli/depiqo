import {
	getRentalPaymentsContract,
	type RegisterPaymentBodyDto,
	registerPaymentContract,
	type VoidPaymentBodyDto,
	voidPaymentContract,
} from "@repo/api-contracts";
import { apiFetch } from "@/lib/api/api-fetch";

export async function getRentalPayments(rentalId: string, signal: AbortSignal) {
	const contract = getRentalPaymentsContract;
	const params = contract.params.parse({ rentalId });
	const response = await apiFetch(
		contract.path.replace(":rentalId", params.rentalId),
		{ method: contract.method, signal },
	);
	return contract.response.parse(response);
}

export async function registerPayment({
	rentalId,
	body,
}: {
	rentalId: string;
	body: RegisterPaymentBodyDto;
}) {
	const contract = registerPaymentContract;
	const params = contract.params.parse({ rentalId });
	const response = await apiFetch(
		contract.path.replace(":rentalId", params.rentalId),
		{
			method: contract.method,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(contract.body.parse(body)),
		},
	);
	return contract.response.parse(response);
}

export async function voidPayment({
	rentalId,
	paymentId,
	body,
}: {
	rentalId: string;
	paymentId: string;
	body: VoidPaymentBodyDto;
}) {
	const contract = voidPaymentContract;
	const params = contract.params.parse({ rentalId, paymentId });
	await apiFetch(
		contract.path
			.replace(":rentalId", params.rentalId)
			.replace(":paymentId", params.paymentId),
		{
			method: contract.method,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(contract.body.parse(body)),
		},
	);
}
