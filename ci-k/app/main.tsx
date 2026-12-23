import { render } from "@solidjs/web";
import { createSignal, flush, Repeat, Show } from "solid-js";
import * as Rating from "@k/rating/index.tsx";
import { I18nProvider } from "@k/i18n/index.tsx";
const w = window as any;
const q = new URLSearchParams(location.search);
const [value, setValue] = createSignal<number>(Number(q.get("init") ?? 0));
const [count, setCount] = createSignal(5);
w.setValue = (v: number) => { setValue(v); flush(); };
w.setCount = (v: number) => { setCount(v); flush(); };
w.changes = [];
const vertical = q.get("o") === "vertical";
const App = () => {
	const base: any = { name: "stars", allowHalf: q.has("half"), orientation: vertical ? "vertical" : "horizontal", onChange: (v: number) => { w.changes.push(v); setValue(v); } };
	const own: any = q.has("controlled") ? { get value() { return value(); } } : { defaultValue: Number(q.get("init") ?? 0) };
	return (
		<form id="f" onSubmit={(e) => e.preventDefault()}>
			<Rating.Root {...base} {...own}>
				<Rating.Control style={`display:flex;flex-direction:${vertical ? "column" : "row"};gap:4px;padding:20px`}>
					<Repeat count={count()}>{() => <Rating.Item style="width:40px;height:40px;background:#ddd"><Rating.ItemControl>*</Rating.ItemControl></Rating.Item>}</Repeat>
				</Rating.Control>
				<Rating.HiddenInput id="h" />
			</Rating.Root>
			<button type="reset" id="reset">reset</button>
		</form>
	);
};
if (q.get("dir")) document.documentElement.dir = q.get("dir")!;
render(() => <Show when={q.get("l")} fallback={<App />}><I18nProvider locale={q.get("l")!}><App /></I18nProvider></Show>, document.getElementById("root")!);
