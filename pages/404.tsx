import Head from "next/head";
import Link from "next/link";

export default function NotFound() {
	return (
		<>
			<Head>
				<title>Page not found</title>
			</Head>
			<div className="space-y-2 py-12 text-center">
				<h1 className="text-2xl font-semibold">404 — Page not found</h1>
				<Link href="/" className="text-sm text-primary underline-offset-4 hover:underline">
					Back to home
				</Link>
			</div>
		</>
	);
}
