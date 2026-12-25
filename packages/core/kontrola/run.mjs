import { createRequire } from "node:module";
const pw = createRequire("/tmp/pw/x.js")("playwright");
const S = [
	["submit 150", { submit: 1, props: { maxValue: 100 } }, "150"], ["submit 150x", { submit: 1, props: { maxValue: 100 } }, "150x"], ["submit 1234.5", { submit: 1 }, "1234.5"],
	["num 1.5", { type: "number", props: { format: false } }, "1.5"], ["num -3", { type: "number", props: { format: false } }, "-3"],
	["fr", { locale: "fr-FR" }, "-1234,05"], ["ar", { locale: "ar-EG" }, "-12,5"], ["ar digits", { locale: "ar-EG" }, "\u0661\u066b\u0665"], ["-.5 ff", { props: { format: false } }, "-.5"],
	["paste", {}, ["PASTE:-1,234.50"]], ["paste bad", {}, ["1.", "PASTE:abc"]],
	["wheel", {}, ["1.", "WHEEL"]], ["inc", {}, ["1.", "INC"]], ["same value", { mode: "str" }, ["1.", "SET:1"]], ["other value", { mode: "str" }, ["1.", "SET:7000"]], ["same raw", { mode: "raw" }, ["1.", "SET:1"]],
	["replace", {}, ["5", "Shift+Home", "-", "2.5"]],
];
const st = (p) => p.evaluate(() => { const i = document.getElementById("i"); return `${i.value}@${i.selectionStart}|h=${document.getElementById("h").value}|now=${i.getAttribute("aria-valuenow")}`; });
for (const name of ["chromium", "webkit", "firefox"]) {
	const b = await pw[name].launch();
	for (const [label, cfg, keys] of S) for (const leave of cfg.submit ? ["Enter"] : ["Tab"]) {
		const p = await b.newPage();
		const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 200)));
		const u = new URLSearchParams();
		if (cfg.mode) u.set("mode", cfg.mode); if (cfg.props) u.set("props", JSON.stringify(cfg.props)); if (cfg.locale) u.set("locale", cfg.locale); if (cfg.type) u.set("type", cfg.type); if (cfg.submit) u.set("submit", "1");
		await p.goto(`http://localhost:5199/?${u}`);
		await p.waitForSelector("#i"); await p.focus("#i");
		for (const k of Array.isArray(keys) ? keys : [keys]) {
			if (k.startsWith("PASTE:")) await p.evaluate((t) => document.execCommand("insertText", false, t), k.slice(6));
			else if (k === "WHEEL") { await p.hover("#i"); await p.mouse.wheel(0, -100); await p.waitForTimeout(100); }
			else if (k === "INC") await p.click("#inc");
			else if (k.startsWith("SET:")) await p.evaluate((v) => { window.setV(v); }, Number(k.slice(4)));
			else if (/^[A-Z]/.test(k)) await p.keyboard.press(k); else await p.keyboard.type(k, { delay: 5 });
		}
		await p.waitForTimeout(20); const typed = await st(p) + " L=" + await p.evaluate(() => JSON.stringify(window.log));
		await p.evaluate(() => { window.log.length = 0; });
		if (leave === "click") await p.click("#other"); else if (leave === "reset") await p.click("#reset"); else await p.keyboard.press(leave);
		await p.waitForTimeout(30);
		const after = await st(p); const log = await p.evaluate(() => JSON.stringify(window.log));
		console.log(["ROW", name, label, leave, typed, after.replace(/@\d+/, ""), log, errs.join(";").slice(0, 300)].join(" ¦ "));
		await p.close();
	}
	await b.close();
}
