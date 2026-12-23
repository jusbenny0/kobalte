import { spawn } from "node:child_process";
const dir = process.env.TMPDIR, headed = process.argv[2] === "headed";
const ch = spawn(process.env.CHROME, [...(headed ? [] : ["--headless=new"]), "--no-sandbox", "--disable-gpu", "--touch-events=enabled", "--remote-debugging-port=9284", `--user-data-dir=${dir}/prof`, "--window-size=800,800", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let t; for (let i = 0; i < 60 && !t; i++) { await sleep(250); t = await fetch("http://127.0.0.1:9284/json").then((r) => r.json()).then((l) => l.find((x) => x.type === "page")).catch(() => {}); }
let ws;
let n = 0; const wait = new Map();
const onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { wait.get(d.id)(d); wait.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { wait.set(++n, r); ws.send(JSON.stringify({ id: n, method, params })); }).then((d) => { if (d.error) throw new Error(method + JSON.stringify(d.error)); return d.result; });
const ev = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true })).result.value;
let touchOn = true;
async function tab() {
	const old = t;
	t = await fetch("http://127.0.0.1:9284/json/new?about:blank", { method: "PUT" }).then((r) => r.json());
	ws?.close();
	await fetch("http://127.0.0.1:9284/json/close/" + old.id);
	ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r)); ws.onmessage = onmessage;
	await send("Page.bringToFront");
	await send("Emulation.setTouchEmulationEnabled", touchOn ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
}
const V = process.env.VERT;
let pts = {}, vertical = false;
const P = (p) => vertical ? { x: 110, y: 100 + p * 4 } : { x: 100 + p * 4, y: 110 };
const list = () => Object.entries(pts).map(([id, p]) => ({ ...P(p), id: +id }));
const down = async (id, p) => { pts[id] = p; await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: list() }); await sleep(40); };
const move = async (id, p) => { pts[id] = p; await send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: list() }); await sleep(40); };
const up = async (id) => { const p = { ...P(pts[id]), id }; delete pts[id]; await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: Object.keys(pts).length ? [p] : [] }); await sleep(40); };
const cancel = async () => { pts = {}; await send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] }); await sleep(60); };
const mouse = async (type, p, o = {}) => { await send("Input.dispatchMouseEvent", { type, ...P(p), pointerType: "mouse", ...o }); await sleep(40); };
const key = async (k) => { for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code: k, windowsVirtualKeyCode: { ArrowRight: 39, Tab: 9, Escape: 27 }[k] }); await sleep(60); };
let seq = 0;
async function sc(name, q, f, touch = true) {
	if (process.env.ONLY && !name.startsWith(process.env.ONLY)) return;
	pts = {}; vertical = q.includes("vertical");
	await tab(); const tag = "&n=" + ++seq;
	await send("Page.navigate", { url: "http://localhost:5284/v4.html?" + q + tag });
	for (let i = 0; i < 100 && !(await ev(`location.search.endsWith("${tag}") && !!window.ready && !!document.querySelector('#t0')`)); i++) await sleep(100);
	await ev(`addEventListener("touchstart",()=>{},{passive:false}); for (const t of ['pointerdown','pointerup','pointercancel','lostpointercapture','contextmenu']) addEventListener(t, e => (window.evs ??= []).push(t.replace('pointer','')+':'+(e.pointerId??'')+(e.target.id?'@'+e.target.id:'')), true)`);
	await send("Emulation.setPageScaleFactor", { pageScaleFactor: 1 });
	await ev("scrollTo(0,0)"); await ev("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,500))))");
	try { await f(); } catch (e) { console.log(name, "ERR", e.message); }
	if (Object.keys(pts).length) await cancel();
	await sleep(100);
	console.log(name.padEnd(34), (await ev("JSON.stringify(log.map(([t,v])=>t+v))")).replaceAll('"', ""), process.env.EVS ? await ev("(window.evs||[]).join(' ')+' | '+JSON.stringify([innerWidth,visualViewport.scale,scrollY,document.querySelector('#track').getBoundingClientRect().toJSON()])") : "");
}
if (!headed) {
await sc("A thumb, tap track, thumb", "v=20", async () => { await down(1, 20); await move(1, 50); await down(2, 60); await up(2); await move(1, 70); await up(1); });
await sc("B track, thumb takes over", "v=20", async () => { await down(1, 50); await down(2, 50); await up(1); await move(2, 60); await move(2, 70); await up(2); });
await sc("B' real track then thumb", "v=20", async () => { await down(1, 50); await move(1, 55); await down(2, 55); await move(1, 58); await up(1); await move(2, 70); await up(2); });
await sc("A color", "color&v=20", async () => { await down(1, 20); await move(1, 50); await down(2, 70); await up(2); await move(1, 80); await up(1); });
await sc("A rtl", "rtl&v=20", async () => { await down(1, 80); await move(1, 50); await down(2, 40); await up(2); await move(1, 30); await up(1); });
await sc("A vertical", "vertical&v=20", async () => { await down(1, 80); await move(1, 50); await down(2, 40); await up(2); await move(1, 30); await up(1); });
await sc("B vertical", "vertical&v=20", async () => { await down(1, 50); await down(2, 50); await up(1); await move(2, 40); await up(2); });
await sc("A rtl inverted", "rtl&inv&v=20", async () => { await down(1, 20); await move(1, 50); await down(2, 60); await up(2); await move(1, 70); await up(1); });
await sc("two thumbs independent", "v=20,80", async () => { await down(1, 20); await down(2, 80); await move(1, 30); await move(2, 70); await up(1); await move(2, 65); await up(2); });
await sc("track+track, two thumbs", "v=20,80", async () => { await down(1, 30); await down(2, 70); await move(1, 35); await move(2, 65); await up(2); await up(1); });
await sc("thumb0 + track near thumb1", "v=20,80", async () => { await down(1, 20); await down(2, 70); await move(1, 30); await move(2, 60); await up(1); await up(2); });
await sc("3 pointers", "v=20,80", async () => { await down(1, 20); await down(2, 80); await move(1, 30); await down(3, 40); await move(1, 10); await up(1); await move(3, 45); await up(2); await up(3); });
await sc("touch cancel, both", "v=20,80", async () => { await down(1, 20); await down(2, 80); await move(1, 30); await move(2, 70); await cancel(); });
await sc("cancel after handover", "v=20", async () => { await down(1, 20); await move(1, 50); await down(2, 60); await cancel(); });
await sc("track touch turns into scroll", "scroll&v=20", async () => { await down(1, 40); for (let y = 0; y < 12; y++) { await send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 260, y: 110 - y * 8, id: 1 }] }); await sleep(20); } pts = {}; await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); });
await sc("releasePointerCapture (thumb)", "v=20", async () => { await ev("document.querySelector('#t0').addEventListener('pointerdown',e=>window.pid=e.pointerId)"); await down(1, 20); await move(1, 40); await ev("document.querySelector('#t0').releasePointerCapture(pid)"); await move(1, 50); await up(1); });
await sc("remove thumb1 mid-drag", "v=20,80", async () => { await down(1, 80); await move(1, 70); await ev("setThumbs([0])"); await move(1, 60); await up(1); await down(2, 20); await move(2, 30); await up(2); });
await sc("remove thumb1, track drag", "v=20,80", async () => { await down(1, 70); await ev("setThumbs([0])"); await move(1, 60); await up(1); await down(2, 20); await move(2, 30); await up(2); });
await sc("disable mid-drag", "v=20", async () => { await down(1, 20); await move(1, 40); await ev("setDisabled(true)"); await sleep(50); await move(1, 50); await up(1); });
await sc("disable + handover", "v=20", async () => { await down(1, 20); await move(1, 40); await ev("setDisabled(true)"); await sleep(50); await down(2, 60); await up(2); await up(1); });
await sc("keyboard mid-drag", "v=20", async () => { await down(1, 20); await move(1, 40); await key("ArrowRight"); await up(1); await ev("document.activeElement.blur()"); });
await sc("keyboard + Tab mid-drag", "v=20,80", async () => { await down(1, 20); await move(1, 40); await key("ArrowRight"); await key("Tab"); await up(1); await ev("document.activeElement.blur()"); });
await sc("keyboard only", "v=20", async () => { await ev("document.querySelector('#t0').focus()"); await key("ArrowRight"); await key("ArrowRight"); await ev("document.activeElement.blur()"); });
}
touchOn = false;
await sc("mouse drag", "v=20", async () => { await mouse("mousePressed", 20, { button: "left", buttons: 1, clickCount: 1 }); await mouse("mouseMoved", 40, { button: "left", buttons: 1 }); await mouse("mouseReleased", 40, { button: "left", clickCount: 1 }); });
await sc("right button on thumb", "v=20", async () => { await mouse("mousePressed", 20, { button: "right", buttons: 2, clickCount: 1 }); await mouse("mouseMoved", 30, { button: "right", buttons: 2 }); await mouse("mouseReleased", 30, { button: "right", clickCount: 1 }); });
await sc("right button during left drag", "v=20", async () => { await mouse("mousePressed", 20, { button: "left", buttons: 1, clickCount: 1 }); await mouse("mouseMoved", 40, { button: "left", buttons: 1 }); await mouse("mousePressed", 40, { button: "right", buttons: 3, clickCount: 1 }); await mouse("mouseReleased", 40, { button: "right", buttons: 1, clickCount: 1 }); await mouse("mouseMoved", 50, { button: "left", buttons: 1 }); await mouse("mouseReleased", 50, { button: "left", clickCount: 1 }); });
ws.close(); ch.kill(); setTimeout(() => process.exit(), 500);
