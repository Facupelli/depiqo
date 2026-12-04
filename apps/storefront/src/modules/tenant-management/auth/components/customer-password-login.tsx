import { Button } from "@repo/ui/components/button";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@repo/ui/components/field";
import { Input } from "@repo/ui/components/input";
import { useForm } from "@tanstack/react-form";
import { useHydrated, useRouter } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { isAuthError } from "@/shared/errors";
import { useCustomerLogin } from "../customer-auth.queries";
import {
	createCustomerLoginFormDefaults,
	customerLoginFormSchema,
	toCustomerLoginDto,
} from "../customer-login-form.schema";

export function CustomerPasswordLogin({ returnTo }: { returnTo: string }) {
	const hydrated = useHydrated();
	const router = useRouter();
	const login = useCustomerLogin();
	const emailId = useId();
	const passwordId = useId();
	const [serverError, setServerError] = useState<string | null>(null);

	const form = useForm({
		defaultValues: createCustomerLoginFormDefaults(),
		validators: { onSubmit: customerLoginFormSchema },
		onSubmit: async ({ value }) => {
			setServerError(null);
			try {
				await login.mutateAsync(toCustomerLoginDto(value));
				await router.navigate({ href: returnTo, replace: true });
			} catch (error) {
				setServerError(
					isAuthError(error)
						? "Correo o contraseña inválidos."
						: "No pudimos iniciar sesión.",
				);
			}
		},
	});

	return (
		<details data-customer-password-login className="group border-y py-1">
			<summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-sm px-1 py-2 text-sm font-medium hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
				Iniciar sesión con correo y contraseña
				<ChevronDown
					aria-hidden="true"
					className="size-4 shrink-0 text-muted-foreground group-open:rotate-180"
				/>
			</summary>
			<form
				className="px-1 pt-3 pb-4"
				method="post"
				onSubmit={(event) => {
					event.preventDefault();
					if (hydrated) void form.handleSubmit();
				}}
				noValidate
			>
				<FieldGroup className="gap-4">
					<form.Field name="email">
						{(field) => {
							const invalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field className="gap-2" data-invalid={invalid}>
									<FieldLabel htmlFor={emailId}>Correo electrónico</FieldLabel>
									<Input
										id={emailId}
										name={field.name}
										type="email"
										className="h-11"
										disabled={!hydrated}
										autoComplete="username"
										aria-invalid={invalid}
										aria-describedby={invalid ? `${emailId}-error` : undefined}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.value)}
									/>
									{invalid ? (
										<FieldError
											id={`${emailId}-error`}
											errors={field.state.meta.errors}
										/>
									) : null}
								</Field>
							);
						}}
					</form.Field>
					<form.Field name="password">
						{(field) => {
							const invalid =
								field.state.meta.isTouched && !field.state.meta.isValid;
							return (
								<Field className="gap-2" data-invalid={invalid}>
									<FieldLabel htmlFor={passwordId}>Contraseña</FieldLabel>
									<Input
										id={passwordId}
										name={field.name}
										type="password"
										className="h-11"
										disabled={!hydrated}
										autoComplete="current-password"
										aria-invalid={invalid}
										aria-describedby={
											invalid ? `${passwordId}-error` : undefined
										}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(event) => field.handleChange(event.target.value)}
									/>
									{invalid ? (
										<FieldError
											id={`${passwordId}-error`}
											errors={field.state.meta.errors}
										/>
									) : null}
								</Field>
							);
						}}
					</form.Field>
					<form.Subscribe
						selector={(state) => [state.canSubmit, state.isSubmitting]}
					>
						{([canSubmit, isSubmitting]) => (
							<Button
								type="submit"
								variant="secondary"
								className="h-11 w-full"
								disabled={!hydrated || !canSubmit || isSubmitting}
							>
								{isSubmitting ? "Iniciando sesión…" : "Iniciar sesión"}
							</Button>
						)}
					</form.Subscribe>
					{serverError ? <FieldError>{serverError}</FieldError> : null}
				</FieldGroup>
			</form>
		</details>
	);
}
