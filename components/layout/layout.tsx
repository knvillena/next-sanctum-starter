import { useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, LogOut } from "lucide-react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { type ReactNode, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Toaster } from "@/components/ui/toaster";
import { authQueryKey, useAuth } from "@/hooks/useAuth";
import axios from "@/lib/axios";
import { cn } from "@/lib/utils";

/** Pages a guest may open. Every other page redirects guests to /login. */
const PUBLIC_PATHS = ["/login", "/404"];

const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "App";

export default function Layout({ children }: { children: ReactNode }) {
	const router = useRouter();
	const queryClient = useQueryClient();
	const { data, isPending, isError, refetch, user, can } = useAuth();

	const isPublicPath = PUBLIC_PATHS.includes(router.pathname);
	const mustLogIn = data?.auth === false && !isPublicPath;
	const mustLeaveLogin = user !== null && router.pathname === "/login";

	useEffect(() => {
		if (mustLogIn) {
			router.replace("/login");
		} else if (mustLeaveLogin) {
			router.replace("/");
		}
	}, [mustLogIn, mustLeaveLogin, router]);

	const logout = async () => {
		await axios.post("/api/logout");
		queryClient.clear();
		queryClient.setQueryData(authQueryKey, { auth: false });
	};

	if (isError) {
		return (
			<main className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
				<p className="text-lg font-medium">Can't reach the server.</p>
				<Button variant="outline" onClick={() => refetch()}>
					Try again
				</Button>
			</main>
		);
	}

	if (isPending || mustLogIn || mustLeaveLogin) {
		return (
			<main className="flex min-h-screen items-center justify-center">
				<LoaderCircle className="size-8 animate-spin text-muted-foreground" aria-label="Loading" />
			</main>
		);
	}

	if (user === null) {
		return (
			<main className="flex min-h-screen items-center justify-center bg-muted p-4">
				{children}
				<Toaster />
			</main>
		);
	}

	const navLinks = [
		{ href: "/", label: "Dashboard", visible: true },
		{ href: "/users", label: "Users", visible: can("view users") },
	];

	return (
		<div className="min-h-screen bg-muted">
			<Head>
				<title>{appName}</title>
			</Head>
			<header className="border-b bg-background">
				<div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
					<Link href="/" className="font-semibold">
						{appName}
					</Link>
					<nav className="flex flex-1 items-center gap-1">
						{navLinks
							.filter((link) => link.visible)
							.map((link) => (
								<Link
									key={link.href}
									href={link.href}
									className={cn(
										"rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
										router.pathname === link.href && "bg-accent text-accent-foreground",
									)}
								>
									{link.label}
								</Link>
							))}
					</nav>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="ghost" size="sm">
								{user.name}
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-56">
							<DropdownMenuLabel className="font-normal">
								<p className="font-medium">{user.name}</p>
								<p className="truncate text-xs text-muted-foreground">{user.email}</p>
							</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem onSelect={logout}>
								<LogOut className="mr-2 size-4" aria-hidden="true" />
								Log out
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			</header>
			<main className="mx-auto max-w-6xl p-4">{children}</main>
			<Toaster />
		</div>
	);
}
