import {
	getProblemDetailsCode,
	getProblemDetailsStatus,
} from "@/shared/errors";
import { formatExactCurrencyRate } from "@/shared/utils/formatters";

export function formatPaymentAmount(amount: string, currency: string) {
	const [integer, fraction = ""] = amount.split(".");
	return formatExactCurrencyRate(
		`${integer}.${fraction.padEnd(2, "0")}`,
		currency,
	);
}

export function formatPaymentDate(value: string) {
	const [year, month, day] = value.split("-");
	return `${day}/${month}/${year}`;
}

export function paymentErrorMessage(error: unknown, fallback: string) {
	const status = getProblemDetailsStatus(error);
	if (status === 401)
		return "Tu sesión venció. Volvé a iniciar sesión para continuar.";
	if (status === 403) return "No tenés permiso para realizar esta acción.";

	switch (getProblemDetailsCode(error)) {
		case "payments.rental_not_found":
			return "Este alquiler ya no está disponible.";
		case "payments.rental_not_confirmed":
			return "Confirmá el alquiler antes de registrar un pago.";
		case "payments.rental_amount_unavailable":
			return "No pudimos consultar el importe del alquiler. Actualizá la página e intentá de nuevo.";
		case "payments.currency_changed":
			return "Cambió la moneda del alquiler. Cerrá esta ventana y actualizá la página.";
		case "payments.invalid_amount":
			return "Ingresá un importe mayor que cero, con hasta dos decimales.";
		case "payments.invalid_receipt_date":
			return "La fecha en que recibiste el pago no puede ser futura.";
		case "payments.registration_conflict":
			return "Es posible que el pago ya esté anotado. Revisá la lista antes de volver a registrarlo.";
		case "payments.payment_not_found":
			return "No encontramos este pago. Cerrá esta ventana y actualizá la lista.";
		default:
			return fallback;
	}
}
