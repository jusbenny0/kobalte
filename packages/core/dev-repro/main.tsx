import { render } from "@solidjs/web";
import { For } from "solid-js";
import * as Accordion from "../src/accordion";
import * as Combobox from "../src/combobox";
import * as Dialog from "../src/dialog";
import * as DropdownMenu from "../src/dropdown-menu";
import * as Listbox from "../src/listbox";
import * as Popover from "../src/popover";
import * as Select from "../src/select";
import * as Tabs from "../src/tabs";
const w = window as any;
w.log = [];
const q = new URLSearchParams(location.search);
const c = q.get("c")!;
const O = ["a", "b", "c"];
const rec = (t: string) => (v: any) => w.log.push(`${t}:${JSON.stringify(v)}`);
const Acc = (p: any) => (
	<Accordion.Root defaultValue={["one"]} onChange={rec("acc")} {...p}>
		<For each={["one", "two", "three"]}>{(v) => (
			<Accordion.Item value={v}>
				<Accordion.Header><Accordion.Trigger id={`t-${v}`}>{v}</Accordion.Trigger></Accordion.Header>
				<Accordion.Content>{v === "one" ? (p.inner?.() ?? <input id="inp" />) : v}</Accordion.Content>
			</Accordion.Item>
		)}</For>
	</Accordion.Root>
);
const cases: Record<string, () => any> = {
	single: () => <Acc />,
	collapsible: () => <Acc collapsible />,
	multiple: () => <Acc multiple defaultValue={["one", "two"]} />,
	nested: () => (
		<Accordion.Root collapsible defaultValue={["o"]} onChange={rec("outer")}>
			<Accordion.Item value="o">
				<Accordion.Header><Accordion.Trigger id="outer">outer</Accordion.Trigger></Accordion.Header>
				<Accordion.Content><Acc collapsible /></Accordion.Content>
			</Accordion.Item>
		</Accordion.Root>
	),
	handler: () => <Acc collapsible onKeyDown={(e: KeyboardEvent) => rec("user")(e.key)} />,
	prevented: () => <Acc collapsible onKeyDown={(e: KeyboardEvent) => e.preventDefault()} />,
	listbox: () => <Listbox.Root id="lb" options={O} selectionMode="multiple" defaultValue={["a"]} onChange={(v: any) => rec("lb")([...v])} renderItem={(i: any) => <Listbox.Item id={`o-${i.key}`} item={i}>{i.rawValue}</Listbox.Item>} />,
	tabs: () => <Tabs.Root defaultValue="a" onChange={rec("tabs")}><Tabs.List><For each={O}>{(o) => <Tabs.Trigger id={`tab-${o}`} value={o}>{o}</Tabs.Trigger>}</For></Tabs.List></Tabs.Root>,
	select: () => <Select.Root options={O} defaultValue="a" onChange={rec("sel")} onOpenChange={rec("selOpen")} itemComponent={(p: any) => <Select.Item item={p.item}>{p.item.rawValue}</Select.Item>}><Select.Trigger id="sel">s</Select.Trigger><Select.Portal><Select.Content><Select.Listbox /></Select.Content></Select.Portal></Select.Root>,
	combobox: () => <Combobox.Root options={O} defaultValue="a" onChange={rec("cb")} onOpenChange={(v: any) => rec("cbOpen")(v)} itemComponent={(p: any) => <Combobox.Item item={p.item}>{p.item.rawValue}</Combobox.Item>}><Combobox.Control><Combobox.Input id="cb" /><Combobox.Trigger /></Combobox.Control><Combobox.Portal><Combobox.Content><Combobox.Listbox /></Combobox.Content></Combobox.Portal></Combobox.Root>,
	menu: () => <DropdownMenu.Root onOpenChange={rec("menuOpen")}><DropdownMenu.Trigger id="menu">m</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content><DropdownMenu.Item>x</DropdownMenu.Item><DropdownMenu.Item>y</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>,
};
const body = cases[c];
const App = () => q.get("in") === "popover"
	? <Popover.Root onOpenChange={rec("LAYER")}><Popover.Trigger id="open">open</Popover.Trigger><Popover.Portal><Popover.Content id="layer">{body()}</Popover.Content></Popover.Portal></Popover.Root>
	: <Dialog.Root onOpenChange={rec("LAYER")}><Dialog.Trigger id="open">open</Dialog.Trigger><Dialog.Portal><Dialog.Content id="layer">{body()}</Dialog.Content></Dialog.Portal></Dialog.Root>;
render(() => <App />, document.getElementById("root")!);
w.ready = true;
