import { createRequire } from "node:module";
const pw = createRequire("/tmp/pw/x.js")("playwright");
const S = [
	["1.5", {}, "1.5"], ["1.05", {}, "1.05"], ["-3", {}, "-3"], ["-0.5", {}, "-0.5"], ["1.x5", {}, "1.x5"],
	["group", {}, "1234567.5"], ["ff 1.05", { props: { format: false } }, "-1.05"], ["ff 1e", { props: { format: false } }, "1e5"],
	["str", { mode: "str" }, "-1234.05"], ["num", { mode: "num" }, "-1.05"], ["raw", { mode: "raw" }, "-1.05"], ["raw ff", { mode: "raw", props: { format: false } }, "-1.05"],
	["de", { locale: "de-DE" }, "1234,05"], ["min0", { props: { minValue: 0 } }, "-3"], ["max100", { props: { maxValue: 100 } }, "150"],
	["max100 rejected", { props: { maxValue: 100 } }, "150x"], ["str rejected", { mode: "str" }, "1234x"], ["max0", { props: { maxValue: 0 } }, "5"],
	["lone -", {}, "-"], ["ff lone -", { props: { format: false } }, "-"], ["ff lone .", { props: { format: false } }, "."],
	["usd", { props: { formatOptions: { style: "currency", currency: "USD" } } }, "12.5"],
	["pct", { props: { formatOptions: { style: "percent" } } }, "45"], ["trailing 0", {}, "2.50"], ["-0", {}, "-0"], ["-0.05 num", { mode: "num" }, "-0.05"],
	["frac2", { props: { formatOptions: { maximumFractionDigits: 2 } } }, "1.239"],
	["middle", { init: 0 }, ["1234.5", "ArrowLeft", "ArrowLeft", "9", "8"]],
	["backspace", {}, ["1.5", "Backspace", "Backspace", ".25"]],
	["arrow after 1.", {}, ["1.", "ArrowUp"]], ["arrow after -", {}, ["-", "ArrowUp"]],
	["edit default", { props: { defaultValue: 1234.5 } }, ["End", "Backspace", "7"]],
	["no edit", { props: { defaultValue: "1,234.5" } }, []],
	["allowed", { props: { allowedInput: "RE" } }, "1.5"],
].filter((s) => s[0] !== "allowed");
const st = (p) => p.evaluate(() => { const i = document.getElementById("i"); return `${i.value}@${i.selectionStart}|h=${document.getElementById("h").value}|now=${i.getAttribute("aria-valuenow")}`; });
for (const name of ["chromium", "webkit", "firefox"]) {
	const b = await pw[name].launch();
	for (const [label, cfg, keys] of S) for (const leave of ["Tab", "Enter", "click", "reset"]) {
		if (leave === "reset" && !["1.5", "lone -", "edit default"].includes(label)) continue;
		const p = await b.newPage();
		const errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 200)));
		const u = new URLSearchParams();
		if (cfg.mode) u.set("mode", cfg.mode); if (cfg.props) u.set("props", JSON.stringify(cfg.props)); if (cfg.locale) u.set("locale", cfg.locale);
		await p.goto(`http://localhost:5199/?${u}`);
		await p.waitForSelector("#i"); await p.focus("#i");
		for (const k of Array.isArray(keys) ? keys : [keys]) {
			if (/^[A-Z]/.test(k)) await p.keyboard.press(k); else await p.keyboard.type(k, { delay: 5 });
		}
		const typed = await st(p);
		await p.evaluate(() => { window.log.length = 0; });
		if (leave === "click") await p.click("#other"); else if (leave === "reset") await p.click("#reset"); else await p.keyboard.press(leave);
		await p.waitForTimeout(30);
		const after = await st(p); const log = await p.evaluate(() => JSON.stringify(window.log));
		console.log(["ROW", name, label, leave, typed, after.replace(/@\d+/, ""), log, errs.join(";").slice(0, 300)].join(" ¦ "));
		await p.close();
	}
	await b.close();
}
