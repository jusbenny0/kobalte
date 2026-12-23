import { spawn } from "node:child_process";
const [name, bin] = process.argv.slice(2);
const d = spawn(bin, ["--port=4580"], { stdio: "inherit" });
await new Promise((r) => setTimeout(r, 2000));
const rq = async (method, path, body) => {
	const r = await fetch("http://127.0.0.1:4580" + path, { method, headers: { "content-type": "application/json" }, body: body && JSON.stringify(body) }).then((r) => r.json());
	if (r.value?.error) throw new Error(JSON.stringify(r.value).slice(0, 500));
	return r.value;
};
const opts = name === "firefox" ? { "moz:firefoxOptions": { args: ["-headless"] } } : { "goog:chromeOptions": { args: ["--headless=new", "--no-sandbox"] } };
const { sessionId, capabilities } = await rq("POST", "/session", { capabilities: { alwaysMatch: { browserName: name, ...opts } } });
console.log(name, capabilities.browserVersion);
const s = "/session/" + sessionId;
const js = (script) => rq("POST", s + "/execute/sync", { script, args: [] });
let bad = 0;
try {
	for (const c of ["select", "combobox"]) {
		await rq("POST", s + "/url", { url: "http://localhost:5580/580.html?" + c });
		for (let i = 0; i < 150 && !(await js("return !!document.querySelector('select')")); i++) await new Promise((r) => setTimeout(r, 100));
		const before = await js("const e=document.querySelector('select'); return [e.getAttribute('autocomplete'), e.autocomplete, document.querySelectorAll('[autocomplete=country]').length, new FormData(document.querySelector('form')).get('fruit')]");
		// what a browser does on autofill: set the value and fire change
		await js("const e=document.querySelector('select'); e.value='Banana'; e.dispatchEvent(new Event('change',{bubbles:true}))");
		await new Promise((r) => setTimeout(r, 300));
		const after = await js("return [new FormData(document.querySelector('form')).get('fruit'), document.querySelector('input[role=combobox]')?.value ?? document.querySelector('button').textContent]");
		console.log(c, JSON.stringify(before), JSON.stringify(after));
		if (before[0] !== "country" || before[1] !== "country" || before[2] !== 1 || after[0] !== "Banana" || !after[1].includes("Banana")) bad++;
	}
} finally {
	await rq("DELETE", s);
	d.kill();
}
process.exit(bad ? 1 : 0);
