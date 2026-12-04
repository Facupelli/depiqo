import { TenantPermission } from "@repo/api-contracts";
import { Badge } from "@repo/ui/components/badge";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@repo/ui/components/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@repo/ui/components/select";
import { cn } from "@repo/ui/lib/utils";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
	createFileRoute,
	Link,
	Outlet,
	redirect,
	useHydrated,
	useNavigate,
	useRouterState,
} from "@tanstack/react-router";
import { ChevronsUpDown, LogOut, User } from "lucide-react";
import { currentBusinessQueries } from "@/application/current-business/current-business.queries";
import { currentAuthQueries } from "@/auth/auth.queries";
import { workingBranchContextPermissions } from "@/auth/capabilities";
import { useLogout } from "@/auth/logout/logout.mutation";
import { can, canAny } from "@/auth/permissions";
import { useUpdateWorkingBranch } from "@/auth/update-working-branch/update-working-branch.mutation";
import {
	customerDestinations,
	getDashboardNavigation,
	matchesNavigationPath,
} from "@/components/dashboard-navigation";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubButton,
	SidebarMenuSubItem,
	SidebarProvider,
	SidebarTrigger,
	useSidebar,
} from "@/components/ui/sidebar";
import { usePendingCustomerOnboardingCount } from "@/modules/customers/review-customer-onboarding/pending-customer-onboarding-count.queries";
import { branchQueries } from "@/modules/settings/branches/public";
import { AdminRouteError } from "@/shared/components/admin-route-error";

export const Route = createFileRoute("/_admin/dashboard")({
	beforeLoad: ({ context, location }) => {
		if (context.user.mustChangePassword) {
			const redirectTo = `${location.pathname}${location.searchStr ?? ""}${location.hash ?? ""}`;
			throw redirect({
				to: "/change-password",
				search: { redirectTo },
			});
		}
	},
	loader: ({ context: { queryClient } }) =>
		queryClient.ensureQueryData(currentBusinessQueries.current()),
	errorComponent: ({ error }) => <AdminRouteError error={error} />,
	component: DashboardLayout,
});

function DashboardLayout() {
	const { user } = Route.useRouteContext();
	const hydrated = useHydrated();
	const { data: business } = useSuspenseQuery(currentBusinessQueries.current());
	const canReviewCustomerOnboarding = can(
		user.permissions,
		TenantPermission.CustomersOnboardingManage,
	);
	const { data: pendingCustomerCount } = usePendingCustomerOnboardingCount(
		canReviewCustomerOnboarding,
	);
	const usesWorkingBranchContext = canAny(
		user.permissions,
		workingBranchContextPermissions,
	);

	return (
		<SidebarProvider>
			<Sidebar
				collapsible="offcanvas"
				className="border-neutral-200 bg-neutral-900 text-white"
			>
				<SidebarHeader className="gap-0 p-4">
					<p className="flex min-h-11 items-center pr-11 font-bold wrap-anywhere lg:min-h-0 lg:pr-0">
						{business.name}
					</p>
					{usesWorkingBranchContext ? (
						<div className="pt-6 pb-2">
							<BranchSelector className="border-white/15 text-neutral-200" />
						</div>
					) : null}
				</SidebarHeader>
				<SidebarContent className="px-4">
					<DashboardNavigation
						pendingCustomerCount={
							canReviewCustomerOnboarding ? pendingCustomerCount : undefined
						}
					/>
				</SidebarContent>
				<SidebarFooter className="gap-4 p-4">
					<DashboardNavigation footer />
					<UserPopover name={user.name} email={user.email} />
				</SidebarFooter>
			</Sidebar>

			<div
				className="min-w-0 flex-1 bg-gray-50"
				data-authenticated-email={hydrated ? user.email : undefined}
			>
				<header className="sticky top-0 z-30 flex items-center gap-2 border-b border-neutral-200 bg-white px-3 py-2 lg:hidden">
					<SidebarTrigger />
					{usesWorkingBranchContext ? (
						<div className="min-w-0 flex-1">
							<BranchSelector />
						</div>
					) : null}
				</header>
				<div className="space-y-4 p-4 lg:p-6">
					<Outlet />
				</div>
			</div>
		</SidebarProvider>
	);
}

function DashboardNavigation({
	footer = false,
	pendingCustomerCount = 0,
}: {
	footer?: boolean;
	pendingCustomerCount?: number;
}) {
	const { user } = Route.useRouteContext();
	const { setOpenMobile } = useSidebar();
	const pathname = useRouterState({
		select: (state) => state.location.pathname.replace(/\/$/, ""),
	});
	const groups = getDashboardNavigation(user.permissions);
	const visibleGroups = (
		footer ? groups.slice(-1) : groups.slice(0, -1)
	).filter((group) => group.length > 0);

	return (
		<nav
			aria-label={footer ? "Cuenta y ajustes" : "Navegación principal"}
			className="space-y-5"
		>
			{visibleGroups.map((group) => (
				<SidebarMenu key={group[0].name}>
					{group.map((item) => {
						const Icon = item.icon;
						const showPendingCount =
							pendingCustomerCount > 0 &&
							customerDestinations.some(({ href }) => href === item.href);
						const active =
							pathname === item.href ||
							(item.paths ?? [item.href]).some((path) =>
								matchesNavigationPath(pathname, path),
							);
						const childActive = item.children?.some((child) =>
							matchesNavigationPath(pathname, child.href),
						);
						return (
							<SidebarMenuItem key={item.name}>
								<SidebarMenuButton
									data-selected={(active && !childActive) || undefined}
									data-contextual={childActive || undefined}
									className="text-neutral-400 hover:bg-white/5 hover:text-white data-[contextual=true]:text-neutral-100 data-[selected=true]:bg-blue-500/20 data-[selected=true]:text-blue-200"
									render={
										<Link
											to={item.href}
											activeOptions={{ exact: true, includeSearch: false }}
											aria-label={
												showPendingCount
													? `${item.name}, ${pendingCustomerCount === 1 ? "1 solicitud de alta pendiente" : `${pendingCustomerCount} solicitudes de alta pendientes`}`
													: undefined
											}
											aria-current={
												active && !childActive ? "location" : undefined
											}
											preload={false}
											onClick={() => setOpenMobile(false)}
										/>
									}
								>
									<Icon />
									{item.name}
									{showPendingCount ? (
										<Badge
											aria-hidden="true"
											variant="secondary"
											className="ml-auto min-w-5 bg-white/10 px-1.5 py-0 leading-none text-neutral-200 tabular-nums"
										>
											{pendingCustomerCount}
										</Badge>
									) : null}
								</SidebarMenuButton>
								{item.children?.length ? (
									<SidebarMenuSub className="ml-5 border-0 pl-3">
										{item.children.map((child) => (
											<SidebarMenuSubItem key={child.href}>
												<SidebarMenuSubButton
													className="px-3 text-neutral-400 hover:bg-white/5 hover:text-white aria-[current=page]:bg-blue-500/20 aria-[current=page]:font-semibold aria-[current=page]:text-blue-200"
													render={
														<Link
															to={child.href}
															activeOptions={{ includeSearch: false }}
															preload={false}
															onClick={() => setOpenMobile(false)}
														/>
													}
												>
													{child.name}
												</SidebarMenuSubButton>
											</SidebarMenuSubItem>
										))}
									</SidebarMenuSub>
								) : null}
							</SidebarMenuItem>
						);
					})}
				</SidebarMenu>
			))}
		</nav>
	);
}

const ALL_BRANCHES_VALUE = "all-branches";

function BranchSelector({ className }: { className?: string }) {
	const { data: branchData } = useSuspenseQuery(branchQueries.list());
	const { data: currentAuth } = useSuspenseQuery(currentAuthQueries.current());
	const branches = branchData.map((branch) => ({
		name: branch.name,
		id: branch.id,
	}));
	const updateWorkingBranch = useUpdateWorkingBranch();
	const navigate = useNavigate();
	const navigateCombos = useNavigate({
		from: "/dashboard/catalog/packages/",
	});
	const location = useRouterState({ select: (state) => state.location });
	const currentPathname = location.pathname.replace(/\/$/, "");
	const selectedBranch = branches.find(
		(branch) => branch.id === currentAuth.workingBranchId,
	);

	if (branches.length === 1) {
		return (
			<div
				className={cn(
					"flex min-h-11 min-w-0 items-center rounded-md border px-3 py-2 text-sm lg:min-h-9 pointer-coarse:min-h-11",
					className,
				)}
			>
				<span className="truncate">{branches[0].name}</span>
			</div>
		);
	}

	async function handleWorkingBranchChange(value: string | null) {
		if (!value) {
			return;
		}

		await updateWorkingBranch.mutateAsync({
			workingBranchId: value === ALL_BRANCHES_VALUE ? null : value,
		});

		switch (currentPathname) {
			case "/dashboard/calendar":
				if (typeof location.search.branchId === "string") {
					await navigate({
						to: "/dashboard/calendar",
						search: (previous) => ({ ...previous, branchId: undefined }),
						replace: true,
					});
				}
				break;
			case "/dashboard/inventory/unit-availability":
				if (typeof location.search.branchId === "string") {
					await navigate({
						to: "/dashboard/inventory/unit-availability",
						search: (previous) => ({ ...previous, branchId: undefined }),
						replace: true,
					});
				}
				break;
			case "/dashboard/orders":
			case "/dashboard/inventory/equipment-types":
				if (
					typeof location.search.branchId === "string" ||
					location.search.branchScope === "all"
				) {
					await navigate({
						to: currentPathname,
						search: (previous) => ({
							...previous,
							branchId: undefined,
							branchScope: undefined,
						}),
						replace: true,
					});
				}
				break;
			case "/dashboard/catalog/packages":
				if (
					typeof location.search.branchId === "string" ||
					location.search.branchScope === "all"
				) {
					await navigateCombos({
						search: (previous) => ({
							...previous,
							branchId: undefined,
							branchScope: undefined,
						}),
						replace: true,
					});
				}
				break;
		}
	}

	const items = [
		{ label: "Todas las sucursales", value: ALL_BRANCHES_VALUE },
		...branches.map((branch) => ({ label: branch.name, value: branch.id })),
	];

	return (
		<Select
			value={selectedBranch?.id ?? ALL_BRANCHES_VALUE}
			onValueChange={handleWorkingBranchChange}
			items={items}
			disabled={updateWorkingBranch.isPending}
		>
			<SelectTrigger
				aria-label="Sucursal de trabajo"
				className={cn(
					"min-h-11 w-full min-w-0 bg-transparent lg:min-h-9 pointer-coarse:min-h-11 *:data-[slot=select-value]:block *:data-[slot=select-value]:line-clamp-none",
					className,
				)}
			>
				<SelectValue className="min-w-0 truncate" />
			</SelectTrigger>
			<SelectContent>
				<SelectItem
					value={ALL_BRANCHES_VALUE}
					className="min-h-11 lg:min-h-8 pointer-coarse:min-h-11"
				>
					Todas las sucursales
				</SelectItem>
				{branches.map((branch) => (
					<SelectItem
						key={branch.id}
						value={branch.id}
						className="min-h-11 lg:min-h-8 pointer-coarse:min-h-11"
					>
						{branch.name}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
}

function UserPopover({ name, email }: { name: string | null; email: string }) {
	const { mutateAsync: logOut } = useLogout();
	const hydrated = useHydrated();

	return (
		<Popover>
			<PopoverTrigger
				disabled={!hydrated}
				render={
					<button
						type="button"
						className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-neutral-800"
					>
						<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-600">
							<User className="h-4 w-4 text-neutral-300" />
						</div>
						<div className="min-w-0 flex-1">
							{name !== null && (
								<p className="truncate text-sm font-medium text-white">
									{name}
								</p>
							)}
							<p className="truncate text-xs text-neutral-400">{email}</p>
						</div>
						<ChevronsUpDown className="h-4 w-4 shrink-0 text-neutral-400" />
					</button>
				}
			/>
			<PopoverContent side="top" align="start" className="w-62 p-1">
				<button
					type="button"
					onClick={async () => {
						await logOut();
					}}
					className="flex min-h-11 w-full items-center gap-2 rounded-sm px-3 py-2 text-sm text-red-600 transition-colors hover:bg-red-50 lg:min-h-9 pointer-coarse:min-h-11"
				>
					<LogOut className="h-4 w-4" />
					Salir
				</button>
			</PopoverContent>
		</Popover>
	);
}
