import { describe, expect, it } from "vitest";
import {
	formatRentalHistoryPeriod,
	formatRentalSchedule,
} from "./customer-rental-dates";

const buenosAires = "America/Argentina/Buenos_Aires";

describe("formatRentalSchedule", () => {
	it("formats the branch-local schedule in Spanish with 24-hour time", () => {
		expect(
			formatRentalSchedule(
				"2026-12-02T11:00:00Z",
				buenosAires,
				new Date("2026-10-01T00:00:00Z"),
			),
		).toEqual({ date: "Mié, 2 dic", time: "08:00" });
	});

	it("uses the branch-local current year even when UTC is already in the next year", () => {
		const now = new Date("2027-01-01T01:00:00Z");
		expect(
			formatRentalSchedule("2027-01-01T02:00:00Z", buenosAires, now),
		).toEqual({ date: "Jue, 31 dic", time: "23:00" });
		expect(
			formatRentalSchedule("2027-01-01T03:00:00Z", buenosAires, now),
		).toEqual({ date: "Vie, 1 ene 2027", time: "00:00" });
	});
});

describe("formatRentalHistoryPeriod", () => {
	it("shows one year and no exact times for a same-year range", () => {
		expect(
			formatRentalHistoryPeriod(
				"2026-12-02T11:00:00Z",
				"2026-12-04T23:00:00Z",
				buenosAires,
			),
		).toBe("Mié, 2 dic al Vie, 4 dic 2026");
	});

	it("shows both years in a cross-year range", () => {
		expect(
			formatRentalHistoryPeriod(
				"2027-01-01T02:00:00Z",
				"2027-01-01T03:00:00Z",
				buenosAires,
			),
		).toBe("Jue, 31 dic 2026 al Vie, 1 ene 2027");
	});

	it("does not repeat the date for endpoints on the same local day", () => {
		expect(
			formatRentalHistoryPeriod(
				"2026-12-02T11:00:00Z",
				"2026-12-03T01:00:00Z",
				buenosAires,
			),
		).toBe("Mié, 2 dic 2026");
	});
});
