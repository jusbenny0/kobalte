import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { I18nProvider } from "@k/i18n/index.tsx";
import * as N from "@k/number-field/index.tsx";
const w = window as any;
const q = new URLSearchParams(location.search);
const c: string[] = (w.c = []);
const m = q.get("m") ?? "un";
const o = JSON.parse(q.get("o") ?? "{}");
const App = () => {
	const [v, setV] = createSignal<any>(q.has("v") ? JSON.parse(q.get("v")!) : "");
	const [r, setR] = createSignal<any>(q.has("v") ? JSON.parse(q.get("v")!) : m === "rawundef" ? undefined : Number.NaN);
	const [fo, setFo] = createSignal<any>(o.formatOptions);
	const [dis, setDis] = createSignal(false);
	w.setV = setV; w.setR = setR; w.setFo = setFo; w.setDis = setDis;
	const ch = (x: any) => {
		c.push("C:" + JSON.stringify(x));
		if (m === "str") setV(x);
		if (m === "round") setV(x === "" ? "" : Number.isNaN(Number(x)) ? x : Math.round(Number(x)));
		if (m === "strip") setV(String(x).replace(/[^0-9]/g, ""));
	};
	const rc = (x: number) => { c.push("R:" + x); if (m === "raw" || m === "rawundef") setR(x); if (m === "rawround") setR(Math.round(x)); };
	const p: any = { name: "a", ...o, onChange: ch, onRawValueChange: rc,
		get formatOptions() { return fo(); }, get disabled() { return dis(); } };
	if (["str", "round", "strip"].includes(m)) Object.defineProperty(p, "value", { enumerable: true, get: () => v() });
	else if (m.startsWith("raw")) Object.defineProperty(p, "rawValue", { enumerable: true, get: () => r() });
	else if (q.has("v")) p.defaultValue = JSON.parse(q.get("v")!);
	return <form onSubmit={(e: any) => { e.preventDefault(); c.push("SUBMIT:" + new FormData(e.currentTarget).get("a")); }}>
		<N.Root {...p}><N.Input id="i" type={(q.get("t") ?? "text") as any} onChange={() => { c.push("change"); }} /><N.HiddenInput id="h" /><N.IncrementTrigger id="up">+</N.IncrementTrigger></N.Root>
		<button type="submit" id="s">s</button><button type="reset" id="reset">r</button><button type="button" id="b">b</button>
	</form>;
};
const [loc, setLoc] = createSignal(q.get("l") ?? "en-US"); w.setLoc = setLoc;
render(() => <I18nProvider locale={loc()}><App /></I18nProvider>, document.getElementById("root")!);
