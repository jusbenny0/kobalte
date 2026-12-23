import fs from "fs";
import http from "http";
import { chromium, firefox } from "playwright";
const D = process.env.GITHUB_WORKSPACE + "/ci-k";
http.createServer((q, r) => {
	const p = D + q.url.split("?")[0].replace(/\/$/, "/index.html");
	try { const b = fs.readFileSync(p); r.setHeader("content-type", p.endsWith("js") ? "text/javascript" : "text/html"); r.end(b); } catch { r.statusCode = 404; r.end(); }
}).listen(41999);
const wait = (p, ms = 300) => p.waitForTimeout(ms);
for (const [n, t] of [["chromium", chromium], ["firefox", firefox]]) {
	const b = await t.launch();
	const page = async (v, k) => { const p = await b.newPage({ viewport: { width: 800, height: 600 } }); p.setDefaultTimeout(4000); p.errs = []; p.on("pageerror", (e) => p.errs.push(e.message)); p.on("console", (m) => ["error", "warning"].includes(m.type()) && p.errs.push(m.text().slice(0, 200))); await p.goto(`http://localhost:41999/out-${v}/?k=${k}`); await wait(p, 200); return p; };
	const take = (p) => p.evaluate(() => window.calls.splice(0));
	const sum = (a) => `${a.length}[${[...new Set(a)]}]`;
	for (const v of ["main", "fix"]) for (const k of ["popover", "popover&arrow", "popover&force", "popover&force&arrow"]) {
		const p = await page(v, k), r = {};
		const step = async (name, f, ms) => { await f(); await wait(p, ms); r[name] = sum(await take(p)); };
		const ev = (f, a) => p.evaluate(f, a);
		await ev(() => scrollTo(0, 700)); await wait(p); r.pre = sum(await take(p));
		await step("open", () => ev(() => setOpen(true)));
		await step("scroll5", async () => { for (let i = 1; i <= 5; i++) { await ev((y) => scrollTo(0, y), 700 + i * 10); await wait(p, 100); } });
		await step("flip", () => ev(() => scrollTo(0, 330)));
		await step("flipTwoScrolls", async () => { await ev(() => scrollTo(0, 700)); await wait(p, 150); await ev(() => scrollTo(0, 330)); });
		await step("close", () => ev(() => setOpen(false)));
		await step("reopen", () => ev(() => setOpen(true)));
		await step("flipBack", () => ev(() => scrollTo(0, 700)));
		await step("placementTop", () => ev(() => setPlacement("top")));
		await step("swap", () => ev(() => swap()));
		await step("scrollAfterSwap", () => ev(() => scrollTo(0, 705)));
		await step("placementBottomAfterSwap", () => ev(() => setPlacement("bottom")));
		await step("quickCloseReopen", () => ev(async () => { setOpen(false); setOpen(true); await 0; setOpen(false); await 0; setOpen(true); }));
		await step("closedScroll", () => ev(() => { setOpen(false); scrollTo(0, 330); }));
		await step("reopenOtherPlacement", () => ev(() => setOpen(true)));
		console.log("CALLS", n, v, k, JSON.stringify(r), [...new Set(p.errs)].join(" | ")); await p.close();
	}
	{ for (const v of ["main", "fix"]) { const p = await page(v, "select"); const r = {}; await p.evaluate(() => scrollTo(0, 700)); await p.click("#t"); await wait(p); r.open = sum(await take(p)); console.log("CALLS", n, v, "select", JSON.stringify(r), p.errs.join("|")); await p.close(); } }
	// Safe area: cache the polygon, change the layout, then probe points that are in or out of the *current* area.
	const actions = {
		growOneSide: () => { const c = document.querySelector("#c"); c.style.width = "400px"; },
		none: () => {},
		growWidth: () => { document.querySelector("#c").style.width = "420px"; },
		shrinkWidth: () => { document.querySelector("#c").style.width = "60px"; },
		growHeight: () => { document.querySelector("#c").style.height = "180px"; },
		growTrigger: () => { document.querySelector("#t").style.width = "300px"; document.querySelector("#t").style.height = "50px"; },
		layoutShift: () => { document.querySelector("#row").style.paddingLeft = "330px"; },
		layoutShiftY: () => { document.querySelector("#spacer").style.height = "940px"; },
		flipByContent: () => { document.querySelector("#c").style.height = "340px"; },
		smallScroll: () => scrollBy(0, 40),
		flipScroll: () => scrollTo(0, 340),
		windowResize: "resize",
	};
	for (const k of ["tooltip", "hovercard"]) for (const [a, f] of Object.entries(actions)) {
		const out = {};
		for (const v of ["main", "fix", "control"]) {
			const res = [];
			// probe: [side of gap, fraction across the gap]
			for (const probe of ["left", "right", "mid", "outside"]) {
				const p = await page(v, k);
				try {
					await p.evaluate(() => scrollTo(0, 650)); await wait(p, 150);
					await p.hover("#t"); await p.waitForSelector("#c"); await wait(p, 200);
					const t0 = await p.locator("#t").boundingBox(), c0 = await p.locator("#c").boundingBox();
					await p.mouse.move(t0.x + t0.width / 2, (t0.y + t0.height + c0.y) / 2); await wait(p, 60);
					if (!(await p.locator("#c").count())) { res.push("closed-early"); continue; }
					if (f === "resize") await p.setViewportSize({ width: 300, height: 600 }); else await p.evaluate(f);
					await wait(p, 200);
					if (!(await p.locator("#c").count())) { res.push("closed-by-action"); continue; }
					const t1 = await p.locator("#t").boundingBox(), c1 = await p.locator("#c").boundingBox();
					const below = c1.y > t1.y; const near = below ? c1.y - 3 : c1.y + c1.height + 3;
					const pt = probe === "left" ? [(() => { const g = below ? c1.y - t1.y - t1.height : t1.y - c1.y - c1.height; return c1.x + (Math.max(0, t1.x - c1.x) * 3) / g + 6; })(), near] : probe === "right" ? [(() => { const g = below ? c1.y - t1.y - t1.height : t1.y - c1.y - c1.height; const R = c1.x + c1.width; return R - (Math.max(0, R - t1.x - t1.width) * 3) / g - 6; })(), near] : probe === "mid" ? [t1.x + t1.width / 2, (below ? t1.y + t1.height + c1.y : t1.y + c1.y + c1.height) / 2] : [c1.x + c1.width + 60, below ? c1.y + c1.height + 40 : c1.y - 5];
					await p.mouse.move(...pt); await wait(p, 120);
					res.push((below ? "b" : "t") + ":" + probe + "=" + ((await p.locator("#c").count()) ? "open" : "closed"));
				} catch (e) { res.push("ERR " + e.message.slice(0, 80)); }
				if (p.errs.length) res.push(p.errs[0]);
				await p.close();
			}
			out[v] = res.join(" ");
		}
		console.log("AREA", n, k, a, out.main === out.fix ? "SAME" : "DIFF", "| fix:", out.fix, out.main === out.fix ? "" : "| main: " + out.main, out.control === out.fix ? "" : "| control: " + out.control);
	}
	for (const v of ["main", "fix"]) { const p = await page(v, "submenu"); const r = {};
		try { await p.evaluate(() => scrollTo(0, 700)); await p.click("#t"); await wait(p); await p.hover("#st"); await p.waitForSelector("#c"); await wait(p);
			const s = await p.locator("#st").boundingBox(), c = await p.locator("#c").boundingBox(); r.side = c.x > s.x ? "right" : "left";
			await p.mouse.move(s.x + s.width - 12, s.y + 5); await p.mouse.move(c.x - 1, s.y + s.height + 8, { steps: 6 }); await p.mouse.move(c.x + 5, c.y + 60, { steps: 3 }); await wait(p, 500); r.open = await p.locator("#c").count();
		} catch (e) { r.err = e.message.slice(0, 100); }
		console.log("SUB", n, v, JSON.stringify(r), p.errs.join("|")); await p.close(); }
	await b.close();
}
process.exit(0);
