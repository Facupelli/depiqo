// @vitest-environment jsdom

import type { GetRentalDetailAcceptedDeliveryDto } from "@repo/api-contracts";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RentalDeliveryReasons } from "./rental-delivery-reasons";

afterEach(cleanup);

const delivery = {
	currency: "ARS",
	effectiveDeliveryCharge: "1000",
	transportReservationMinutes: 60,
	delivery: { scheduledAt: "2030-01-01T12:00:00Z" },
	collection: { scheduledAt: "2030-01-02T12:00:00Z" },
};
const staffAgreement = {
	amount: "1000",
	reason: "Importe acordado con el cliente.",
	agreedBy: "staff",
	agreedAt: "2030-01-01T10:00:00Z",
};
const policyException = {
	overriddenRestrictions: ["DELIVERY_OUTSIDE_SERVICE_HOURS" as const],
	reason: "Entrega coordinada fuera de horario.",
	authorizedBy: "staff",
	authorizedAt: "2030-01-01T10:00:00Z",
};
const routedDelivery = {
	...delivery,
	arrangement: "ROUTED",
	distanceMeters: 2000,
} satisfies GetRentalDetailAcceptedDeliveryDto;

describe("RentalDeliveryReasons", () => {
	it("uses the short label for a charge reason on its own", () => {
		render(
			<RentalDeliveryReasons
				delivery={{
					...delivery,
					arrangement: "STAFF_ARRANGED",
					staffAgreement,
				}}
			/>,
		);

		expect(screen.getByText(`Motivo: ${staffAgreement.reason}`)).toBeTruthy();
	});

	it("uses the short label for an exception reason on its own", () => {
		render(
			<RentalDeliveryReasons
				delivery={{ ...routedDelivery, policyException }}
			/>,
		);

		expect(screen.getByText(`Motivo: ${policyException.reason}`)).toBeTruthy();
	});

	it("labels both reasons separately when they coexist", () => {
		render(
			<RentalDeliveryReasons
				delivery={{ ...routedDelivery, policyException, staffAgreement }}
			/>,
		);

		expect(
			screen.getByText(`Motivo de la excepción: ${policyException.reason}`),
		).toBeTruthy();
		expect(
			screen.getByText(`Motivo del importe: ${staffAgreement.reason}`),
		).toBeTruthy();
	});

	it("renders nothing without a non-blank reason", () => {
		const { container } = render(
			<RentalDeliveryReasons
				delivery={{
					...routedDelivery,
					policyException: { ...policyException, reason: "  " },
					staffAgreement: { ...staffAgreement, reason: undefined },
				}}
			/>,
		);

		expect(container.firstChild).toBeNull();
	});
});
