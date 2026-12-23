import { render } from "@solidjs/web";
import { createSignal, For } from "solid-js";
import { I18nProvider } from "../src/i18n";
import * as Slider from "../src/slider";
import * as ColorSlider from "../src/color-slider";
import { parseColor } from "@solid-primitives/utils/colors";
const w = window as any;
const q = new URLSearchParams(location.search);
w.log = []; const rec = (t: string) => (v: any) => w.log.push([t, Array.isArray(v) ? [...v] : String(v)]);
const vertical = q.has("vertical");
const init = (q.get("v") ?? "20").split(",").map(Number);
function App() {
	const [thumbs, setThumbs] = createSignal(init.map((_, i) => i));
	const [disabled, setDisabled] = createSignal(false);
	w.setThumbs = setThumbs; w.setDisabled = setDisabled;
	const size = vertical ? { height: "400px", width: "20px" } : { width: "400px", height: "20px" };
	const ts = { width: "30px", height: "30px", background: "red" };
	if (q.has("color")) return <ColorSlider.Root channel="red" defaultValue={parseColor("rgb(51, 0, 0)")} onChange={rec("c")} onChangeEnd={rec("END")}><ColorSlider.Track id="track" style={{ ...size, margin: "100px", position: "relative" }}><ColorSlider.Thumb id="t0" style={ts}><ColorSlider.Input /></ColorSlider.Thumb></ColorSlider.Track></ColorSlider.Root>;
	return <I18nProvider locale={q.has("rtl") ? "ar" : "en"}><Slider.Root orientation={vertical ? "vertical" : "horizontal"} inverted={q.has("inv")} disabled={disabled()} defaultValue={init} onChange={rec("c")} onChangeEnd={rec("END")}>
		<Slider.Track id="track" style={{ ...size, margin: "100px", background: "#aaa", position: "relative" }}>
			<For each={thumbs()}>{(i) => <Slider.Thumb id={`t${i}`} style={ts}><Slider.Input /></Slider.Thumb>}</For>
		</Slider.Track></Slider.Root></I18nProvider>;
}
render(() => <App />, document.getElementById("root")!);
if (!q.has("scroll")) document.documentElement.style.touchAction = "none";
w.ready = true;
