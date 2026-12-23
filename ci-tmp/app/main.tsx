import { render } from "@solidjs/web";
import { createSignal } from "solid-js";
import * as Menubar from "@k/menubar/index.tsx";
import * as DropdownMenu from "@k/dropdown-menu/index.tsx";
import * as NavigationMenu from "@k/navigation-menu/index.tsx";
const w = window as any; w.calls = [];
const kind = new URLSearchParams(location.search).get("k")!;
const log = (n: string) => (v: any) => { w.calls.push(`${n}=${v}`); };
const M = (p: any) => <Menubar.Menu value={p.value} {...(p.menu ?? {})}>
 <Menubar.Trigger id={p.id} {...(p.trigger ?? {})}><span>{p.id}</span> <b id={`${p.id}-in`}>x</b></Menubar.Trigger>
 <Menubar.Portal><Menubar.Content><Menubar.Item id={`${p.id}1`}>{p.id}1</Menubar.Item><Menubar.Item id={`${p.id}2`}>{p.id}2</Menubar.Item></Menubar.Content></Menubar.Portal></Menubar.Menu>;
const V: Record<string, () => any> = {
 menubar: () => <Menubar.Root onValueChange={log("v")}><M id="A" value="a" menu={{ onOpenChange: log("A") }}/><M id="B" value="b" menu={{ onOpenChange: log("B") }}/><M id="C" value="c"/></Menubar.Root>,
 controlled: () => { const [v, s] = createSignal<any>(null); return <Menubar.Root value={v()} onValueChange={(x: any) => { log("v")(x); s(x ?? null); }}><M id="A" value="a"/><M id="B" value="b"/></Menubar.Root>; },
 pinned: () => <Menubar.Root value="a" onValueChange={log("v")}><M id="A" value="a"/><M id="B" value="b"/></Menubar.Root>,
 // point 3: the props of a menu come from an object that is rebuilt on every change
 objectprops: () => { const [o, s] = createSignal(false); const C = (p: any) => <Menubar.Root onValueChange={log("v")}><Menubar.Menu open={p.o?.open} onOpenChange={p.o?.onOpenChange} value={p.o?.value}><Menubar.Trigger id="A">A</Menubar.Trigger><Menubar.Portal><Menubar.Content><Menubar.Item id="A1">A1</Menubar.Item></Menubar.Content></Menubar.Portal></Menubar.Menu></Menubar.Root>;
  return <C o={{ open: o(), onOpenChange: (x: boolean) => { log("A")(x); s(x); } }}/>; },
 objectvalue: () => { const [o, s] = createSignal<any>({ value: null }); const C = (p: any) => <Menubar.Root value={p.o.value} onValueChange={p.o.onValueChange}><M id="A" value="a"/><M id="B" value="b"/></Menubar.Root>;
  return <C o={{ value: o().value, onValueChange: (x: any) => { log("v")(x); s({ value: x ?? null }); } }}/>; },
 disabled: () => <Menubar.Root><M id="A" value="a"/><M id="B" value="b" trigger={{ disabled: true }}/></Menubar.Root>,
 link: () => <Menubar.Root onValueChange={log("v")}><M id="A" value="a"/><Menubar.Trigger as="a" href="#go" id="B">B</Menubar.Trigger></Menubar.Root>,
 linkmenu: () => <Menubar.Root><M id="A" value="a"/><M id="B" value="b" trigger={{ as: "a", href: "#go" }}/></Menubar.Root>,
 dropdown: () => <DropdownMenu.Root modal={false}><DropdownMenu.Trigger id="A">A</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content><DropdownMenu.Item id="A1">A1</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>,
 navigation: () => <NavigationMenu.Root delayDuration={50} skipDelayDuration={100}>{["A", "B"].map(i => <NavigationMenu.Menu value={i}><NavigationMenu.Trigger id={i}>{i}</NavigationMenu.Trigger><NavigationMenu.Portal><NavigationMenu.Content><NavigationMenu.Item id={`${i}1`}>{i}1</NavigationMenu.Item></NavigationMenu.Content></NavigationMenu.Portal></NavigationMenu.Menu>)}<NavigationMenu.Viewport/></NavigationMenu.Root>,
};
render(() => <div style="padding:100px">{V[kind]()}<button id="out" style="position:fixed;left:600px;top:500px">out</button></div>, document.getElementById("root")!);
