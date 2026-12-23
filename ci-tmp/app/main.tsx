import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { I18nProvider } from "@k/i18n/index.tsx";
import * as N from "@k/number-field/index.tsx";
const q = new URLSearchParams(location.search);
const log: any[] = ((window as any).log = []);
const raws: any[] = ((window as any).raws = []);
const mode = q.get("m") ?? "un";
const o: any = JSON.parse(q.get("o") ?? "{}");
if (o.allowedInput) o.allowedInput = new RegExp(o.allowedInput);
const App = () => {
	const [v, setV] = createSignal<any>(q.has("v") ? JSON.parse(q.get("v")!) : "");
	const [r, setR] = createSignal<any>(q.has("v") ? JSON.parse(q.get("v")!) : Number.NaN, { equals: Object.is } as any);
	(window as any).setV = (x: any) => setV(x);
	const num = (x: any) => typeof x === "number" ? x : x === "" ? Number.NaN : Number(String(x).replace(/,/g, ""));
	const p = () => mode === "un" ? { defaultValue: q.has("v") ? JSON.parse(q.get("v")!) : undefined }
		: mode === "str" ? { value: v(), onChange: (x: any) => { log.push(x); setV(x); } }
		: mode === "num" ? { value: v(), onChange: (x: any) => { log.push(x); setV(num(x)); } }
		: mode === "raw" ? { rawValue: r(), onRawValueChange: (x: any) => { log.push(String(x)); setR(x); } }
		: mode === "const" ? { value: v(), onChange: (x: any) => log.push(x) }
		: mode === "cap" ? { value: v(), onChange: (x: any) => { log.push(x); if (!(num(x) > 100)) setV(x); } }
		: {};
	const common = { onRawValueChange: (x: any) => raws.push(String(x)), ...(mode === "un" ? { onChange: (x: any) => log.push(x) } : {}) };
	return <form onSubmit={(e: any) => e.preventDefault()}>
		<N.Root name="a" {...common} {...o} {...p()}>
			<N.Input id="i" {...(q.has("t") ? { type: q.get("t") } : {})} onChange={() => { (window as any).changes = ((window as any).changes ?? 0) + 1; }} />
			<N.HiddenInput id="h" />
			<N.IncrementTrigger id="up">+</N.IncrementTrigger>
		</N.Root>
		<button type="reset" id="reset">r</button><button type="button" id="other">o</button>
	</form>;
};
render(() => <I18nProvider locale={q.get("l") ?? "en-US"}><App /></I18nProvider>, document.getElementById("root")!);
