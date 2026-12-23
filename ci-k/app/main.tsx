import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import * as Accordion from "@k/accordion/index.tsx";
import * as Dialog from "@k/dialog/index.tsx";
import * as Popover from "@k/popover/index.tsx";
import * as Tabs from "@k/tabs/index.tsx";
import * as ToggleGroup from "@k/toggle-group/index.tsx";
import * as Listbox from "@k/listbox/index.tsx";
import * as DropdownMenu from "@k/dropdown-menu/index.tsx";
const w = window as any;
w.log = [];
const q = new URLSearchParams(location.search);
const c = q.get("c")!, layer = q.get("in")!;
const A: any = Accordion, D: any = Dialog, P: any = Popover, T: any = Tabs, G: any = ToggleGroup, L: any = Listbox, M: any = DropdownMenu;
const Items = (p: any) => (["one", "two"].map((v) => (
	<A.Item value={p.p + v}>
		<A.Header><A.Trigger id={p.p + v} onKeyDown={p.tk}>{v}</A.Trigger></A.Header>
		<A.Content>{p.children?.(v) ?? v}</A.Content>
	</A.Item>)));
const ch = (v: any) => w.log.push(`change:${v}`);
const [val, setVal] = createSignal<string[]>(["a-one"]);
const Acc = (p: any) => <A.Root defaultValue={["a-one"]} onChange={ch} {...p}><Items p="a-" tk={p.tk}>{p.children}</Items></A.Root>;
const cases: Record<string, () => any> = {
	single: () => <Acc />,
	collapsible: () => <Acc collapsible />,
	collapsedCollapsible: () => <Acc collapsible defaultValue={[]} />,
	multiple: () => <Acc multiple defaultValue={["a-one", "a-two"]} />,
	controlled: () => <A.Root collapsible value={val()} onChange={(v: any) => { ch(v); setVal(v); }}><Items p="a-" /></A.Root>,
	controlledFixed: () => <A.Root collapsible value={["a-one"]} onChange={ch}><Items p="a-" /></A.Root>,
	nested: () => <Acc collapsible>{(v: string) => v === "one" ? <A.Root multiple defaultValue={["b-one"]} onChange={(x: any) => ch("in" + x)}><Items p="b-" /></A.Root> : v}</Acc>,
	input: () => <Acc collapsible>{(v: string) => v === "one" ? <><input id="inp" value="x" /><input id="srch" type="search" value="x" /></> : v}</Acc>,
	rootPrevent: () => <Acc collapsible onKeyDown={(e: any) => e.key === "Escape" && e.preventDefault()} />,
	triggerPrevent: () => <Acc collapsible tk={(e: any) => e.key === "Escape" && e.preventDefault()} />,
	tupleHandler: () => <Acc collapsible onKeyDown={[(d: any, e: any) => w.log.push(`tuple:${d}:${e.key}`), "D"]} />,
	accInTabs: () => <T.Root defaultValue="x"><T.List><T.Trigger id="tab" value="x">x</T.Trigger></T.List><T.Content value="x"><Acc collapsible /></T.Content></T.Root>,
	innerDialog: () => <Acc collapsible>{(v: string) => v === "one" ? <D.Root><D.Trigger id="in-open">o</D.Trigger><D.Portal><D.Content id="inner"><button id="in-btn">b</button></D.Content></D.Portal></D.Root> : v}</Acc>,
	innerMenu: () => <Acc collapsible>{(v: string) => v === "one" ? <M.Root><M.Trigger id="in-open">o</M.Trigger><M.Portal><M.Content id="inner"><M.Item id="in-btn">b</M.Item></M.Content></M.Portal></M.Root> : v}</Acc>,
	accInListbox: () => <L.Root id="lb" options={["p", "q"]} selectionMode="multiple" defaultValue={["p"]} onChange={(s: any) => ch("lb" + [...s])} renderItem={(i: any) => <L.Item item={i} id={"o-" + i.rawValue}>{i.rawValue === "p" ? <Acc collapsible /> : "q"}</L.Item>} />,
	accInMenu: () => <M.Root defaultOpen onOpenChange={(o: any) => ch("menu" + o)}><M.Trigger>m</M.Trigger><M.Portal><M.Content id="inner"><Acc collapsible /></M.Content></M.Portal></M.Root>,
	sibTabs: () => <T.Root defaultValue="x"><T.List><T.Trigger id="tab" value="x">x</T.Trigger></T.List></T.Root>,
	sibToggle: () => <G.Root defaultValue="x" onChange={ch}><G.Item id="tog" value="x">x</G.Item></G.Root>,
	sibListbox: () => <L.Root options={["p", "q"]} defaultValue={["p"]} onChange={(s: any) => ch("lb" + [...s])} renderItem={(i: any) => <L.Item item={i} id={"o-" + i.rawValue}>{i.rawValue}</L.Item>} />,
};
const App = () => {
	const body = cases[c];
	const oc = (o: boolean) => w.log.push(`open:${o}`);
	if (layer === "none") return <div id="layer">{body()}</div>;
	if (layer === "dialog") return <D.Root defaultOpen onOpenChange={oc}><D.Trigger id="open">open</D.Trigger><D.Portal><D.Content id="layer">{body()}</D.Content></D.Portal></D.Root>;
	return <P.Root defaultOpen onOpenChange={oc}><P.Trigger id="open">open</P.Trigger><P.Portal><P.Content id="layer">{body()}</P.Content></P.Portal></P.Root>;
};
window.addEventListener("keydown", (e) => { if (e.key === "Escape") setTimeout(() => w.log.push(`prevented:${e.defaultPrevented}`)); }, true);
render(() => <App />, document.getElementById("root")!);
flush();
