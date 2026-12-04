import { type ReactNode, useState } from "react";
import type { TenantBranding } from "../../tenant-branding/tenant-branding";

export function CustomerAuthCard({
	branding,
	title,
	description,
	children,
	footer,
}: {
	branding: TenantBranding;
	title: string;
	description: string;
	children: ReactNode;
	footer: ReactNode;
}) {
	const [loadedLogo, setLoadedLogo] = useState<string | null>(null);
	const { logoSrc, tenantName } = branding;
	const showLogo = logoSrc !== null && loadedLogo === logoSrc;

	return (
		<main className="grid min-h-svh justify-items-center bg-muted/50 px-4 py-8 sm:py-16 sm:place-items-center">
			<section className="w-full max-w-sm self-start space-y-6 rounded-xl border bg-background p-6 sm:self-auto sm:p-8">
				<header className="space-y-4 text-center">
					<div className="relative grid min-h-14 place-items-center">
						{!showLogo ? (
							<span className="max-w-full text-sm font-semibold wrap-anywhere">
								{tenantName}
							</span>
						) : null}
						{logoSrc ? (
							<img
								src={logoSrc}
								alt={tenantName}
								className={`absolute inset-0 size-full object-contain ${showLogo ? "visible" : "invisible"}`}
								ref={(image) => {
									if (image?.naturalWidth) setLoadedLogo(logoSrc);
								}}
								onLoad={() => setLoadedLogo(logoSrc)}
							/>
						) : null}
					</div>
					<div className="space-y-1.5">
						<h1 className="text-2xl font-bold">{title}</h1>
						<p className="text-sm leading-5 wrap-anywhere text-muted-foreground">
							{description}
						</p>
					</div>
				</header>
				{children}
				<p className="text-center text-sm leading-6 text-muted-foreground [&>a]:inline-flex [&>a]:min-h-11 [&>a]:items-center [&>a]:rounded-sm [&>a]:font-semibold [&>a]:text-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a]:focus-visible:outline-2 [&>a]:focus-visible:outline-offset-2 [&>a]:focus-visible:outline-ring">
					{footer}
				</p>
			</section>
		</main>
	);
}
