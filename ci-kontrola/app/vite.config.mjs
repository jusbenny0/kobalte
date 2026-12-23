import { createRequire } from "node:module"; import { pathToFileURL } from "node:url";
// SRC is a checkout with its own dependencies, so an old commit runs on the Solid version it was written for.
const S=process.env.SRC+"/"; const R=createRequire(S+"packages/core/package.json");
let solid; for (const n of ["@solidjs/vite-plugin","vite-plugin-solid"]) { try { solid=(await import(pathToFileURL(R.resolve(n)).href)).default; break; } catch(e) { console.log(n,e.message.slice(0,120)); } }
export default { root:S+"ci-kontrola/app", base:"./", plugins:[solid()], build:{outDir:process.env.OUT,emptyOutDir:true,minify:false,target:"esnext"},
 resolve:{ alias:[{find:"@k",replacement:S+"packages/core/src"},{find:"@kobalte/utils",replacement:S+"packages/utils/src/index.ts"}], dedupe:["solid-js","@solidjs/web","@solidjs/signals"] } };
