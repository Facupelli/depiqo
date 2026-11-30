import { Button, buttonVariants } from "@repo/ui/components/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@repo/ui/components/dropdown-menu";
import { Link, useLocation } from "@tanstack/react-router";
import { LogIn, LogOut, Package, UserRound } from "lucide-react";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import {
	useCurrentCustomer,
	useCustomerLogout,
} from "../customer-auth.queries";
import { resolveCustomerReturnTo } from "../customer-return-to";

export function CustomerAccountAction() {
	const location = useLocation();
	const returnTo = resolveCustomerReturnTo(location.href);
	const { data: customer } = useCurrentCustomer();
	const logout = useCustomerLogout();
	const isMobile = useIsMobile();

	return (
		<div className="flex shrink-0 items-center gap-1 sm:gap-2">
			<div className="hidden md:block">
				<Link
					to="/my-rentals"
					preload={false}
					className={buttonVariants({
						variant: "ghost",
						className: "h-11",
					})}
				>
					Mis alquileres
				</Link>
			</div>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							type="button"
							variant="outline"
							size="icon"
							className="size-11 rounded-full"
						/>
					}
					aria-label="Cuenta"
					aria-busy={logout.isPending || undefined}
					data-customer-id={logout.isPending ? undefined : customer?.id}
				>
					<UserRound aria-hidden="true" className="size-5" />
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="w-48">
					{(isMobile || !customer) && (
						<DropdownMenuItem
							className="min-h-11 cursor-pointer"
							render={<Link to="/my-rentals" preload={false} />}
						>
							<Package aria-hidden="true" /> Mis alquileres
						</DropdownMenuItem>
					)}
					{customer ? (
						<DropdownMenuItem
							className="min-h-11 cursor-pointer"
							disabled={logout.isPending}
							onClick={() => logout.mutate()}
						>
							<LogOut aria-hidden="true" />
							{logout.isPending ? "Saliendo…" : "Cerrar sesión"}
						</DropdownMenuItem>
					) : (
						<DropdownMenuItem
							className="min-h-11 cursor-pointer"
							render={<Link to="/login" search={{ returnTo }} />}
						>
							<LogIn aria-hidden="true" /> Iniciar sesión
						</DropdownMenuItem>
					)}
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
