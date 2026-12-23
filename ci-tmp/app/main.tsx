import { parseColor } from "@solid-primitives/utils/colors";
import { render } from "@solidjs/web";
import * as A from "@k/color-area/index.tsx";
import * as W from "@k/color-wheel/index.tsx";
const ro = new URLSearchParams(location.search).get("ro") === "1";
const log: string[] = ((window as any).log = []);
const p = (n: string) => ({
	readOnly: ro,
	onChange: (c: any) => log.push(`${n} change ${c.toString("hsl")}`),
	onChangeEnd: (c: any) => log.push(`${n} end ${c.toString("hsl")}`),
});
render(() => <form id="f">
	<A.Root {...p("area")} xName="ax" yName="ay" defaultValue={parseColor("hsl(120, 40%, 30%)")}>
		<A.Background id="ab" style={{ position: "relative", width: "200px", height: "200px" }}>
			<A.Thumb id="at" style={{ display: "block", width: "20px", height: "20px" }}><A.HiddenInputX /><A.HiddenInputY /></A.Thumb>
		</A.Background>
	</A.Root>
	<W.Root {...p("wheel")} name="w" defaultValue={parseColor("hsl(120, 50%, 50%)")}>
		<W.Track id="wb" style={{ position: "relative", width: "200px", height: "200px" }}>
			<W.Thumb id="wt" style={{ display: "block", width: "20px", height: "20px" }}><W.Input /></W.Thumb>
		</W.Track>
	</W.Root>
</form>, document.getElementById("root")!);
