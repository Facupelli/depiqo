import type {
	GetStorefrontCustomerRentalContractsResponseDto,
	StorefrontSignedRentalContractDto,
} from "@repo/api-contracts";
import { Button, buttonVariants } from "@repo/ui/components/button";
import { Skeleton } from "@repo/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Download, FileText } from "lucide-react";
import { customerRentalContractsQuery } from "./customer-rentals.queries";
import { RentalDetailSection } from "./rental-detail-section";

const signingStatus = {
	NOT_PREPARED: { label: "Todavía no hay un contrato disponible." },
	PENDING_SIGNATURE: { label: "Pendiente de firma" },
	SIGNED: { label: "Firmado" },
	RESIGN_REQUIRED: {
		label: "Se requiere una nueva firma",
		description:
			"Los contratos anteriores no corresponden a la versión actual del alquiler.",
	},
	VOID: { label: "Contrato anulado" },
} satisfies Record<
	GetStorefrontCustomerRentalContractsResponseDto["status"],
	{ label: string; description?: string }
>;

export function CustomerRentalContractSection({
	rentalId,
	tenantId,
	customerId,
	timezone,
}: {
	rentalId: string;
	tenantId: string;
	customerId: string;
	timezone: string;
}) {
	const query = useQuery({
		...customerRentalContractsQuery(tenantId, customerId, rentalId),
		enabled: typeof window !== "undefined",
	});
	const contracts = query.data;
	if (contracts === null) return null;

	return (
		<RentalDetailSection title="Contrato" icon={FileText}>
			{contracts ? (
				<ContractDetails
					contracts={contracts}
					rentalId={rentalId}
					timezone={timezone}
				/>
			) : query.isError ? (
				<div className="space-y-2 text-sm">
					<p className="text-muted-foreground">
						No pudimos cargar el contrato.
					</p>
					<Button
						variant="outline"
						size="sm"
						className="min-h-11"
						disabled={query.isFetching}
						onClick={() => void query.refetch()}
					>
						Reintentar
					</Button>
				</div>
			) : (
				<div>
					<output className="sr-only">Cargando contrato</output>
					<Skeleton className="h-7 w-2/3" />
				</div>
			)}
		</RentalDetailSection>
	);
}

function ContractDetails({
	contracts,
	rentalId,
	timezone,
}: {
	contracts: GetStorefrontCustomerRentalContractsResponseDto;
	rentalId: string;
	timezone: string;
}) {
	const status = signingStatus[contracts.status];
	return (
		<div className="space-y-3 text-sm">
			<div className="space-y-1">
				<p
					className={
						contracts.status === "NOT_PREPARED"
							? "text-muted-foreground"
							: "font-medium"
					}
				>
					{status.label}
				</p>
				{"description" in status && (
					<p className="text-muted-foreground">{status.description}</p>
				)}
			</div>
			{contracts.current && (
				<div className="rounded-lg border p-3">
					<SignedVersion
						version={contracts.current}
						rentalId={rentalId}
						timezone={timezone}
					/>
				</div>
			)}
			{contracts.status === "SIGNED" && !contracts.current && (
				<p className="text-muted-foreground">
					El PDF firmado no está disponible.
				</p>
			)}
			{contracts.previous.length > 0 && (
				<div className="space-y-2">
					<h3 className="font-medium">Contratos anteriores</h3>
					<ul className="divide-y rounded-lg border">
						{contracts.previous.map((version) => (
							<li key={version.id} className="p-3">
								<SignedVersion
									version={version}
									rentalId={rentalId}
									timezone={timezone}
								/>
							</li>
						))}
					</ul>
				</div>
			)}
		</div>
	);
}

function SignedVersion({
	version,
	rentalId,
	timezone,
}: {
	version: StorefrontSignedRentalContractDto;
	rentalId: string;
	timezone: string;
}) {
	const path = `/api/customer-rental-contracts/${encodeURIComponent(rentalId)}/${encodeURIComponent(version.id)}`;
	const signedAt = new Intl.DateTimeFormat("es-AR", {
		timeZone: timezone,
		dateStyle: "medium",
		timeStyle: "short",
	}).format(new Date(version.signedAt));
	return (
		<div className="space-y-2">
			<p className="text-muted-foreground">
				Firma: <time dateTime={version.signedAt}>{signedAt}</time>
			</p>
			{version.available ? (
				<div className="flex flex-wrap gap-2">
					<a
						href={path}
						target="_blank"
						rel="noreferrer"
						aria-label={`Ver contrato firmado el ${signedAt} (se abre en otra pestaña)`}
						className={buttonVariants({
							variant: "outline",
							size: "sm",
							className: "min-h-11 gap-1.5",
						})}
					>
						<ArrowUpRight aria-hidden="true" className="size-4" /> Ver PDF
					</a>
					<a
						href={`${path}?disposition=attachment`}
						download
						aria-label={`Descargar contrato firmado el ${signedAt}`}
						className={buttonVariants({
							variant: "outline",
							size: "sm",
							className: "min-h-11 gap-1.5",
						})}
					>
						<Download aria-hidden="true" className="size-4" /> Descargar
					</a>
				</div>
			) : (
				<p className="text-muted-foreground">
					El PDF firmado no está disponible.
				</p>
			)}
		</div>
	);
}
