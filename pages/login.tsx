import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import Head from "next/head";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authQueryKey } from "@/hooks/useAuth";
import axios, { type ApiError, csrf } from "@/lib/axios";

type Credentials = {
	/** Username or email; the backend decides which column to match. */
	login: string;
	password: string;
	remember: boolean;
};

export default function Login() {
	const queryClient = useQueryClient();
	const [errors, setErrors] = useState<Record<string, string[]>>({});

	const login = useMutation({
		mutationFn: async (credentials: Credentials) => {
			await csrf();
			await axios.post("/api/login", credentials);
		},
		// Layout sees the authenticated user and redirects to the dashboard.
		onSuccess: () => queryClient.invalidateQueries({ queryKey: authQueryKey }),
		onError: (error) => {
			if (isAxiosError<ApiError>(error) && error.response?.status === 422) {
				setErrors(error.response.data.errors ?? {});
			} else {
				setErrors({});
			}
		},
	});

	const submit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const form = new FormData(event.currentTarget);

		setErrors({});
		login.mutate({
			login: String(form.get("login")),
			password: String(form.get("password")),
			remember: form.get("remember") === "on",
		});
	};

	return (
		<>
			<Head>
				<title>Log in</title>
			</Head>
			<form
				onSubmit={submit}
				className="w-full max-w-sm space-y-5 rounded-lg border bg-background p-6 shadow-sm"
				noValidate
			>
				<h1 className="text-xl font-semibold">Log in</h1>

				<div className="space-y-2">
					<Label htmlFor="login">Username or email</Label>
					<Input
						id="login"
						name="login"
						type="text"
						autoComplete="username"
						autoCapitalize="none"
						spellCheck={false}
						required
						autoFocus
						aria-invalid={errors.login ? true : undefined}
						aria-describedby={errors.login ? "login-error" : undefined}
					/>
					{errors.login && (
						<p id="login-error" className="text-sm text-destructive">
							{errors.login[0]}
						</p>
					)}
				</div>

				<div className="space-y-2">
					<Label htmlFor="password">Password</Label>
					<Input
						id="password"
						name="password"
						type="password"
						autoComplete="current-password"
						required
						aria-invalid={errors.password ? true : undefined}
						aria-describedby={errors.password ? "password-error" : undefined}
					/>
					{errors.password && (
						<p id="password-error" className="text-sm text-destructive">
							{errors.password[0]}
						</p>
					)}
				</div>

				<div className="flex items-center gap-2">
					<Checkbox id="remember" name="remember" />
					<Label htmlFor="remember" className="font-normal">
						Remember me
					</Label>
				</div>

				<Button type="submit" className="w-full" disabled={login.isPending}>
					{login.isPending ? "Logging in…" : "Log in"}
				</Button>
			</form>
		</>
	);
}
