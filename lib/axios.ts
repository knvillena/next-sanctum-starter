import Axios, { isAxiosError } from "axios";
import { toast } from "@/components/ui/use-toast";

/**
 * Browser client for the Laravel API. Sends the session cookie, and echoes the
 * per-app XSRF cookie back as the X-XSRF-TOKEN header (see PrefixedXsrfCookie.php).
 */
const axios = Axios.create({
	baseURL: process.env.NEXT_PUBLIC_BACKEND_URL,
	headers: {
		"X-Requested-With": "XMLHttpRequest",
		Accept: "application/json",
	},
	withCredentials: true,
	withXSRFToken: true,
	xsrfCookieName: process.env.NEXT_PUBLIC_XSRF_COOKIE,
});

/** Laravel's error body: `{ message }`, plus `errors` on 422 validation failures. */
export type ApiError = {
	message: string;
	errors?: Record<string, string[]>;
};

/** Laravel's `->paginate()` JSON shape (only the fields the UI reads). */
export type Paginated<T> = {
	data: T[];
	current_page: number;
	last_page: number;
	per_page: number;
	total: number;
};

export function getErrorMessage(error: unknown, fallback = "Something went wrong."): string {
	if (isAxiosError<ApiError>(error)) {
		return error.response?.data?.message || fallback;
	}

	return fallback;
}

// Global handling for errors a page can't recover from. 422s are left to the form that sent them.
axios.interceptors.response.use(undefined, (error) => {
	if (!isAxiosError<ApiError>(error) || !error.response) {
		return Promise.reject(error);
	}

	const { status } = error.response;

	if (status === 401 && window.location.pathname !== "/login") {
		window.location.assign("/login");
	} else if (status === 419) {
		toast({ variant: "destructive", icon: "error", title: "Session expired", description: "Please try again." });
	} else if (status === 403 || status === 429 || status >= 500) {
		toast({ variant: "destructive", icon: "error", title: "Request failed", description: getErrorMessage(error) });
	}

	return Promise.reject(error);
});

/** Fetches the CSRF cookie. Call before the first state-changing request (e.g. login). */
export function csrf() {
	return axios.get("/api/sanctum/csrf-cookie");
}

export default axios;
