import { render } from "@solidjs/web";
import { createSignal, For } from "solid-js";
import * as Slider from "../src/slider";
const w = window as any;
const q = new URLSearchParams(location.search);
w.log = [];
const [v, setV] = createSignal((q.get("v") ?? "20,80").split(",").map(Number));
const T = (p: { id: string }) => (
	<Slider.Thumb id={p.id} style={{ width: "20px", height: "20px", background: "red" }}><Slider.Input /></Slider.Thumb>
);
render(() => (
	<Slider.Root value={v()} onChange={(x: number[]) => { w.log.push(`c${x}`); setV(x); }} onChangeEnd={(x: number[]) => w.log.push(`END${x}`)}>
		<Slider.Track id="track" style={{ width: "400px", height: "20px", margin: "100px", background: "#aaa", position: "relative", "touch-action": q.has("scroll") ? "auto" : "none" }}>
			{q.has("byvalue") ? <For each={v()}>{(_, i) => <T id={`t${i()}`} />}</For> : <For each={v()} keyed={false}>{(_, i) => <T id={`t${i}`} />}</For>}
		</Slider.Track>
	</Slider.Root>
), document.getElementById("root")!);
w.ready = true;
