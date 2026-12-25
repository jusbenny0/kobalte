import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: 800, height: 900 } });
p.on("pageerror", (e) => console.log("PAGEERROR", e.message));
await p.goto("http://localhost:4599/probe/index.html?k=Popover"); await p.waitForTimeout(8000);
const url = "http://localhost:4599/probe/index.html?k=";
for (const k of ["Popover", "Tooltip", "HoverCard"]) {
	await p.mouse.move(0, 0);
	await p.goto(url + k); await p.waitForSelector("#c"); await p.waitForTimeout(300);
	const take = () => p.evaluate(() => { const c = window.calls; window.calls = []; return `${c.length} ${[...new Set(c)]}`; });
	if (k !== "HoverCard") {
		console.log("BROWSER", k, "mount", await take());
		if (k === "Popover") {
			for (let i = 1; i <= 10; i++) { await p.evaluate((y) => scrollTo(0, y), i * 10); await p.waitForTimeout(50); }
			console.log("BROWSER", k, "10x scroll", await take());
			await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(100); await take();
			await p.setViewportSize({ width: 800, height: 660 }); await p.waitForTimeout(200);
			console.log("BROWSER", k, "flip", await take());
			await p.setViewportSize({ width: 800, height: 900 }); await p.waitForTimeout(200);
			console.log("BROWSER", k, "flip back", await take());
			continue;
		}
	}
	// safe area: cache it, grow the content in place, then cross the new area
	await p.mouse.move(350, 610); await p.waitForTimeout(50);
	const r = await p.evaluate(() => { const r = document.querySelector("#c").getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
	await p.mouse.move(350, r[1] - 1); await p.waitForTimeout(50);
	await p.mouse.move(r[0] - 40, r[1] + 50); // outside closes later (closeDelay 0)
	await p.waitForTimeout(100);
	console.log("BROWSER", k, "outside -> open =", await p.evaluate(() => window.open));
	await p.goto("about:blank"); await p.mouse.move(350, 610); await p.goto(url + k); await p.waitForSelector("#c"); await p.waitForTimeout(300);
	await p.mouse.move(352, 612); await p.waitForTimeout(50);
	await p.evaluate(() => { const c = document.querySelector("#c"); c.style.pointerEvents = "none"; });
	await p.mouse.move(350, 660); await p.waitForTimeout(50);
	await p.evaluate(() => { document.querySelector("#c").style.width = "400px"; }); await p.waitForTimeout(150);
	await p.mouse.move(500, 660); await p.waitForTimeout(100);
	console.log("BROWSER", k, "in grown area -> open =", await p.evaluate(() => window.open));
	await p.mouse.move(700, 660); await p.waitForTimeout(100);
	console.log("BROWSER", k, "past grown area -> open =", await p.evaluate(() => window.open));
}
await b.close();
