import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const R=process.env.GITHUB_WORKSPACE+"/";
const solid=(await import(pathToFileURL(createRequire(R+"package.json").resolve("@solidjs/vite-plugin")).href)).default;
export default { root:R+"ci-k/app", base:"./", mode:"development", plugins:[solid()], build:{outDir:process.env.OUT,emptyOutDir:true,minify:false,target:"esnext"},
 resolve:{ conditions:["development","browser"], alias:[{find:"@k",replacement:R+"packages/core/src"},{find:"@kobalte/utils",replacement:R+"packages/utils/src/index.ts"}], dedupe:["solid-js","@solidjs/web","@solidjs/signals"] } };
