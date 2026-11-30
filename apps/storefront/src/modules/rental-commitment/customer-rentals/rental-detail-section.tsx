import type { LucideIcon } from "lucide-react";
import { type ReactNode, useId } from "react";

export function RentalDetailSection({
	title,
	icon: Icon,
	children,
}: {
	title: string;
	icon: LucideIcon;
	children: ReactNode;
}) {
	const titleId = useId();
	return (
		<section
			aria-labelledby={titleId}
			className="min-w-0 rounded-xl border bg-background p-4 sm:p-5"
		>
			<h2
				id={titleId}
				className="mb-4 flex items-center gap-2 text-lg font-semibold tracking-tight"
			>
				<Icon
					aria-hidden="true"
					className="size-5 shrink-0 text-muted-foreground"
				/>
				{title}
			</h2>
			{children}
		</section>
	);
}
