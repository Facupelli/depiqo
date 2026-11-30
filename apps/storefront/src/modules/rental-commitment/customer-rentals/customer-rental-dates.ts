const locale = "es-AR";

export function formatRentalSchedule(
	instant: string,
	timeZone: string,
	now = new Date(),
) {
	const date = new Date(instant);
	const calendarDate = formatCalendarDate(date, timeZone);
	const currentYear = new Intl.DateTimeFormat(locale, {
		timeZone,
		year: "numeric",
	}).format(now);
	const time = new Intl.DateTimeFormat(locale, {
		timeZone,
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23",
	}).format(date);

	return {
		date:
			calendarDate.year === currentYear
				? calendarDate.label
				: calendarDate.labelWithYear,
		time,
	};
}

export function formatRentalHistoryPeriod(
	pickupAt: string,
	returnAt: string,
	timeZone: string,
) {
	const start = formatCalendarDate(new Date(pickupAt), timeZone);
	const end = formatCalendarDate(new Date(returnAt), timeZone);
	const spansYears = start.year !== end.year;
	if (!spansYears && start.label === end.label) return end.labelWithYear;
	return `${spansYears ? start.labelWithYear : start.label} al ${end.labelWithYear}`;
}

function formatCalendarDate(date: Date, timeZone: string) {
	const parts = new Intl.DateTimeFormat(locale, {
		timeZone,
		weekday: "short",
		day: "numeric",
		month: "short",
		year: "numeric",
	}).formatToParts(date);
	const part = (type: Intl.DateTimeFormatPartTypes) =>
		parts.find((part) => part.type === type)?.value ?? "";
	const weekday = part("weekday").replace(/\.$/, "");
	const month = part("month").replace(/\.$/, "");
	const year = part("year");
	const label = `${weekday.charAt(0).toLocaleUpperCase(locale)}${weekday.slice(1)}, ${part("day")} ${month}`;

	return {
		year,
		label,
		labelWithYear: `${label} ${year}`,
	};
}
