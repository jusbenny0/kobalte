import { chromium, firefox, webkit } from "playwright";
for (const [name, b] of [["chromium", await chromium.launch({ })], ["firefox", await firefox.launch()], ["webkit", await webkit.launch()]]) {
	const p = await b.newPage({ viewport: { width: 800, height: 900 } });
	const url = "http://localhost:4599/probe/index.html?k=Popover";
	await p.goto(url); await p.waitForTimeout(8000);
	await p.goto(url); await p.waitForSelector("#c"); await p.waitForTimeout(500);
	const take = async (l) => { await p.waitForTimeout(300); console.log("TABLE", name, l, await p.evaluate(() => { const c = window.calls; window.calls = []; return `${c.length} ${[...new Set(c)]}`; })); };
	await take("open");
	for (let i = 1; i <= 5; i++) { await p.evaluate((y) => scrollTo(0, y), i * 10); await p.waitForTimeout(100); }
	await take("5 scrolls");
	await p.setViewportSize({ width: 800, height: 750 }); await take("(viewport 750, setup)");
	await p.evaluate(() => scrollTo(0, 0)); await take("(scroll to 0, setup)");
	await p.setViewportSize({ width: 800, height: 700 }); await take("(viewport 700, setup)");
	await p.evaluate(() => scrollTo(0, 300)); await take("(scroll 300, below fits)");
	await p.evaluate(() => scrollTo(0, 0)); await take("flip in one scroll");
	await p.evaluate(() => scrollTo(0, 300)); await take("flip back in one scroll");
	await p.keyboard.press("Escape"); await take("close");
	await p.click("button"); await take("reopen");
	await b.close();
}
