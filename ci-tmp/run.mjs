import http from "http"; import fs from "fs"; import { chromium } from "playwright";
const D = process.env.OUTS;
http.createServer((q, r) => { const p = D + q.url.split("?")[0].replace(/\/$/, "/index.html"); try { const b = fs.readFileSync(p); r.setHeader("content-type", p.endsWith("js") ? "text/javascript" : "text/html"); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(41973).unref();
const b = await chromium.launch();
for (const v of ["main", "fix"]) for (const ro of [1, 0]) {
	const pg = await b.newPage(); pg.on("pageerror", (e) => console.log("ERR", e.message));
	await pg.goto(`http://localhost:41973/${v}/?ro=${ro}`); await pg.waitForSelector("#wt");
	const take = (n) => pg.evaluate((n) => { const l = window.log.splice(0); const d = Object.fromEntries(new FormData(document.getElementById("f"))); return `${n}: ${l.length} calls, last ${l.at(-1) ?? "-"}, form ${JSON.stringify(d)}, focus ${document.activeElement.id}`; }, n);
	console.log(`== ${v} readOnly=${ro}`);
	for (const t of ["at", "wt"]) { await pg.focus(`#${t}`); await pg.keyboard.press("ArrowRight"); console.log(await take(`${t} ArrowRight`)); }
	for (const t of ["at", "wt", "ab", "wb"]) {
		const r = await pg.locator(`#${t}`).boundingBox();
		const [x, y] = t === "ab" ? [r.x + 40, r.y + 40] : t === "wb" ? [r.x + 100, r.y + 192] : [r.x + 10, r.y + 10];
		await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + 20, y - 15, { steps: 4 }); await pg.mouse.up();
		console.log(await take(`${t} drag`));
	}
	await pg.evaluate(() => document.getElementById("f").reset()); await pg.waitForTimeout(50);
	console.log(await take("reset"));
}
await b.close();
