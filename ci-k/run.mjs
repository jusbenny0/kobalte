import fs from "fs";
import http from "http";
import { chromium, firefox } from "playwright";
const D = process.env.GITHUB_WORKSPACE + "/ci-k";
http.createServer((q, r) => {
	const p = D + q.url.split("?")[0].replace(/\/$/, "/index.html");
	try { const b = fs.readFileSync(p); r.setHeader("content-type", p.endsWith("js") ? "text/javascript" : "text/html"); r.end(b); } catch { r.statusCode = 404; r.end(); }
}).listen(41999);
const snap = (p) => p.evaluate(() => {
	const it = [...document.querySelectorAll("[role=radio]")], f = (a) => it.map((e) => (e.hasAttribute(a) ? 1 : 0)).join("");
	return { v: document.querySelector("#h").value, form: new FormData(document.querySelector("#f")).get("stars"), aria: it.map((e) => (e.getAttribute("aria-checked") === "true" ? 1 : 0)).join(""), hi: f("data-highlighted"), half: f("data-half"), tab: it.map((e) => (e.tabIndex === 0 ? 1 : 0)).join(""), focus: it.indexOf(document.activeElement) + 1, ch: window.changes.splice(0).join(",") };
});
const S = (o) => Object.entries(o).map(([k, v]) => `${k}=${v}`).join(" ");
const cfg = [["ar-EG", "rtl", ""], ["ar-EG", "", ""], ["en-US", "rtl", ""], ["en-US", "", ""], ["ar-EG", "rtl", "vertical"], ["en-US", "", "vertical"], ["NAV-ar-EG", "", ""]];
for (const [n, t] of [["chromium", chromium], ["firefox", firefox]]) {
	const b = await t.launch();
	for (const v of ["main", "fix"]) for (const [l, dir, o] of cfg) for (const half of [0, 1]) {
		const nav = l.startsWith("NAV-");
		const c = await b.newContext({ viewport: { width: 600, height: 500 }, hasTouch: true, locale: nav ? l.slice(4) : "en-US" });
		const errs = [];
		const open = async (x = "") => { const p = await c.newPage(); p.on("pageerror", (e) => errs.push(e.message)); await p.goto(`http://localhost:41999/out-${v}/?${nav ? "" : `l=${l}&`}dir=${dir}&o=${o}${half ? "&half" : ""}${x}`); await p.waitForSelector("[role=radio]"); await p.waitForTimeout(60); return p; };
		const T = `R ${n} ${v} ${l}/${dir || "nodir"}/${o || "horiz"}/${half ? "half" : "full"}`;
		const log = async (name, p) => { await p.waitForTimeout(40); console.log(T, name.padEnd(16), S(await snap(p))); };
		const at = async (p, i, fx, fy) => { const r = await p.locator("[role=radio]").nth(i - 1).boundingBox(); return [r.x + r.width * fx, r.y + r.height * fy]; };
		for (const [name, fx, fy] of [["left/top", 0.2, 0.2], ["right/bottom", 0.8, 0.8]]) {
			let p = await open(); let xy = await at(p, 2, fx, fy);
			await p.mouse.move(5, 300); await p.mouse.move(...xy, { steps: 3 }); await log("hover " + name, p);
			await p.mouse.down(); await p.mouse.up(); await log("click " + name, p);
			await p.mouse.move(400, 400); await log("leave " + name, p); await p.close();
			p = await open(); xy = await at(p, 2, fx, fy); await p.touchscreen.tap(...xy); await log("tap " + name, p); await p.close();
		}
		let p = await open(); await p.evaluate(() => document.querySelectorAll("[role=radio]")[1].click()); await log("el.click", p);
		await p.click("#reset"); await log("reset", p); await p.close();
		for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End", "Space"]) { p = await open("&init=2"); await p.keyboard.press("Tab"); if (key === "ArrowLeft") await log("init2+Tab", p); await p.keyboard.press(key); await log(key, p); await p.close(); }
		p = await open(); await p.keyboard.press("Tab"); await log("init0+Tab", p); await p.keyboard.press("Space"); await log("init0+Space", p); await p.close();
		p = await open("&controlled&init=2"); await p.evaluate(() => setValue(3.5)); await log("controlled 3.5", p); await p.evaluate(() => setCount(7)); await log("count 7", p); await p.close();
		if (errs.length) console.log(T, "ERR", [...new Set(errs)].join("|")); await c.close();
	}
	await b.close();
}
process.exit(0);
