import { defineConfig } from "@playwright/test";

export default defineConfig({
	testDir: "./e2e",

	use: {
		baseURL: process.env.NEXT_PUBLIC_FRONTEND_URL ?? "https://next-sanctum-starter.test",
		ignoreHTTPSErrors: true, // locally trusted / self-signed certificate
		trace: "on-first-retry",
		screenshot: "only-on-failure",
	},

	projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
