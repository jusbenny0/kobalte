import http from "http"; import fs from "fs"; import { chromium } from "playwright";
const D = process.env.OUTS;
http.createServer((q, r) => { const p = D + q.url.split("?")[0].replace(/\/$/, "/index.html"); try { const b = fs.readFileSync(p); r.setHeader("content-type", p.endsWith("js") ? "text/javascript" : "text/html"); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(41975).unref();
const b = await chromium.launch();
for (const v of ["main", "fix"]) for (const ro of [1, 0]) {
	const cx = await b.newContext({ hasTouch: true }); const pg = await cx.newPage(); pg.on("pageerror", (e) => console.log("ERR", e.message));
	await pg.goto(`http://localhost:41975/${v}/?ro=${ro}`); await pg.waitForSelector("#wt");
	const cdp = await cx.newCDPSession(pg);
	for (const t of ["ab", "wb", "at", "wt"]) {
		const r = await pg.locator(`#${t}`).boundingBox(); const [x, y] = t === "ab" ? [r.x + 40, r.y + 40] : t === "wb" ? [r.x + 100, r.y + 192] : [r.x + 10, r.y + 10];
		await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
		for (let i = 1; i < 5; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + 5 * i, y: y - 4 * i }] });
		await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
		console.log(`TOUCH ${v} readOnly=${ro} ${t}: ` + await pg.evaluate(() => { const l = window.log.splice(0); return `${l.filter((s) => s.includes("change")).length} change, ${l.filter((s) => s.includes(" end ")).length} end, focus ${document.activeElement.id}`; }));
	}
	await cx.close();
}
await b.close();
