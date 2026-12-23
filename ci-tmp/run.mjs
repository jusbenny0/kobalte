import http from "http"; import fs from "fs"; import { chromium } from "playwright";
const D = process.env.OUTS;
http.createServer((q, r) => { const p = D + q.url.split("?")[0].replace(/\/$/, "/index.html"); try { const b = fs.readFileSync(p); r.setHeader("content-type", p.endsWith("js") ? "text/javascript" : "text/html"); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(41973).unref();
const b = await chromium.launch();
const open = async (qs, sel, opt = {}) => { const c = await b.newContext(opt); const pg = await c.newPage(); pg.setDefaultTimeout(5000); pg.on("pageerror", (e) => console.log("ERR", e.message)); await pg.goto(`http://localhost:41973/main/?${qs}`); await pg.waitForSelector(sel, { state: "attached" }); await pg.waitForTimeout(700); return pg; };
const run = async (n, f) => { console.log(`== ${n}`); try { await f(); } catch (e) { console.log("FAILED", e.message.split("\n")[0]); } };
const st = (pg) => pg.evaluate(() => { const d = document.getElementById("dc"), s = document.getElementById("sc"); return d ? `transform ${d.style.transform} scrollTop ${Math.round(s.scrollTop)}` : "unmounted"; });
for (const side of ["bottom", "top"]) for (const where of ["title", "scroll"]) for (const start of [0, 400, 800]) for (const dir of [1, -1]) {
	if (where === "title" && start) continue;
	await run(`drawer ${side} ${where} scrollTop=${start} finger ${dir > 0 ? "down" : "up"}`, async () => {
		for (const kind of ["mouse", "touch"]) {
			const pg = await open(`c=drawer&side=${side}`, "#dc", kind === "touch" ? { hasTouch: true, isMobile: true, viewport: { width: 400, height: 700 } } : {});
			await pg.evaluate((s) => { document.getElementById("sc").scrollTop = s; }, start); await pg.waitForTimeout(100);
			const r = await pg.locator(where === "title" ? "#dc h2" : "#sc").boundingBox(); const x = r.x + 30, y = r.y + r.height / 2;
			const cdp = await pg.context().newCDPSession(pg); const tp = (t, yy) => cdp.send("Input.dispatchTouchEvent", { type: t, touchPoints: t === "touchEnd" ? [] : [{ x, y: yy }] });
			if (kind === "mouse") { await pg.mouse.move(x, y); await pg.mouse.down(); } else await tp("touchStart", y);
			for (let i = 1; i <= 8; i++) { if (kind === "mouse") await pg.mouse.move(x, y + dir * i * 10); else await tp("touchMove", y + dir * i * 10); await pg.waitForTimeout(20); }
			console.log(`${kind} during: ${await st(pg)}`);
			if (kind === "mouse") await pg.mouse.up(); else await tp("touchEnd"); await pg.waitForTimeout(700);
			console.log(`${kind} after: ${await st(pg)}`); await pg.context().close();
		}
	});
}
const toasts = (pg) => pg.evaluate(() => ["def", "cus"].map((i) => `${i}=[${[...document.querySelectorAll(`#${i} .toast`)].map((e) => e.innerText.replace(/\s+/g, " ")).join("|")}]`).join(" "));
await run("toast update in a custom region", async () => { const pg = await open("c=toast", "#def"); await pg.evaluate(() => { window.id = t.show(t.mk("first"), { region: "custom" }); }); await pg.waitForTimeout(100); console.log("shown", await toasts(pg)); await pg.evaluate(() => t.update(window.id, t.mk("second"))); await pg.waitForTimeout(100); console.log("updated", await toasts(pg)); });
await run("toast promise in a custom region", async () => { const pg = await open("c=toast", "#def"); await pg.evaluate(() => { t.promise(new Promise((r) => setTimeout(r, 300)), (p) => t.mk(p.state)(p), { region: "custom" }); }); await pg.waitForTimeout(100); console.log("pending", await toasts(pg)); await pg.waitForTimeout(500); console.log("settled", await toasts(pg)); });
await run("toast exit animation", async () => { for (const how of ["close button", "toaster.dismiss"]) { const pg = await open("c=toast", "#def"); await pg.evaluate(() => { window.id = t.show(t.mk("one")); }); await pg.waitForSelector(".toast"); if (how === "close button") await pg.click(".x"); else await pg.evaluate(() => t.dismiss(window.id)); for (const w of [100, 200, 800]) { await pg.waitForTimeout(w); console.log(how, `+${w}ms`, await pg.evaluate(() => { const e = document.querySelector(".toast"); return e ? `mounted closed=${e.hasAttribute("data-closed")}` : "unmounted"; })); } } });
const mb = (pg) => pg.evaluate(() => `open=[${["a", "b", "c"].filter((v) => document.getElementById(`c-${v}`)).join(",")}] focus=${document.activeElement.id || document.activeElement.textContent.trim().slice(0, 20)} b.disabled=${document.getElementById("t-b").disabled}`);
await run("menubar disabled trigger", async () => { const pg = await open("c=menubar", "#t-a"); await pg.click("#t-b", { force: true }); await pg.waitForTimeout(100); console.log("click b", await mb(pg)); await pg.click("#t-a"); await pg.waitForTimeout(200); console.log("click a", await mb(pg)); await pg.hover("#t-b", { force: true }); await pg.waitForTimeout(200); console.log("hover b", await mb(pg)); for (let i = 0; i < 2; i++) { await pg.keyboard.press("ArrowRight"); await pg.waitForTimeout(200); console.log("ArrowRight", await mb(pg)); } await pg.keyboard.press("ArrowLeft"); await pg.waitForTimeout(200); console.log("ArrowLeft", await mb(pg)); });
const cb = (pg) => pg.evaluate(() => { const i = document.getElementById("ci"); return `listbox=${!!document.getElementById("cl")} value=${i.value} disabled=${i.disabled} readonly=${i.readOnly} log=${window.log.join(",")}`; });
for (const qs of ["ro=1&mode=focus", "ro=1&mode=input", "ro=0&mode=focus", "idis=1&mode=focus", "idis=1&mode=input"]) await run(`combobox ${qs}`, async () => { const pg = await open(`c=combobox&${qs}`, "#ci"); await pg.click("#ci", { force: true }); await pg.waitForTimeout(200); console.log("click", await cb(pg)); if (await pg.locator(".item").count()) { await pg.locator(".item").last().click(); await pg.waitForTimeout(200); console.log("pick", await cb(pg)); } if (qs.startsWith("idis")) { await pg.keyboard.type("x"); await pg.waitForTimeout(200); console.log("type", await cb(pg)); } await pg.click("#ct", { force: true }); await pg.waitForTimeout(200); console.log("trigger", await cb(pg)); });
const sg = (pg) => pg.evaluate(() => `form=${JSON.stringify(Object.fromEntries(new FormData(document.getElementById("f"))))} checked=${[...document.querySelectorAll(".inp")].map((e) => e.checked)} indicator=${document.getElementById("ind").getAttribute("style")}`);
for (const d of ["", "&def=A"]) await run(`segmented reset${d}`, async () => { const pg = await open(`c=segmented${d}`, "#ind"); console.log("start", await sg(pg)); await pg.locator(".lab").last().click(); await pg.waitForTimeout(200); console.log("pick B", await sg(pg)); await pg.evaluate(() => document.getElementById("f").reset()); await pg.waitForTimeout(200); console.log("reset", await sg(pg)); });
await b.close();
