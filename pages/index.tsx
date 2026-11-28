import Head from "next/head";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";

export default function Dashboard() {
	const { user, can } = useAuth();

	if (!user) {
		return null;
	}

	return (
		<>
			<Head>
				<title>Dashboard</title>
			</Head>
			<div className="space-y-4">
				<h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>

				<section className="space-y-3 rounded-lg border bg-background p-6">
					<h2 className="font-medium">Your access</h2>
					<div className="flex flex-wrap items-center gap-2 text-sm">
						<span className="text-muted-foreground">Roles:</span>
						{user.roles.map((role) => (
							<Badge key={role}>{role}</Badge>
						))}
					</div>
					<div className="flex flex-wrap items-center gap-2 text-sm">
						<span className="text-muted-foreground">Permissions:</span>
						{user.permissions.length > 0 ? (
							user.permissions.map((permission) => (
								<Badge key={permission} variant="secondary">
									{permission}
								</Badge>
							))
						) : (
							<span>All (administrator) or none assigned</span>
						)}
					</div>
					{can("view users") && (
						<Link href="/users" className="inline-block text-sm text-primary underline-offset-4 hover:underline">
							Go to users →
						</Link>
					)}
				</section>
			</div>
		</>
	);
}
