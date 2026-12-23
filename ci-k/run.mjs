import fs from "fs"; import http from "http"; import { chromium, firefox } from "playwright";
const D = process.env.GITHUB_WORKSPACE + "/ci-k";
http.createServer((q, r) => { const p = D + q.url.split("?")[0].replace(/\/$/, "/index.html"); try { const b = fs.readFileSync(p); r.setHeader("content-type", p.endsWith("js") ? "text/javascript" : "text/html"); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(41999);
const T = [];
for (const l of ["dialog", "popover"]) for (const c of ["single", "collapsible", "collapsedCollapsible", "multiple", "controlled", "controlledFixed", "rootPrevent", "triggerPrevent", "tupleHandler", "accInTabs"]) T.push([c, l, "a-one", [], "Escape"]);
for (const l of ["dialog", "popover"]) { T.push(["nested", l, "b-one", [], "Escape"], ["nested", l, "a-one", [], "Escape"], ["input", l, "inp", [], "Escape"], ["input", l, "srch", [], "Escape"]); }
for (const m of ["Shift", "Control", "Alt"]) T.push(["collapsible", "dialog", "a-one", [], m + "+Escape"]);
T.push(["single", "dialog", "a-one", ["ArrowDown", "ArrowDown", "ArrowUp", "Home", "End"], "Escape"], ["collapsible", "dialog", "a-two", ["Enter", "Enter", " "], "Escape"]);
T.push(["innerDialog", "dialog", "in-open", ["Enter"], "Escape"], ["innerMenu", "dialog", "in-open", ["Enter"], "Escape"]);
T.push(["accInListbox", "none", "a-one", [], "Escape"], ["accInMenu", "none", "a-one", [], "Escape"], ["collapsible", "none", "a-one", [], "Escape"]);
T.push(["sibTabs", "dialog", "tab", [], "Escape"], ["sibToggle", "dialog", "tog", [], "Escape"], ["sibListbox", "dialog", "o-p", [], "Escape"]);
const all = {};
for (const [n, t] of [["chromium", chromium], ["firefox", firefox]]) {
	const b = await t.launch(); console.log(n, b.version());
	for (const v of ["main", "fix"]) for (const [c, l, f, keys, esc] of T) {
		const p = await b.newPage(); p.setDefaultTimeout(5000); const errs = [];
		p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => ["error", "warning"].includes(m.type()) && errs.push(m.text().slice(0, 160)));
		const id = `${l}/${c}#${f} [${keys}] ${esc}`; let out;
		try {
			await p.goto(`http://localhost:41999/out-${v}/?c=${c}&in=${l}`); await p.waitForSelector("#" + f); await p.waitForTimeout(150); await p.focus("#" + f);
			const at = []; for (const k of keys) { await p.keyboard.press(k); await p.waitForTimeout(120); at.push(await p.evaluate(() => document.activeElement.id || document.activeElement.tagName)); }
			out = at.length ? `at=${at} ` : "";
			for (const i of [1, 2]) {
				await p.evaluate(() => { window.log.length = 0; }); await p.keyboard.press(esc); await p.waitForTimeout(200);
				out += await p.evaluate((i) => `| ${i}: layer=${!!document.querySelector("#layer")} inner=${!!document.querySelector("#inner")} exp=${[...document.querySelectorAll("[aria-expanded=true]")].map((e) => e.id).filter((x) => /^[ab]-/.test(x))} ${window.log.join(" ")} `, i);
			}
		} catch (e) { out = "ERR " + e.message.split("\n")[0]; }
		if (errs.length) out += "ERRS " + errs.join(";");
		((all[id] ??= {})[v] ??= {})[n] = out; await p.close();
	}
	await b.close();
}
for (const [id, r] of Object.entries(all)) { console.log("## " + id); for (const v of ["main", "fix"]) { console.log(`  ${v}: ${r[v].chromium}`); if (r[v].firefox !== r[v].chromium) console.log(`  ${v} FIREFOX DIFF: ${r[v].firefox}`); } }
process.exit(0);
