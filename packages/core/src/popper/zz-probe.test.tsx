import { platform } from "@floating-ui/dom";
import { render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { vi } from "vitest";
import * as Popover from "../popover/index.tsx";
import * as Tooltip from "../tooltip/index.tsx";

const settle = async () => {
	flush();
	await new Promise((r) => setTimeout(r, 20));
	flush();
};
let rects: any;
const at = (y: number) =>
	rects.mockResolvedValue({
		reference: { x: 200, y, width: 100, height: 20 },
		floating: { x: 0, y: 0, width: 100, height: 100 },
	});
describe.each([
	["Popover", Popover],
	["Tooltip", Tooltip],
] as any[])("probe %s", (name: string, C: any) => {
	beforeEach(() => {
		vi.spyOn(platform, "getClippingRect").mockResolvedValue({ x: 0, y: 0, width: 600, height: 400 });
		rects = vi.spyOn(platform, "getElementRects");
		at(200);
	});
	afterEach(() => vi.restoreAllMocks());
	for (const force of [false, true])
		it(`forceMount=${force}`, async () => {
			const calls: string[] = [];
			const [open, setOpen] = createSignal(true);
			const [placement, setPlacement] = createSignal<any>("bottom-start");
			render(() => (
				<C.Root open={open()} forceMount={force} placement={placement()} onCurrentPlacementChange={(p: string) => calls.push(p)}>
					<C.Trigger>t</C.Trigger>
					<C.Portal><C.Content>c</C.Content></C.Portal>
				</C.Root>
			));
			await settle();
			const log = (s: string) => { console.log(`PROBE ${name} force=${force} ${s}: ${calls.length} ${[...new Set(calls)]}`); calls.length = 0; };
			log("mount");
			for (let i = 0; i < 4; i++) { window.dispatchEvent(new Event("resize")); await settle(); }
			log("4x resize");
			setPlacement("bottom-end"); await settle(); log("start->end");
			at(370); window.dispatchEvent(new Event("resize")); await settle(); log("flip");
			setOpen(false); await settle(); log("close");
			at(200); setOpen(true); await settle(); log("reopen moved back");
			window.dispatchEvent(new Event("resize")); await settle(); log("resize after reopen");
			setOpen(false); flush(); setOpen(true); await settle(); log("fast close+open");
		});
});
