import Document, { type DocumentContext, type DocumentInitialProps, Head, Html, Main, NextScript } from "next/document";

type AppDocumentProps = DocumentInitialProps & {
	nonce: string;
};

export default class AppDocument extends Document<AppDocumentProps> {
	static async getInitialProps(context: DocumentContext): Promise<AppDocumentProps> {
		const initialProps = await Document.getInitialProps(context);
		const nonceHeader = context.req?.headers["x-nonce"];
		const rawNonce = Array.isArray(nonceHeader) ? nonceHeader[0] : nonceHeader;
		const nonce = typeof rawNonce === "string" && /^[A-Za-z0-9+/=]+$/.test(rawNonce) ? rawNonce : "";

		return { ...initialProps, nonce };
	}

	render() {
		const { nonce } = this.props;

		return (
			<Html lang="en">
				<Head nonce={nonce} />
				<body>
					<Main />
					<NextScript nonce={nonce} />
				</body>
			</Html>
		);
	}
}
