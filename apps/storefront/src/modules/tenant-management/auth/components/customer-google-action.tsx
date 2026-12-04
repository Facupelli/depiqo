import { Button } from "@repo/ui/components/button";
import { FieldError } from "@repo/ui/components/field";
import { useHydrated } from "@tanstack/react-router";
import { useState } from "react";
import { useCreateCustomerGoogleState } from "../customer-google/customer-google.mutation";
import { buildCustomerGoogleStartUrl } from "../customer-google/customer-google.redirect";

export function CustomerGoogleAction({ returnTo }: { returnTo: string }) {
	const hydrated = useHydrated();
	const createGoogleState = useCreateCustomerGoogleState();
	const [failed, setFailed] = useState(false);

	async function continueWithGoogle() {
		setFailed(false);
		try {
			const { state } = await createGoogleState.mutateAsync({
				redirectPath: returnTo,
			});
			window.location.assign(buildCustomerGoogleStartUrl(state));
		} catch {
			setFailed(true);
		}
	}

	return (
		<div className="space-y-2">
			<Button
				type="button"
				variant="outline"
				className="h-11 w-full gap-3 font-semibold"
				disabled={!hydrated || createGoogleState.isPending}
				onClick={continueWithGoogle}
			>
				<svg aria-hidden="true" viewBox="0 0 48 48" className="size-5">
					<path
						fill="#EA4335"
						d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
					/>
					<path
						fill="#4285F4"
						d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.24 5.48-4.75 7.18l7.73 6C44.43 38.03 46.98 31.87 46.98 24.55Z"
					/>
					<path
						fill="#FBBC05"
						d="M10.53 28.59C10.05 27.14 9.77 25.6 9.77 24s.28-3.14.77-4.59l-7.98-6.19C.93 16.46 0 20.12 0 24s.93 7.54 2.56 10.78l7.97-6.19Z"
					/>
					<path
						fill="#34A853"
						d="M24 48c6.48 0 11.93-2.13 15.92-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.19 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.5 42.62 14.62 48 24 48Z"
					/>
				</svg>
				{createGoogleState.isPending
					? "Redirigiendo a Google…"
					: "Continuar con Google"}
			</Button>
			{failed ? (
				<FieldError>
					No pudimos iniciar el acceso con Google. Inténtalo de nuevo.
				</FieldError>
			) : null}
		</div>
	);
}
