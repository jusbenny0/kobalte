import path from "node:path";
import solidPlugin from "@solidjs/vite-plugin";
import { defineConfig } from "vite";
export default defineConfig({ plugins: [solidPlugin()], resolve: { alias: { "@kobalte/utils": path.resolve(__dirname, "../../utils/src/index.ts") } }, server: { port: 5580, strictPort: true } });
