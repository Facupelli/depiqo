import {
	type ExportRentalOrdersQueryDto,
	exportRentalOrdersContract,
	getRentalOrdersCsvFilename,
} from "@repo/api-contracts";
import { apiFetchResponse } from "@/lib/api/api-fetch";

export async function exportRentalOrders(input: ExportRentalOrdersQueryDto) {
	const { year, month, branchId } =
		exportRentalOrdersContract.query.parse(input);
	const params = new URLSearchParams({
		year: String(year),
		month: String(month),
	});
	if (branchId) params.set("branchId", branchId);

	const response = await apiFetchResponse(
		`${exportRentalOrdersContract.path}?${params}`,
		{ method: exportRentalOrdersContract.method },
	);

	return {
		blob: exportRentalOrdersContract.response.parse(await response.blob()),
		filename: getRentalOrdersCsvFilename(year, month),
	};
}
