import { mergeConfig } from "vite";
import base from "../vite.config.ts";
export default mergeConfig(base, { root: import.meta.dirname, server: { port: 5199, fs: { strict: false } } });
