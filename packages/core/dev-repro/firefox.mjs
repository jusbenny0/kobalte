// A, B and independent thumbs in Firefox with real multi-touch through geckodriver.
import { spawn } from "node:child_process";
const gd = spawn(process.env.GECKO, ["--port", "4545"], { stdio: "inherit" });
await new Promise((r) => setTimeout(r, 2000));
const rq = async (method, path, body) => { const r = await fetch("http://127.0.0.1:4545" + path, { method, headers: { "content-type": "application/json" }, body: body && JSON.stringify(body) }).then((r) => r.json()); if (r.value?.error) throw new Error(JSON.stringify(r.value).slice(0, 400)); return r.value; };
const { sessionId, capabilities } = await rq("POST", "/session", { capabilities: { alwaysMatch: { browserName: "firefox", "moz:firefoxOptions": { args: ["-headless"], prefs: { "dom.w3c_touch_events.enabled": 1 } } } } });
console.log("Firefox", capabilities.browserVersion);
const s = "/session/" + sessionId;
const js = (script) => rq("POST", s + "/execute/sync", { script, args: [] });
let bad = 0;
async function sc(name, q, steps, want, pointerType = "touch") {
	await rq("POST", s + "/url", { url: "http://localhost:5284/v4.html?" + q });
	for (let i = 0; i < 100 && !(await js("return !!window.ready && !!document.querySelector('#t0')")); i++) await new Promise((r) => setTimeout(r, 100));
	await new Promise((r) => setTimeout(r, 500));
	const ids = [...new Set(steps.map((x) => x[1]))];
	const src = Object.fromEntries(ids.map((id) => [id, []]));
	const push = (id, a) => { for (const k of ids) src[k].push(k === id ? a : { type: "pause", duration: 0 }); for (const k of ids) src[k].push({ type: "pause", duration: 50 }); };
	for (const [op, id, p] of steps) {
		if (op !== "up") push(id, { type: "pointerMove", duration: 0, x: 100 + p * 4, y: 110 });
		if (op === "down") push(id, { type: "pointerDown", button: 0 });
		if (op === "up") push(id, { type: "pointerUp", button: 0 });
	}
	await rq("POST", s + "/actions", { actions: ids.map((id) => ({ type: "pointer", id: "p" + id, parameters: { pointerType }, actions: src[id] })) });
	await rq("DELETE", s + "/actions");
	const got = "[" + (await js("return log.map(([t,v])=>t+v)")).join(",") + "]";
	if (got !== want) bad++;
	console.log(got === want ? "ok  " : "DIFF", name, got, got === want ? "" : "expected " + want);
}
const d = "down", m = "move", u = "up";
try {
	await sc("A", "v=20", [[d, 1, 20], [m, 1, 50], [d, 2, 60], [u, 2], [m, 1, 70], [u, 1]], "[c50,END50,c60,END60]");
	await sc("B", "v=20", [[d, 1, 50], [d, 2, 50], [u, 1], [m, 2, 60], [m, 2, 70], [u, 2]], "[c50,END50,c60,c70,END70]");
	await sc("two thumbs", "v=20,80", [[d, 1, 20], [d, 2, 80], [m, 1, 30], [m, 2, 70], [u, 1], [m, 2, 65], [u, 2]], "[c30,80,c30,70,c30,65,END30,65]");
	await sc("mouse drag", "v=20", [[d, 1, 20], [m, 1, 40], [u, 1]], "[c40,END40]", "mouse");
} finally { await rq("DELETE", s); gd.kill(); }
process.exit(bad ? 1 : 0);
