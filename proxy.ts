import { type NextRequest, NextResponse } from "next/server";

const isDev = process.env.NODE_ENV === "development";
let backendOrigin = "";
if (process.env.NEXT_PUBLIC_BACKEND_URL) {
	try {
		const parsed = new URL(process.env.NEXT_PUBLIC_BACKEND_URL);
		if (parsed.protocol === "http:" || parsed.protocol === "https:") {
			backendOrigin = parsed.origin;
		}
	} catch {
		backendOrigin = "";
	}
}

/**
 * Per-request nonce Content-Security-Policy. Next.js reads the nonce from this header and
 * applies it to its own scripts; _document.tsx passes it to <Head>/<NextScript>.
 * Every page must render dynamically for this to work (see App.getInitialProps in _app.tsx).
 */
export function proxy(request: NextRequest) {
	const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

	// Styles allow 'unsafe-inline': Radix and Next server-render style attributes, which
	// would otherwise need per-hash allow-listing. Scripts stay nonce-only.
	const csp = `
		default-src 'self';
		script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${isDev ? "'unsafe-eval'" : ""};
		style-src 'self' 'unsafe-inline';
		img-src 'self' blob: data:${backendOrigin ? ` ${backendOrigin}` : ""};
		font-src 'self' data:;
		connect-src 'self'${backendOrigin ? ` ${backendOrigin}` : ""};
		object-src 'none';
		base-uri 'self';
		form-action 'self';
		frame-ancestors 'none';
		${isDev ? "" : "upgrade-insecure-requests;"}
	`
		.replace(/\s{2,}/g, " ")
		.trim();

	const requestHeaders = new Headers(request.headers);
	requestHeaders.set("x-nonce", nonce);
	requestHeaders.set("Content-Security-Policy", csp);

	const response = NextResponse.next({ request: { headers: requestHeaders } });
	response.headers.set("Content-Security-Policy", csp);

	return response;
}

export const config = {
	matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
