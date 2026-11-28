import { useQuery } from "@tanstack/react-query";
import axios from "@/lib/axios";

export type AuthUser = {
	id: number;
	name: string;
	username: string;
	email: string;
	roles: string[];
	permissions: string[];
};

/** Response of GET /api/auth (AuthenticationController@show). */
export type AuthResponse = { auth: true; user: AuthUser } | { auth: false };

/** Mirrors User::SUPER_ADMIN_ROLE in the backend, which passes every permission check. */
const SUPER_ADMIN_ROLE = "Administrator";

export const authQueryKey = ["auth"];

export function useAuth() {
	const query = useQuery({
		queryKey: authQueryKey,
		queryFn: () => axios.get<AuthResponse>("/api/auth").then((res) => res.data),
		refetchInterval: 1000 * 60 * 20,
	});

	const user = query.data?.auth ? query.data.user : null;

	/** UI-only check. The backend enforces the same permission on its routes. */
	const can = (permission: string) =>
		user !== null && (user.roles.includes(SUPER_ADMIN_ROLE) || user.permissions.includes(permission));

	return { ...query, user, can };
}
