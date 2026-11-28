import "nprogress/nprogress.css";
import "@/styles/globals.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import NextApp, { type AppContext, type AppInitialProps, type AppProps } from "next/app";
import { useRouter } from "next/router";
import nProgress from "nprogress";
import { useEffect, useState } from "react";
import Layout from "@/components/layout/layout";

nProgress.configure({ showSpinner: false });

export default function App({ Component, pageProps }: AppProps) {
	const router = useRouter();
	// One client per app instance, so server renders never share a cache between requests.
	const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: 1 } } }));

	useEffect(() => {
		const start = () => nProgress.start();
		const done = () => nProgress.done();

		router.events.on("routeChangeStart", start);
		router.events.on("routeChangeComplete", done);
		router.events.on("routeChangeError", done);

		return () => {
			router.events.off("routeChangeStart", start);
			router.events.off("routeChangeComplete", done);
			router.events.off("routeChangeError", done);
		};
	}, [router]);

	return (
		<QueryClientProvider client={queryClient}>
			<Layout>
				<Component {...pageProps} />
			</Layout>
		</QueryClientProvider>
	);
}

// Forces dynamic rendering for every page so proxy.ts can inject a fresh CSP nonce per request.
App.getInitialProps = async (context: AppContext): Promise<AppInitialProps> => NextApp.getInitialProps(context);
