import http from "http"; import fs from "fs"; import * as pw from "playwright";
const D = process.env.OUTS;
http.createServer((q, r) => { let u = q.url.split("?")[0]; if (u.endsWith("/")) u += "index.html"; try { const b = fs.readFileSync(D + u); r.setHeader("content-type", u.endsWith("js") ? "text/javascript" : "text/html"); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(41999);
const K = [];
for (const m of ["raw", "rawundef"]) for (const f of [true, false]) for (const t of ["1.5", "1.05", "-3", ".5", "1234.5"]) K.push([`${m} f=${f} ${t}`, { m, o: { format: f } }, [...t, "<blur>"]]);
for (const t of ["1,234.5"]) for (const m of ["un", "str", "raw"]) for (const f of [true, false]) K.push([`${m} f=${f} ${t}`, { m, o: { format: f } }, [...t, "<blur>"]]);
const e = (s) => ["eval", s];
K.push(
 ["submit Enter 1.50", {}, [..."1.50", "Enter"]], ["submit Enter over max", { o: { maxValue: 10 } }, [..."99.5", "Enter"]], ["submit Enter minus", {}, ["-", "Enter"]], ["submit Enter minus plain", { o: { format: false } }, ["-", "Enter"]],
 ["requestSubmit bez bluru", { o: { maxValue: 10 } }, [..."1234.5", e("document.forms[0].requestSubmit()")]],
 ["rawround 1.6", { m: "rawround" }, [..."1.6", "<blur>"]], ["round 1.6", { m: "round" }, [..."1.6", "<blur>"]], ["round plain", { m: "round", o: { format: false } }, [..."1.4", "2", "<blur>"]],
 ["strip 1.5-", { m: "strip" }, [..."1.5", "<blur>"]],
 ["zastaraly text str", { m: "str" }, [..."1.", e("setV(7000)"), "<blur>", e("setV(1)")]],
 ["zastaraly text str 1234", { m: "str" }, [..."1234", e("setV(5)"), "<blur>", e("setV(1234)")]],
 ["zastaraly text raw 1234", { m: "raw" }, [..."1234", e("setR(5)"), "<blur>", e("setR(1234)")]],
 ["rodic stejna hodnota", { m: "str" }, [..."1234", e("setV('1,234')"), "<blur>"]],
 ["formatOptions behem psani", {}, [..."1234.5", e("setFo({style:'currency',currency:'USD'})"), "<blur>"]],
 ["locale behem psani", {}, [..."1234.5", e("setLoc('de-DE')"), "<blur>"]], ["locale behem psani raw", { m: "raw" }, [..."1234.5", e("setLoc('de-DE')"), "<blur>"]],
 ["disabled behem psani", {}, [..."1234.", e("setDis(true)"), e("setDis(false)")]],
 ["fr mezera", { l: "fr-FR" }, [..."1 234,5", "<blur>"]], ["hi", { l: "hi-IN" }, [..."123456.5", "<blur>"]], ["ar tecka", { l: "ar-EG" }, [..."1.5", "<blur>"]], ["ar cislice", { l: "ar-EG" }, [..."١٫٥", "<blur>"]], ["de-CH", { l: "de-CH" }, [..."1234.5", "<blur>"]], ["sv minus", { l: "sv-SE" }, [..."-3,5", "<blur>"]],
 ["mena de", { l: "de-DE", o: { formatOptions: { style: "currency", currency: "EUR" } } }, [..."-12,5", "<blur>"]], ["mena uprava", { v: 5, o: { formatOptions: { style: "currency", currency: "USD" } } }, ["Backspace", "Backspace", "Backspace", ..."7.25", "<blur>"]],
 ["accounting", { o: { formatOptions: { style: "currency", currency: "USD", currencySign: "accounting" } } }, [..."(5)", "<blur>"]], ["procenta 12.5", { o: { formatOptions: { style: "percent", maximumFractionDigits: 1 } } }, [..."12.5", "<blur>"]], ["procenta uprava", { v: 0.45, o: { formatOptions: { style: "percent" } } }, ["Backspace", "Backspace", "7", "<blur>"]],
 ["min 0 plain .5", { o: { format: false, minValue: 0 } }, [..."-.5", "<blur>"]], ["mezera plain", { o: { format: false } }, [" ", "<blur>"]], ["1e5 plain", { o: { format: false } }, [..."1e5", "<blur>"]], ["krok .1", { o: { step: 0.1 } }, [..."1.05", "ArrowUp", "ArrowDown", "<blur>"]], ["PageUp Home End", { o: { minValue: -5, maxValue: 50 } }, [..."1.", "PageUp", "Home", "End"]],
 ["sipka z minus", {}, ["-", "ArrowDown", "<blur>"]], ["smazat vse", { v: 5 }, ["Backspace", "<blur>"]], ["smazat vse raw", { m: "raw", v: 5 }, ["Backspace", "<blur>"]],
 ["composition 1.5", {}, [e("0"), ["ime", "1"], ["ime", "1."], ["ime", "1.5"], "<blur>"]],
 ["reset po psani v=1000", { v: 1000 }, ["5", ".", "<reset>", "ArrowUp"]], ["reset raw", { m: "raw", v: 1000 }, [".", "<reset>"]],
);
const N = [];
for (const m of ["un", "str", "raw"]) for (const f of [true, false]) for (const t of ["1.5", "1.05", "-3", ".5", "1234.5"]) N.push([`number ${m} f=${f} ${t}`, { m, t: "number", o: { format: f } }, [...t, "<blur>"]]);
K.length = 0;
const M = { o: { maxValue: 100 } }, X = [..."150x"], Y = [..."1234x"];
for (const m of ["un", "str", "raw"]) K.push([`enter submit ${m}`, { m, ...M }, [...X, "Enter", "<blur>"]], [`blur ${m}`, { m, ...M }, [...X, "<blur>"]]);
K.push(["enter submit bez odmitnuti", M, [..."150", "Enter", "<blur>"]], ["enter pd odmitnuto", { pd: 1, ...M }, [...X, "Enter", "<blur>"]], ["enter pd", { pd: 1, ...M }, [..."150", "Enter", "<blur>"]],
 ["klik submit", M, [...X, "<s>"]], ["klik +", {}, [...Y, "<up>", "<blur>"]], ["klik + max", M, [...X, "<up>", "<blur>"]], ["kolecko", {}, [...Y, "<wheel>", "<blur>"]], ["sipka", {}, [...Y, "ArrowDown", "Enter", "<blur>"]], ["reset", { v: 7 }, [...Y, "<reset>", "<blur>"]],
 ["odpojeni", {}, [...Y, e("setShow(false)")]], ["odpojeni max str", { m: "str", ...M }, [...X, e("setShow(false)")]], ["odpojeni bez odmitnuti", M, [..."150", e("setShow(false)")]], ["odpojeni submitem", { us: 1, ...M }, [...X, "Enter"]],
 ["readOnly", M, [...X, e("setRo(true)"), "<blur>"]], ["readOnly enter", M, [...X, e("setRo(true)"), "Enter", "<blur>"]], ["readOnly bez odmitnuti", M, [..."150", e("setRo(true)"), "<blur>"]],
 ["disabled", M, [...X, e("setDis(true)"), "<blur>", e("setDis(false)")]], ["disabled bez odmitnuti", M, [..."150", e("setDis(true)"), "<blur>", e("setDis(false)")]],
 ["enter odjinud", M, [...X, "<blur>", "<benter>", ..."7", "<blur>"]], ["enter odjinud raw", { m: "raw" }, ["<benter>", ..."1.x", "<blur>"]],
 ["rodic drzi 5", { m: "noparent" }, [..."1x", "<blur>"]], ["rodic round", { m: "round" }, [..."1.6x", "<blur>"]], ["rodic tam a zpet", { m: "str" }, [...Y, e("setV(7000)"), e("setV('1234')"), "<blur>"]], ["rodic tam a zpet 2", { m: "str" }, [..."1234", e("setV(7000)"), e("setV('1234')"), "<blur>"]],
 ["vlozeni odmitnute", M, [..."150", e("document.execCommand('insertText', false, 'abc')"), "<blur>"]],
 ["ime odmitnute", {}, [..."1234", ["ime", "x"], ["imec", "x"], "Enter", "<blur>"]], ["ime ok", {}, [["ime", "1"], ["ime", "12"], ["imec", "1234."], "<blur>"]]);
for (const t of ["1234.5", "1.5", "150", "999"]) for (const f of [true, false]) K.push([`number f=${f} ${t}`, { t: "number", o: { format: f } }, [...t, "<blur>"]]);
const T = {};
for (const bn of process.env.BR.split(",")) for (const v of ["main", "prev", "fix"]) {
 const br = await pw[bn].launch();
 for (const [name, q, steps] of K) {
  const p = await br.newPage(); p.setDefaultTimeout(4000); const errs = []; p.on("pageerror", (x) => errs.push(x.message.slice(0, 90)));
  p.on("console", (x) => { if (x.type() === "error") errs.push("con " + x.text().slice(0, 90)); }); let out;
  try {
   const u = new URLSearchParams(); for (const k in q) u.set(k, k == "o" || k == "v" ? JSON.stringify(q[k]) : q[k]);
   await p.goto(`http://localhost:41999/${v}/?${u}`); const i = p.locator("#i"); await i.evaluate((x) => { x.focus(); if (x.type !== "number") x.setSelectionRange(x.value.length, x.value.length); });
   const seq = [];
   for (const s of steps) {
    if (Array.isArray(s) && s[0] === "eval") await p.evaluate(s[1]);
    else if (Array.isArray(s) && s[0] === "imec") { if (bn !== "chromium") continue; const c = await p.context().newCDPSession(p); await c.send("Input.insertText", { text: s[1] }); }
    else if (Array.isArray(s)) { if (bn !== "chromium") continue; const c = await p.context().newCDPSession(p); await c.send("Input.imeSetComposition", { text: s[1], selectionStart: s[1].length, selectionEnd: s[1].length }); }
    else if (s === "<blur>") await p.click("#b"); else if (s === "<s>") await p.click("#s"); else if (s === "<up>") await p.click("#up"); else if (s === "<benter>") { await p.focus("#b"); await p.keyboard.press("Enter"); } else if (s === "<wheel>") { await i.hover(); await p.mouse.wheel(0, -10); await p.waitForTimeout(80); } else if (s === "<reset>") await p.click("#reset");
    else if (s.length > 1) await p.keyboard.press(s); else await p.keyboard.type(s);
    await p.waitForTimeout(15); seq.push(await p.evaluate(() => document.querySelector("#i")?.value ?? "PRYC"));
   }
   out = seq.join(" > ") + ` [h=${await p.evaluate(() => document.querySelector("#h")?.value)}] ` + (await p.evaluate(() => c.join(" ")));
  } catch (x) { out = "ERR " + x.message.split("\n")[0].slice(0, 120); }
  if (errs.length) out += " !! " + [...new Set(errs)].join(" / ");
  (((T[name] ??= {})[out] ??= [])).push(bn[0] + ":" + v); await Promise.race([p.close(), new Promise((r) => setTimeout(r, 2000))]);
 }
 await Promise.race([br.close(), new Promise((r) => setTimeout(r, 5000))]);
}
for (const n in T) { console.log("## " + n); for (const o in T[n]) console.log("  " + T[n][o].join(",") + "  " + o); }
process.exit(0);
