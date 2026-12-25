import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import { I18nProvider } from "../src/i18n/index.tsx";
import * as NumberField from "../src/number-field/index.tsx";

const q = new URLSearchParams(location.search);
const mode = q.get("mode") ?? "un";
const props = JSON.parse(q.get("props") ?? "{}");
const log: unknown[] = [];
(window as any).log = log;

function App() {
	const [v, setV] = createSignal<any>(q.has("init") ? JSON.parse(q.get("init")!) : mode === "raw" ? Number.NaN : "");
	(window as any).setV = setV;
	const num = (x: any) => (x === "" ? "" : Number(x));
	const extra: any =
		mode === "str"
			? { get value() { return v(); }, onChange: (x: any) => { log.push(["c", x]); setV(x); } }
			: mode === "num"
				? { get value() { return v(); }, onChange: (x: any) => { log.push(["c", x]); setV(num(x)); } }
				: mode === "raw"
					? { get rawValue() { return v(); }, onRawValueChange: (x: number) => { log.push(["r", String(x)]); setV(x); } }
					: { onChange: (x: any) => log.push(["c", x]), onRawValueChange: (x: number) => log.push(["r", String(x)]) };
	return (
		<I18nProvider locale={q.get("locale") ?? "en-US"}>
			<form onSubmit={(e: any) => { e.preventDefault(); log.push(["submit", new FormData(e.target).get("n")]); }}>
				<NumberField.Root name="n" {...props} {...extra}>
					<NumberField.Input id="i" type={(q.get("type") ?? "text") as any} />
					<NumberField.HiddenInput id="h" />
					<NumberField.IncrementTrigger id="inc">+</NumberField.IncrementTrigger>
				</NumberField.Root>
				<button type="reset" id="reset">r</button>
				{q.has("submit") && <button type="submit" id="sub">s</button>}<button type="button" id="other">o</button>
			</form>
		</I18nProvider>
	);
}
render(() => <App />, document.getElementById("root")!);
