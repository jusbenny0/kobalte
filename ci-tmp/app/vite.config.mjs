import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
const R=process.env.GITHUB_WORKSPACE+"/";
const solid=(await import(pathToFileURL(createRequire(R+"package.json").resolve("@solidjs/vite-plugin")).href)).default;
const K=process.env.KSRC;
export default { root:R+"ci-tmp/app", base:"./", plugins:[solid()], build:{outDir:process.env.OUT,emptyOutDir:true,minify:false,target:"esnext"},
 resolve:{ alias:[{find:"@k",replacement:K},{find:"@kobalte/utils",replacement:R+"packages/utils/src/index.ts"}], dedupe:["solid-js","@solidjs/web","@solidjs/signals"], preserveSymlinks:false } };
