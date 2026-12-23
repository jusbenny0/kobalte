import http from "http"; import fs from "fs"; import { chromium } from "playwright";
const D = process.env.OUTS;
http.createServer((q, r) => { const p = D + q.url.split("?")[0].replace(/\/$/, "/index.html"); try { const b = fs.readFileSync(p); r.setHeader("content-type", p.endsWith("js") ? "text/javascript" : "text/html"); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(41973).unref();
const b = await chromium.launch();
for (const v of ["main", "fix"]) for (const ro of [1, 0]) for (const edit of [0, 1]) {
	const pg = await b.newPage(); await pg.goto(`http://localhost:41973/${v}/?ro=${edit ? 0 : ro}`); await pg.waitForSelector("#wt");
	const s = () => pg.evaluate(() => JSON.stringify(Object.fromEntries(new FormData(document.getElementById("f")))));
	const out = [await s()];
	if (edit) { for (const t of ["at", "wt"]) { await pg.focus(`#${t}`); await pg.keyboard.press("ArrowRight"); } out.push(await s()); if (ro) await pg.evaluate(() => window.setRo(true)); await pg.waitForTimeout(50); }
	await pg.evaluate(() => document.getElementById("f").reset()); await pg.waitForTimeout(50); out.push(await s());
	console.log(`RESET ${v} readOnly=${ro} edited=${edit}: ${out.join(" -> ")}`);
}
await b.close();
