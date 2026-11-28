import Document, { type DocumentContext, type DocumentInitialProps, Head, Html, Main, NextScript } from "next/document";

type AppDocumentProps = DocumentInitialProps & {
	nonce: string;
};

export default class AppDocument extends Document<AppDocumentProps> {
	static async getInitialProps(context: DocumentContext): Promise<AppDocumentProps> {
		const initialProps = await Document.getInitialProps(context);
		const nonceHeader = context.req?.headers["x-nonce"];
		const nonce = Array.isArray(nonceHeader) ? nonceHeader[0] : (nonceHeader ?? "");

		return { ...initialProps, nonce };
	}

	render() {
		const { nonce } = this.props;

		return (
			<Html lang="en">
				<Head nonce={nonce}>
					<script
						nonce={nonce}
						// biome-ignore lint/security/noDangerouslySetInnerHtml: lets the bundler tag injected style/script tags with the CSP nonce
						dangerouslySetInnerHTML={{ __html: `var __webpack_nonce__ = ${JSON.stringify(nonce)};` }}
					/>
				</Head>
				<body>
					<Main />
					<NextScript nonce={nonce} />
				</body>
			</Html>
		);
	}
}
