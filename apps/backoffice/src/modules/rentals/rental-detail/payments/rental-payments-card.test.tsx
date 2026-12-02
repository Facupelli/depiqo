// @vitest-environment jsdom

import { type RentalPaymentsDto, TenantPermission } from "@repo/api-contracts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RentalPaymentsCard } from "./rental-payments-card";

vi.mock("../rental-detail.context", () => ({
	useRentalDetailContext: () => ({
		rental: {
			id: "rental",
			branchId: "branch",
			confirmedAt: "2026-12-01",
			status: "CONFIRMED",
		},
		permissions: [TenantPermission.PaymentsManage],
	}),
}));

vi.mock("./payment-dialogs", () => ({
	RegisterPaymentDialog: () => null,
	RemovePaymentDialog: () => null,
}));

vi.mock("./rental-payments.queries", () => ({
	rentalPaymentsQuery: () => ({
		queryKey: ["rental-payments"],
		queryFn: () => new Promise(() => {}),
	}),
}));

afterEach(cleanup);

function renderCard(data?: RentalPaymentsDto) {
	const client = new QueryClient({
		defaultOptions: { queries: { staleTime: Infinity, gcTime: Infinity } },
	});
	if (data) client.setQueryData(["rental-payments"], data);
	return render(
		<QueryClientProvider client={client}>
			<RentalPaymentsCard />
		</QueryClientProvider>,
	);
}

const payments = Array.from({ length: 4 }, (_, index) => ({
	id: `payment-${index + 1}`,
	receivedOn: "2026-12-01",
	amount: "25",
	note: null,
	voidReason: null,
}));

function visiblePayments() {
	const list = screen.queryByRole("list", { name: "Pagos registrados" });
	return list ? within(list).getAllByRole("listitem").length : 0;
}

describe("RentalPaymentsCard", () => {
	it("shows the paid badge and reveals the total and records on expansion", () => {
		renderCard({
			kind: "confirmed",
			currency: "EUR",
			recordedTotal: "100",
			balance: { status: "paid" },
			payments,
		});
		expect(screen.getByText("Pagado")).toBeTruthy();
		expect(screen.queryByRole("term")).toBeNull();
		expect(visiblePayments()).toBe(0);

		const register = screen.getByRole("button", { name: "Registrar pago" });
		const disclosure = screen.getByRole("button", {
			name: "Detalle de pagos",
			expanded: false,
		});
		expect(register.nextElementSibling).toBe(disclosure);
		fireEvent.click(disclosure);
		expect(disclosure.getAttribute("aria-expanded")).toBe("true");
		expect(screen.getByRole("term").textContent).toBe("Total recibido");
		expect(visiblePayments()).toBe(3);

		fireEvent.click(
			screen.getByRole("button", { name: "Ver todos los pagos (4)" }),
		);
		expect(visiblePayments()).toBe(4);
		fireEvent.click(screen.getByRole("button", { name: "Mostrar menos" }));
		expect(visiblePayments()).toBe(3);

		fireEvent.click(disclosure);
		expect(screen.queryByRole("term")).toBeNull();
		expect(visiblePayments()).toBe(0);
	});

	it("keeps the total visible for partial payments and omits the show-all button for three or fewer records", () => {
		renderCard({
			kind: "confirmed",
			currency: "EUR",
			recordedTotal: "25",
			balance: { status: "partially-paid", remaining: "75" },
			payments: payments.slice(0, 1),
		});
		expect(screen.queryByText("Pagado")).toBeNull();
		expect(screen.getByRole("term").textContent).toBe("Total recibido");
		expect(visiblePayments()).toBe(0);
		fireEvent.click(screen.getByRole("button", { name: "Detalle de pagos" }));
		expect(visiblePayments()).toBe(1);
		expect(
			screen.queryByRole("button", { name: /Ver todos los pagos/ }),
		).toBeNull();
	});

	it("shows a zero total without an empty message or disclosure", () => {
		renderCard({
			kind: "confirmed",
			currency: "EUR",
			recordedTotal: "0",
			balance: { status: "unpaid", remaining: "100" },
			payments: [],
		});
		expect(screen.getByRole("definition").textContent).toContain("0,00");
		expect(screen.queryByText("Todavía no hay pagos registrados.")).toBeNull();
		expect(
			screen.queryByRole("button", { name: "Detalle de pagos" }),
		).toBeNull();
		expect(screen.queryByText(/Solo incluye pagos registrados/)).toBeNull();
	});

	it("exposes a semantic loading status", () => {
		renderCard();
		expect(screen.getByRole("status").textContent).toBe("Cargando pagos");
	});
});
