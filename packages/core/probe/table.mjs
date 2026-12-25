import { chromium, firefox } from "playwright";
for (const t of [chromium, firefox]) for (const v of ["", "&hide=1"]) {
	const b = await t.launch(); const p = await b.newPage({ viewport: { width: 800, height: 900 } });
	const url = "http://localhost:4599/probe/index.html?k=Popover&force=1" + v;
	await p.goto(url); await p.waitForTimeout(8000); await p.goto(url); await p.waitForSelector("#c"); await p.waitForTimeout(500);
	const take = async (l) => { await p.waitForTimeout(300); console.log("TABLE", t.name(), "force" + v, l, await p.evaluate(() => { const c = window.calls; window.calls = []; return `${c.length} ${[...new Set(c)]} expanded=${document.querySelector("#c").hasAttribute("data-expanded")}`; })); };
	await take("open"); await p.keyboard.press("Escape"); await take("close"); await p.click("button"); await take("reopen");
	await b.close();
}
