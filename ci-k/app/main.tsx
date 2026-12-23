import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import * as Popover from "@k/popover/index.tsx";
import * as Tooltip from "@k/tooltip/index.tsx";
import * as HoverCard from "@k/hover-card/index.tsx";
import * as DropdownMenu from "@k/dropdown-menu/index.tsx";
import * as Select from "@k/select/index.tsx";
const w = window as any;
w.calls = [];
const q = new URLSearchParams(location.search);
const kind = q.get("k")!;
const [open, setOpen] = createSignal(false);
const [placement, setPlacement] = createSignal<any>("bottom");
const [handler, setHandler] = createSignal<any>({ fn: (p: string) => w.calls.push(p) });
w.setOpen = (v: boolean) => { setOpen(v); flush(); };
w.setPlacement = (v: string) => { setPlacement(v); flush(); };
w.swap = () => { setHandler({ fn: (p: string) => w.calls.push("2:" + p) }); flush(); };
const box = "height:120px;width:160px;background:#ccc";
const P: any = Popover, T: any = Tooltip, H: any = HoverCard, D: any = DropdownMenu, S: any = Select;
const V: Record<string, () => any> = {
	popover: () => (
		<P.Root open={open()} onOpenChange={setOpen} placement={placement()} forceMount={q.has("force")} onCurrentPlacementChange={handler().fn}>
			<P.Trigger id="t">Trigger</P.Trigger>
			<P.Portal><P.Content id="c" style={{ height: "120px", width: "160px", display: open() ? "block" : "none" }}>{q.has("arrow") ? <P.Arrow /> : null}Content</P.Content></P.Portal>
		</P.Root>
	),
	tooltip: () => (
		<T.Root openDelay={0} closeDelay={0} gutter={30} placement="bottom">
			<T.Trigger id="t">Trigger</T.Trigger>
			<T.Portal><T.Content id="c" style={box}>Content</T.Content></T.Portal>
		</T.Root>
	),
	hovercard: () => (
		<H.Root openDelay={0} closeDelay={0} gutter={30} placement="bottom">
			<H.Trigger id="t" style="display:inline-block">Trigger</H.Trigger>
			<H.Portal><H.Content id="c" style={box}>Content</H.Content></H.Portal>
		</H.Root>
	),
	submenu: () => (
		<D.Root modal={false} onCurrentPlacementChange={undefined}>
			<D.Trigger id="t">Trigger</D.Trigger>
			<D.Portal><D.Content style="width:120px;background:#ccc">
				<D.Sub gutter={0}><D.SubTrigger id="st">Sub</D.SubTrigger><D.Portal><D.SubContent id="c" style={box}><D.Item>x</D.Item></D.SubContent></D.Portal></D.Sub>
				<D.Item id="other">Other</D.Item><D.Item>Other2</D.Item>
			</D.Content></D.Portal>
		</D.Root>
	),
	select: () => (
		<S.Root options={["a", "b"]} onCurrentPlacementChange={handler().fn} itemComponent={(p: any) => <S.Item item={p.item} style="height:60px">{p.item.rawValue}</S.Item>}>
			<S.Trigger id="t"><S.Value>{() => "v"}</S.Value></S.Trigger>
			<S.Portal><S.Content id="c"><S.Listbox /></S.Content></S.Portal>
		</S.Root>
	),
};
render(() => <div style="height:3000px"><div id="spacer" style="height:900px" /><div id="row" style="padding-left:200px">{V[kind]()}</div></div>, document.getElementById("root")!);
