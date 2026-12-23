import { chromium, firefox } from "playwright";
const X = (p) => 100 + p * 4, Y = 110;
for (const [name, bt] of [["chromium", chromium], ["firefox", firefox]]) {
	const b = await bt.launch();
	console.log("##", name, b.version());
	const c = await b.newContext(name === "chromium" ? { hasTouch: true } : {});
	const open = async (q) => { const p = await c.newPage(); p.on("pageerror", (e) => console.log("   pageerror", e.message.slice(0, 120))); await p.goto("http://localhost:5284/k.html?" + q); await p.waitForFunction(() => window.ready && document.querySelector("#t0")); await p.waitForTimeout(300); return p; };
	const show = async (n, p) => { await p.waitForTimeout(100); console.log("K|", name, "|", n, "|", (await p.evaluate(() => window.log)).join(" ")); await p.close(); };
	for (const q of ["byvalue", "static", "byvalue&v=20", "static&v=20"]) for (const start of [["track", 30], ["thumb", 20]]) {
		const p = await open(q);
		await p.mouse.move(X(start[1]), Y); await p.mouse.down();
		for (const x of [35, 40, 45, 50]) await p.mouse.move(X(x), Y);
		await p.mouse.up(); await p.waitForTimeout(50);
		await p.evaluate(() => window.log.push("//"));
		await p.mouse.move(X(40), Y); await p.mouse.down();
		for (const x of [35, 30, 25]) await p.mouse.move(X(x), Y);
		await p.mouse.up();
		await show(`${q} myš ${start[0]}, pak track`, p);
	}
	if (name !== "chromium") { await b.close(); continue; }
	const touch = async (n, q, steps) => {
		const p = await open(q); const s = await c.newCDPSession(p); const pts = {};
		const list = () => Object.entries(pts).map(([id, x]) => ({ id: +id, x: X(x), y: Y }));
		for (const [t, id, x] of steps) {
			if (t === "d") { pts[id] = x; await s.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: list() }); }
			if (t === "m") { pts[id] = x; await s.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: list() }); }
			if (t === "u") { delete pts[id]; await s.send("Input.dispatchTouchEvent", { type: Object.keys(pts).length ? "touchMove" : "touchEnd", touchPoints: list() }); }
			if (t === "x") { for (const k in pts) delete pts[k]; await s.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] }); }
			await p.waitForTimeout(30);
		}
		await show("dotyk " + n, p);
	};
	const o = "static&v=20";
	await touch("A thumb+track, pustit 1,2", o, [["d", 1, 20], ["m", 1, 40], ["d", 2, 60], ["m", 2, 70], ["u", 1], ["m", 2, 75], ["u", 2]]);
	await touch("A thumb+track, pustit 2,1", o, [["d", 1, 20], ["m", 1, 40], ["d", 2, 60], ["m", 2, 70], ["u", 2], ["m", 1, 45], ["u", 1]]);
	await touch("B track+thumb, pustit 1,2", o, [["d", 1, 50], ["d", 2, 51], ["m", 2, 61], ["u", 1], ["m", 2, 66], ["u", 2]]);
	await touch("B track+thumb, pustit 2,1", o, [["d", 1, 50], ["d", 2, 51], ["m", 2, 61], ["u", 2], ["m", 1, 30], ["u", 1]]);
	await touch("dva jezdci", "static", [["d", 1, 20], ["d", 2, 80], ["m", 1, 30], ["m", 2, 70], ["u", 1], ["u", 2]]);
	await touch("tři prsty", "static", [["d", 1, 20], ["d", 2, 80], ["m", 1, 30], ["d", 3, 35], ["m", 2, 70], ["u", 1], ["u", 2], ["m", 3, 45], ["u", 3]]);
	await touch("cancel a znovu", "static", [["d", 1, 20], ["m", 1, 30], ["x"], ["d", 1, 30], ["m", 1, 40], ["u", 1]]);
	await touch("byvalue track", "byvalue", [["d", 1, 30], ["m", 1, 40], ["m", 1, 50], ["u", 1]]);
	await b.close();
}
