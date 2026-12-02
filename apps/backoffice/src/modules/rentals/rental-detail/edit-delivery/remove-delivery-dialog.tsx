import { TenantPermission } from "@repo/api-contracts";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@repo/ui/components/alert-dialog";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { can } from "@/auth/permissions";
import { rentalKeys } from "@/modules/rentals/rental.queries";
import { contractKeys } from "../documents/signing/rental-contract-signing.queries";
import { useRentalDetailContext } from "../rental-detail.context";
import { toEditDeliveryError } from "./edit-delivery.errors";
import { useEditDelivery } from "./edit-delivery.mutation";

export function RemoveDeliveryDialog({ onClose }: { onClose: () => void }) {
	const { rental, permissions } = useRentalDetailContext();
	const [version] = useState(rental.version);
	const [error, setError] = useState<ReturnType<
		typeof toEditDeliveryError
	> | null>(null);
	const mutation = useEditDelivery();
	const queryClient = useQueryClient();
	const canRemove =
		can(permissions, TenantPermission.RentalsDeliveryManage) &&
		rental.status === "CONFIRMED" &&
		rental.fulfillment.method === "DELIVERY";

	async function removeDelivery() {
		if (!canRemove || mutation.isPending || error?.stale || error?.blocked)
			return;
		setError(null);
		try {
			await mutation.mutateAsync({
				rentalId: rental.id,
				expectedVersion: version,
				destination: null,
			});
			onClose();
			toast.success("El alquiler cambió a retiro en local");
		} catch (cause) {
			const next = toEditDeliveryError(cause);
			setError(next);
			if (next.stale)
				await Promise.all([
					queryClient.invalidateQueries({ queryKey: rentalKeys.all() }),
					queryClient.invalidateQueries({
						queryKey: contractKeys.rentalSigningSummary(rental.id),
					}),
				]);
		}
	}

	return (
		<AlertDialog
			open
			onOpenChange={(open) => {
				if (!open && !mutation.isPending) onClose();
			}}
		>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>¿Cambiar a retiro en local?</AlertDialogTitle>
					<AlertDialogDescription>
						Se quitarán el destino, el importe de entrega y retiro y el tiempo
						extra de reserva para transporte. Las fechas del alquiler y los
						equipos asignados no cambiarán.
					</AlertDialogDescription>
				</AlertDialogHeader>
				{error ? (
					<p role="alert" className="text-sm text-destructive">
						{error.message}
					</p>
				) : null}
				<AlertDialogFooter>
					<AlertDialogCancel disabled={mutation.isPending}>
						Volver
					</AlertDialogCancel>
					<AlertDialogAction
						variant="destructive"
						disabled={
							!canRemove || mutation.isPending || error?.stale || error?.blocked
						}
						onClick={() => void removeDelivery()}
					>
						{mutation.isPending
							? "Quitando entrega…"
							: "Cambiar a retiro en local"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
