const frontendHost = process.env.NEXT_PUBLIC_FRONTEND_URL
	? new URL(process.env.NEXT_PUBLIC_FRONTEND_URL).hostname
	: undefined;

/** @type {import('next').NextConfig} */
const nextConfig = {
	reactCompiler: true,
	poweredByHeader: false,
	devIndicators: false,
	// The dev server is reached through the local HTTPS domain, not localhost.
	allowedDevOrigins: frontendHost ? [frontendHost] : [],
	async headers() {
		return [
			{
				source: "/(.*)",
				headers: [
					{ key: "X-Content-Type-Options", value: "nosniff" },
					{ key: "X-Frame-Options", value: "DENY" },
					{ key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
				],
			},
		];
	},
};

export default nextConfig;
