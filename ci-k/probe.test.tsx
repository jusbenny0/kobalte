import { installPointerEvent } from "@kobalte/tests";
import { fireEvent, render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { vi } from "vitest";
import * as A from "../color-area/index.tsx";
import * as P from "../color-picker/index.tsx";
import * as W from "../color-wheel/index.tsx";
import * as S from "../slider/index.tsx";
import { parseColor } from "@solid-primitives/utils/colors";
function stubPointerCapture() {
	const captured = new Set<number>();
	const proto = HTMLElement.prototype as any;
	const original = {
		set: proto.setPointerCapture,
		has: proto.hasPointerCapture,
		release: proto.releasePointerCapture,
	};
	beforeEach(() => {
		captured.clear();
		proto.setPointerCapture = (id: number) => captured.add(id);
		proto.hasPointerCapture = (id: number) => captured.has(id);
		proto.releasePointerCapture = (id: number) => captured.delete(id);
	});
	afterEach(() => {
		proto.setPointerCapture = original.set;
		proto.hasPointerCapture = original.has;
		proto.releasePointerCapture = original.release;
	});
}
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
const Area = (p: any) => <A.Root data-testid="r" {...p}><A.Background data-testid="bg"><A.Thumb data-testid="t"><A.HiddenInputX data-testid="x" /><A.HiddenInputY data-testid="y" /></A.Thumb></A.Background></A.Root>;
const Wheel = (p: any) => <W.Root data-testid="r" {...p}><W.Track data-testid="bg"><W.Thumb data-testid="t"><W.Input data-testid="x" /></W.Thumb></W.Track></W.Root>;
const Slid = (p: any) => <S.Root data-testid="r" {...p} defaultValue={[40]}><S.Track data-testid="bg"><S.Thumb data-testid="t"><S.Input data-testid="x" /></S.Thumb></S.Track></S.Root>;
const col = () => parseColor("hsl(120, 40%, 30%)");
const size = (el: HTMLElement) => vi.spyOn(el, "getBoundingClientRect").mockReturnValue({ width: 100, height: 100, top: 0, left: 0, right: 100, bottom: 100 } as DOMRect);
const down = (t: any, x: number, y: number) => { fireEvent.pointerDown(t, { pointerId: 1, clientX: x, clientY: y }); flush(); };
const move = (t: any, x: number, y: number) => { fireEvent.pointerMove(t, { pointerId: 1, clientX: x, clientY: y }); flush(); };
const up = (t: any) => { fireEvent.pointerUp(t, { pointerId: 1, clientX: 20, clientY: 20 }); flush(); };
describe("probe", () => {
	installPointerEvent(); stubPointerCapture();
	for (const [n, C] of [["area", Area], ["wheel", Wheel]] as const) {
		it(`${n}: shift+arrows and dir=rtl ignored, key not prevented, focusable`, () => {
			const ch = vi.fn(); const r = render(() => <C readOnly defaultValue={col()} onChange={ch} />); flush();
			const t = r.getByTestId("t"); t.focus(); expect(t).toHaveFocus();
			const before = (r.getByTestId("x") as any).value;
			for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) { expect(fireEvent.keyDown(t, { key, shiftKey: true })).toBe(true); flush(); }
			expect(ch).not.toHaveBeenCalled(); expect((r.getByTestId("x") as any).value).toBe(before);
		});
		it(`${n}: readOnly off again edits, disabled unchanged`, () => {
			const [ro, set] = createSignal(true); const ch = vi.fn();
			const r = render(() => <C readOnly={ro()} defaultValue={col()} onChange={ch} />); flush();
			set(false); flush(); fireEvent.keyDown(r.getByTestId("t"), { key: "ArrowUp" }); flush(); expect(ch).toHaveBeenCalledTimes(1);
			r.unmount();
			const c2 = vi.fn(); const d = render(() => <C disabled defaultValue={col()} onChange={c2} />); flush(); size(d.getByTestId("bg"));
			fireEvent.keyDown(d.getByTestId("t"), { key: "ArrowUp" }); down(d.getByTestId("bg"), 20, 20); up(d.getByTestId("bg")); expect(c2).not.toHaveBeenCalled();
		});
		it(`${n}: bound in ColorPicker, own readOnly and picker readOnly`, () => {
			for (const own of [true, false]) {
				const ch = vi.fn(), end = vi.fn(), cc = vi.fn();
				const r = render(() => <P.Root readOnly={!own} defaultValue={col()} onChange={ch} onChangeEnd={end}><C readOnly={own} onChange={cc} /></P.Root>); flush(); size(r.getByTestId("bg"));
				fireEvent.keyDown(r.getByTestId("t"), { key: "ArrowUp" }); flush(); down(r.getByTestId("bg"), 20, 20); move(r.getByTestId("bg"), 60, 70); up(r.getByTestId("bg"));
				console.log(`PICKER ${n} own=${own} picker change ${ch.mock.calls.length} end ${end.mock.calls.length} child onChange ${cc.mock.calls.length}`);
				expect(ch).not.toHaveBeenCalled(); expect(end).not.toHaveBeenCalled(); r.unmount();
			}
		});
	}
	for (const [n, C] of [["area", Area], ["wheel", Wheel], ["slider", Slid]] as const)
		for (const prop of ["readOnly", "disabled"])
			it(`${n}: gesture started ${prop}, turned off midway`, () => {
				const [on, set] = createSignal(true); const ch = vi.fn(), end = vi.fn();
				const r = render(() => <C {...{ get [prop]() { return on(); } }} defaultValue={col()} onChange={ch} onChangeEnd={end} />); flush();
				const bg = r.getByTestId("bg"); size(bg); down(bg, 20, 20); set(false); flush(); move(bg, 60, 80); up(bg);
				console.log(`MIDWAY ${n} ${prop}: change ${ch.mock.calls.length} end ${end.mock.calls.length}`);
			});
	it("strict reads", () => {
		const w = vi.spyOn(console, "warn"); const e = vi.spyOn(console, "error");
		const r = render(() => <><Area readOnly defaultValue={col()} /></>); flush(); size(r.getByTestId("bg"));
		fireEvent.keyDown(r.getByTestId("t"), { key: "ArrowUp" }); down(r.getByTestId("bg"), 20, 20); up(r.getByTestId("bg"));
		fireEvent.change(r.getByTestId("x"), { target: { value: "60" } }); flush();
		expect(w).not.toHaveBeenCalled(); expect(e).not.toHaveBeenCalled();
	});
});
