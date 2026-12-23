import { createRequire } from "node:module";
const pw = createRequire(`${process.env.PW}/`)("playwright");
const name = process.argv[2];
const b = await pw[name].launch();
console.error(name, b.version());
const p = await b.newPage();
p.on("pageerror", (e) => console.log("PAGEERROR", e.message));
const cases = [
	// case, layer, focus, keys before Escape
	...["dialog", "popover"].flatMap((l) => ["single", "collapsible", "multiple", "nested", "handler", "prevented"].map((c) => [c, l, "#t-one", []])),
	["collapsible", "dialog", "#t-two", []],
	["collapsible", "dialog", "#inp", []],
	["nested", "dialog", "#outer", []],
	["single", "dialog", "#t-one", ["ArrowDown", "End", "Home", "ArrowUp"]],
	["collapsible", "dialog", "#t-two", ["Enter", " ", "Enter"]],
	["listbox", "dialog", "#o-a", ["ArrowDown"]],
	["tabs", "dialog", "#tab-a", ["ArrowRight"]],
	["select", "dialog", "#sel", ["Enter"]],
	["combobox", "dialog", "#cb", ["ArrowDown"]],
	["menu", "dialog", "#menu", ["Enter"]],
];
for (const [c, l, focus, keys] of cases) {
	await p.goto(`http://localhost:5284/index.html?c=${c}&in=${l}`);
	await p.waitForFunction(() => window.ready);
	await p.click("#open");
	await p.waitForSelector("#layer");
	await p.waitForTimeout(150);
	await p.focus(focus);
	const at = [];
	for (const k of keys) {
		await p.keyboard.press(k);
		await p.waitForTimeout(100);
		at.push(await p.evaluate(() => document.activeElement.id.replace(/cl-\d+/g, "") || document.activeElement.tagName));
	}
	await p.evaluate(() => window.log.push("ESC"));
	const snap = async () => {
		await p.keyboard.press("Escape");
		await p.waitForTimeout(250);
		return p.evaluate(() => {
			const s = `${document.querySelector("#layer") ? "open" : "closed"} expanded=${[...document.querySelectorAll("#layer [id^=t-][aria-expanded=true]")].map((e) => e.id)} log=${window.log.join(" ")}`;
			window.log = [];
			return s;
		});
	};
	console.log(`${l} ${c} ${focus} [${keys}] at=${at}\n   1st Escape: ${await snap()}`);
	if (await p.$("#layer")) console.log(`   2nd Escape: ${await snap()}`);
}
await b.close();
