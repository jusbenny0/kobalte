import { resolve } from "node:path";
import solidPlugin from "@solidjs/vite-plugin";

export default {
	root: import.meta.dirname,
	base: "./",
	plugins: [solidPlugin({ compiler: "babel", refresh: false })],
	resolve: {
		alias: { "@kobalte/utils": resolve("packages/utils/src/index.ts") },
		dedupe: ["solid-js", "@solidjs/web"],
	},
};
