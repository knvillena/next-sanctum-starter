import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Head from "next/head";
import { type FormEvent, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/hooks/useAuth";
import axios, { type Paginated } from "@/lib/axios";

/** Row shape returned by UserController@index. */
type UserRow = {
	id: number;
	name: string;
	username: string;
	email: string;
	roles: string[];
	last_login_at: string | null;
};

export default function Users() {
	const { can } = useAuth();
	const [page, setPage] = useState(1);
	const [search, setSearch] = useState("");

	const users = useQuery({
		queryKey: ["users", { page, search }],
		queryFn: () =>
			axios.get<Paginated<UserRow>>("/api/users", { params: { page, search } }).then((res) => res.data),
		placeholderData: keepPreviousData,
		enabled: can("view users"),
	});

	const submitSearch = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setSearch(String(new FormData(event.currentTarget).get("search")));
		setPage(1);
	};

	if (!can("view users")) {
		return <p className="text-muted-foreground">You don't have permission to view users.</p>;
	}

	return (
		<>
			<Head>
				<title>Users</title>
			</Head>
			<div className="space-y-4">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<h1 className="text-2xl font-semibold">Users</h1>
					<search>
						<form onSubmit={submitSearch} className="flex gap-2">
							<Input
								name="search"
								placeholder="Search name, username, or email"
								aria-label="Search users"
								className="w-64"
							/>
							<Button type="submit" variant="outline">
								Search
							</Button>
						</form>
					</search>
				</div>

				<div className="rounded-lg border bg-background">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Name</TableHead>
								<TableHead>Username</TableHead>
								<TableHead>Email</TableHead>
								<TableHead>Roles</TableHead>
								<TableHead>Last login</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{users.isPending &&
								Array.from({ length: 5 }, (_, index) => (
									// biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows
									<TableRow key={index}>
										<TableCell colSpan={5}>
											<Skeleton className="h-5 w-full" />
										</TableCell>
									</TableRow>
								))}
							{users.data?.data.length === 0 && (
								<TableRow>
									<TableCell colSpan={5} className="text-center text-muted-foreground">
										No users found.
									</TableCell>
								</TableRow>
							)}
							{users.data?.data.map((user) => (
								<TableRow key={user.id}>
									<TableCell className="font-medium">{user.name}</TableCell>
									<TableCell>{user.username}</TableCell>
									<TableCell>{user.email}</TableCell>
									<TableCell className="space-x-1">
										{user.roles.map((role) => (
											<Badge key={role} variant="secondary">
												{role}
											</Badge>
										))}
									</TableCell>
									<TableCell className="text-muted-foreground">
										{user.last_login_at ? new Date(user.last_login_at).toLocaleString() : "Never"}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>

				{users.data && (
					<div className="flex items-center justify-between text-sm">
						<span className="text-muted-foreground">
							Page {users.data.current_page} of {users.data.last_page} · {users.data.total} users
						</span>
						<div className="flex gap-2">
							<Button
								variant="outline"
								size="sm"
								disabled={page <= 1 || users.isFetching}
								onClick={() => setPage(page - 1)}
							>
								Previous
							</Button>
							<Button
								variant="outline"
								size="sm"
								disabled={page >= users.data.last_page || users.isFetching}
								onClick={() => setPage(page + 1)}
							>
								Next
							</Button>
						</div>
					</div>
				)}
			</div>
		</>
	);
}
