import localFont from "next/font/local";

export const geistSans = localFont({
	src: "../../../../../../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2",
	variable: "--composer-font-sans",
	weight: "100 900",
	display: "swap",
	fallback: ["system-ui", "sans-serif"],
});

export const geistMono = localFont({
	src: "../../../../../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
	variable: "--composer-font-mono",
	weight: "100 900",
	display: "swap",
	fallback: ["ui-monospace", "monospace"],
});
