import type { ExportRentalOrdersQueryDto } from "@repo/api-contracts";
import { Button } from "@repo/ui/components/button";
import { Download, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ProblemDetailsError } from "@/shared/errors";
import { exportRentalOrders } from "./export-rental-orders.api";

export function ExportRentalOrdersButton({
	input,
	descriptionId,
}: {
	input: ExportRentalOrdersQueryDto | undefined;
	descriptionId: string;
}) {
	const [isDownloading, setIsDownloading] = useState(false);

	async function download() {
		if (!input || isDownloading) return;
		setIsDownloading(true);

		try {
			const { blob, filename } = await exportRentalOrders(input);
			const objectUrl = URL.createObjectURL(blob);
			const anchor = document.createElement("a");
			anchor.href = objectUrl;
			anchor.download = filename;
			anchor.hidden = true;
			document.body.appendChild(anchor);
			try {
				anchor.click();
			} finally {
				anchor.remove();
				window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
			}
		} catch (error) {
			toast.error(
				error instanceof ProblemDetailsError &&
					error.problemDetails.code ===
						"reports.rentals_export_limit_exceeded" &&
					error.problemDetails.detail
					? error.problemDetails.detail
					: "No pudimos descargar el CSV. Intentá nuevamente.",
			);
		} finally {
			setIsDownloading(false);
		}
	}

	return (
		<Button
			type="button"
			variant="outline"
			size="sm"
			className="pointer-coarse:min-h-11"
			aria-describedby={descriptionId}
			aria-busy={isDownloading}
			disabled={!input || isDownloading}
			onClick={download}
		>
			{isDownloading ? <LoaderCircle className="animate-spin" /> : <Download />}
			{isDownloading ? "Exportando…" : "Exportar CSV"}
		</Button>
	);
}
