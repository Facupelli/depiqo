import {
	LocalDateSchema,
	PaymentAmountSchema,
	type RentalPaymentDto,
	voidPaymentContract,
} from "@repo/api-contracts";
import { Button } from "@repo/ui/components/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@repo/ui/components/dialog";
import { Field, FieldError, FieldLabel } from "@repo/ui/components/field";
import { Input } from "@repo/ui/components/input";
import { Textarea } from "@repo/ui/components/textarea";
import { useForm, useStore } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";
import { type ReactNode, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { formatTimestampInTimezone } from "@/lib/dates/format";
import { useBranchTimezone } from "@/shared/timezone/operational-timezone.hooks";
import {
	formatPaymentAmount,
	formatPaymentDate,
	paymentErrorMessage,
} from "./rental-payments.presentation";
import { useRegisterPayment, useVoidPayment } from "./rental-payments.queries";

const normalizeAmount = (value: string) =>
	value
		.trim()
		.replace(",", ".")
		.replace(/^0+(?=\d)/, "");

const paymentFields = [
	{
		name: "amount",
		label: "Importe recibido",
		input: { inputMode: "decimal", placeholder: "0,00", maxLength: 18 },
	},
	{ name: "receivedOn", label: "Fecha de pago", input: { type: "date" } },
	{
		name: "note",
		label: "Nota o referencia (opcional)",
		input: { maxLength: 250 },
	},
] as const;

export function RegisterPaymentDialog({
	rentalId,
	branchId,
	currency,
	onClose,
}: {
	rentalId: string;
	branchId: string;
	currency: string;
	onClose: () => void;
}) {
	const timezone = useBranchTimezone(branchId);
	const today = () =>
		formatTimestampInTimezone(new Date(), timezone, "YYYY-MM-DD");
	const [receivedOn] = useState(today);
	const [serverError, setServerError] = useState<string | null>(null);
	const registrationId = useRef<string | null>(null);
	const mutation = useRegisterPayment();
	const formId = useId();
	const form = useForm({
		defaultValues: { amount: "", receivedOn, note: "" },
		validators: {
			onSubmit: z.object({
				amount: z
					.string()
					.refine(
						(value) =>
							PaymentAmountSchema.safeParse(normalizeAmount(value)).success,
						"Ingresá un importe mayor que cero, con hasta dos decimales.",
					),
				receivedOn: z
					.string()
					.refine(
						(value) => LocalDateSchema.safeParse(value).success,
						"Ingresá la fecha de pago.",
					)
					.refine(
						(value) => value <= today(),
						"La fecha de pago no puede ser futura.",
					),
				note: z
					.string()
					.max(250, "La nota no puede superar los 250 caracteres."),
			}),
		},
		onSubmit: async ({ value }) => {
			setServerError(null);
			try {
				registrationId.current ??= crypto.randomUUID();
				await mutation.mutateAsync({
					rentalId,
					body: {
						id: registrationId.current,
						currency,
						amount: normalizeAmount(value.amount),
						receivedOn: value.receivedOn,
						note: value.note.trim(),
					},
				});
				toast.success("Pago registrado");
				onClose();
			} catch (error) {
				setServerError(
					paymentErrorMessage(
						error,
						"No pudimos guardar el pago. Revisá tu conexión e intentá de nuevo.",
					),
				);
			}
		},
	});
	const pending =
		useStore(form.store, (state) => state.isSubmitting) || mutation.isPending;

	return (
		<PaymentDialog
			title="Registrar pago"
			description="Anotá un pago que ya recibiste por este alquiler."
			action="Guardar pago"
			busyAction="Guardando..."
			formId={formId}
			pending={pending}
			onClose={onClose}
		>
			<form
				id={formId}
				noValidate
				className="space-y-4"
				onSubmit={(event) => {
					event.preventDefault();
					event.stopPropagation();
					if (!pending) void form.handleSubmit();
				}}
			>
				{paymentFields.map(({ name, label, input }) => (
					<form.Field name={name} key={name}>
						{(field) => {
							const id = `${formId}-${name}`;
							const invalid = !field.state.meta.isValid;
							return (
								<Field data-invalid={invalid}>
									<FieldLabel htmlFor={id}>
										{label}
										{name === "amount" ? ` (${currency})` : ""}
									</FieldLabel>
									<Input
										{...input}
										id={id}
										value={field.state.value}
										max={name === "receivedOn" ? today() : undefined}
										aria-invalid={invalid}
										aria-describedby={invalid ? `${id}-error` : undefined}
										disabled={pending}
										onChange={(event) => field.handleChange(event.target.value)}
										onBlur={field.handleBlur}
									/>
									{invalid ? (
										<FieldError
											id={`${id}-error`}
											errors={field.state.meta.errors}
										/>
									) : null}
								</Field>
							);
						}}
					</form.Field>
				))}
				{serverError ? (
					<p role="alert" className="text-sm text-destructive">
						{serverError}
					</p>
				) : null}
			</form>
		</PaymentDialog>
	);
}

export function RemovePaymentDialog({
	rentalId,
	payment,
	currency,
	onClose,
}: {
	rentalId: string;
	payment: RentalPaymentDto;
	currency: string;
	onClose: () => void;
}) {
	const formId = useId();
	const mutation = useVoidPayment();
	const [serverError, setServerError] = useState<string | null>(null);
	const form = useForm({
		defaultValues: { reason: "" },
		validators: {
			onSubmit: z.object({
				reason: z
					.string()
					.trim()
					.min(1, "Indicá por qué quitás este pago.")
					.max(250, "El motivo no puede superar los 250 caracteres."),
			}),
		},
		onSubmit: async ({ value }) => {
			setServerError(null);
			try {
				await mutation.mutateAsync({
					rentalId,
					paymentId: payment.id,
					body: voidPaymentContract.body.parse(value),
				});
				toast.success("Pago quitado del total");
				onClose();
			} catch (error) {
				setServerError(
					paymentErrorMessage(
						error,
						"No pudimos quitar el pago. Revisá tu conexión e intentá de nuevo.",
					),
				);
			}
		},
	});
	const pending =
		useStore(form.store, (state) => state.isSubmitting) || mutation.isPending;

	return (
		<PaymentDialog
			title="Quitar pago"
			description="Usá esta opción si anotaste el pago por error. Dejará de sumarse al total y no se devolverá dinero."
			action="Quitar pago"
			busyAction="Quitando..."
			formId={formId}
			pending={pending}
			onClose={onClose}
			destructive
		>
			<div className="rounded-md bg-neutral-50 px-3 py-2 text-sm">
				<p className="break-words font-medium tabular-nums">
					{formatPaymentAmount(payment.amount, currency)}
				</p>
				<p className="text-xs text-neutral-600">
					{formatPaymentDate(payment.receivedOn)}
				</p>
			</div>
			<form
				id={formId}
				noValidate
				className="space-y-4"
				onSubmit={(event) => {
					event.preventDefault();
					event.stopPropagation();
					if (!pending) void form.handleSubmit();
				}}
			>
				<form.Field name="reason">
					{(field) => {
						const invalid = !field.state.meta.isValid;
						return (
							<Field data-invalid={invalid}>
								<FieldLabel htmlFor={`${formId}-reason`}>Motivo</FieldLabel>
								<Textarea
									id={`${formId}-reason`}
									placeholder="Ej.: El pago estaba anotado dos veces"
									value={field.state.value}
									rows={2}
									maxLength={250}
									aria-invalid={invalid}
									aria-describedby={invalid ? `${formId}-error` : undefined}
									disabled={pending}
									onBlur={field.handleBlur}
									onChange={(event) => field.handleChange(event.target.value)}
								/>
								{invalid ? (
									<FieldError
										id={`${formId}-error`}
										errors={field.state.meta.errors}
									/>
								) : null}
							</Field>
						);
					}}
				</form.Field>
				{serverError ? (
					<p role="alert" className="text-sm text-destructive">
						{serverError}
					</p>
				) : null}
			</form>
		</PaymentDialog>
	);
}

function PaymentDialog({
	title,
	description,
	children,
	action,
	busyAction,
	formId,
	pending,
	onClose,
	destructive = false,
}: {
	title: string;
	description: string;
	children: ReactNode;
	action: string;
	busyAction: string;
	formId: string;
	pending: boolean;
	onClose: () => void;
	destructive?: boolean;
}) {
	return (
		<Dialog
			open
			disablePointerDismissal={pending}
			onOpenChange={(open) => {
				if (!open && !pending) onClose();
			}}
		>
			<DialogContent
				className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md"
				showCloseButton={!pending}
			>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>{description}</DialogDescription>
				</DialogHeader>
				{children}
				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						onClick={onClose}
						disabled={pending}
					>
						Cancelar
					</Button>
					<Button
						type="submit"
						form={formId}
						variant={destructive ? "destructive" : "default"}
						disabled={pending}
					>
						{pending ? (
							<Loader2 className="size-4 animate-spin" aria-hidden />
						) : null}
						{pending ? busyAction : action}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
