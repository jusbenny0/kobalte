import { render } from "@solidjs/web";
import * as HoverCard from "../src/hover-card/index.tsx";
import * as Popover from "../src/popover/index.tsx";
import * as Tooltip from "../src/tooltip/index.tsx";
const w = window as any;
w.calls = []; w.open = null;
const q = new URLSearchParams(location.search);
const kind = q.get("k");
if (q.has("hide")) document.head.insertAdjacentHTML("beforeend", "<style>#c[data-closed]{display:none}</style>");
const C: any = { Popover, Tooltip, HoverCard }[kind as string];
const rec = kind === "HoverCard" ? {} : { onCurrentPlacementChange: (p: string) => w.calls.push(p) };
render(() => (
	<C.Root forceMount={q.has("force")} defaultOpen closeDelay={0} placement="bottom" onOpenChange={(o: boolean) => { w.open = o; }} {...rec}>
		<C.Trigger style="position:absolute;top:600px;left:300px;width:100px;height:20px">T</C.Trigger>
		<C.Portal><C.Content id="c" style="width:100px;height:100px;background:#ccc">c</C.Content></C.Portal>
	</C.Root>
), document.getElementById("app")!);
