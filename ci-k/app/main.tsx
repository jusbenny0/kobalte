import { render } from "@solidjs/web";
import { createSignal, Show } from "solid-js";
import * as Menubar from "@k/menubar/index.tsx";
import * as DropdownMenu from "@k/dropdown-menu/index.tsx";
import * as ContextMenu from "@k/context-menu/index.tsx";
import * as NavigationMenu from "@k/navigation-menu/index.tsx";
const w = window as any; w.calls = [];
const log = (n: string) => (v: any) => { w.calls.push(`${n}=${v}`); };
const kind = new URLSearchParams(location.search).get("k")!;
const M = (p: any) => <Menubar.Menu value={p.v} onOpenChange={log(p.id)} {...(p.menu ?? {})}>
  <Menubar.Trigger id={p.id} {...(p.trigger ?? {})}>{p.id}</Menubar.Trigger>
  <Menubar.Portal><Menubar.Content>
    <Menubar.Item id={`${p.id}1`} onSelect={() => w.calls.push(`sel${p.id}1`)}>{p.id}1</Menubar.Item>
    <Menubar.Sub><Menubar.SubTrigger id={`${p.id}S`}>sub</Menubar.SubTrigger><Menubar.Portal><Menubar.SubContent><Menubar.Item id={`${p.id}S1`}>deep</Menubar.Item></Menubar.SubContent></Menubar.Portal></Menubar.Sub>
  </Menubar.Content></Menubar.Portal></Menubar.Menu>;
const V: Record<string, () => any> = {
  plain: () => <Menubar.Root onValueChange={log("v")}><M id="A" /><M id="B" /><M id="C" /></Menubar.Root>,
  controlled: () => { const [v, s] = createSignal<any>(undefined); return <Menubar.Root value={v() ?? null} onValueChange={(x: any) => { log("v")(x); s(x); }}><M id="A" v="a" /><M id="B" v="b" /><M id="C" v="c" /></Menubar.Root>; },
  refuse: () => { const [v, s] = createSignal<any>(null); w.allowB = false; return <Menubar.Root value={v()} onValueChange={(x: any) => { log("v")(x); if (x !== "b" || w.allowB) s(x ?? null); }}><M id="A" v="a" /><M id="B" v="b" /></Menubar.Root>; },
  ctlopen: () => { const [o, s] = createSignal(false); return <Menubar.Root><M id="A" v="a" /><M id="B" v="b" menu={{ get open() { return o(); }, onOpenChange: (x: boolean) => { log("B")(x); s(x); } }} /></Menubar.Root>; },
  disabled: () => <Menubar.Root><M id="A" /><M id="B" trigger={{ disabled: true }} /><M id="C" /></Menubar.Root>,
  two: () => <><Menubar.Root><M id="A" /><M id="B" /></Menubar.Root><Menubar.Root><M id="C" /><M id="D" /></Menubar.Root></>,
  link: () => <Menubar.Root><M id="A" /><Menubar.Trigger as="a" id="B" href="#went">B</Menubar.Trigger><M id="C" /></Menubar.Root>,
  linkmenu: () => <Menubar.Root><M id="A" /><M id="B" trigger={{ as: "a", href: "#went" }} /></Menubar.Root>,
  div: () => <Menubar.Root><M id="A" trigger={{ as: "div" }} /><M id="B" trigger={{ as: "div" }} /></Menubar.Root>,
  autofocus: () => <Menubar.Root autoFocusMenu><M id="A" /><M id="B" /></Menubar.Root>,
  unmount: () => { const [s, set] = createSignal(true); w.toggleB = () => set(x => !x); return <Menubar.Root><M id="A" /><Show when={s()}><M id="B" /></Show></Menubar.Root>; },
  // port of the App in the issue's repo
  issue3: () => { const [open, setOpen] = createSignal(false);
    const C = (p: any) => <Menubar.Root><Menubar.Menu open={p.o?.open} onOpenChange={p.o?.onOpenChange} value={p.o?.value}><Menubar.Trigger id="A">Git</Menubar.Trigger><Menubar.Portal><Menubar.Content><Menubar.Item id="A1">one</Menubar.Item></Menubar.Content></Menubar.Portal></Menubar.Menu></Menubar.Root>;
    return <C o={{ open: open(), onOpenChange: (x: boolean) => { log("A")(x); setOpen(x); } }} />; },
  issue3value: () => { const [v, setV] = createSignal<any>(null);
    const C = (p: any) => <Menubar.Root value={p.o.value} onValueChange={p.o.onValueChange}><M id="A" v="a" /><M id="B" v="b" /></Menubar.Root>;
    return <C o={{ value: v(), onValueChange: (x: any) => { log("v")(x); setV(x ?? null); } }} />; },
  issue3both: () => { const [open, setOpen] = createSignal(false);
    const C = (p: any) => <Menubar.Root><Menubar.Menu open={p.o?.open} onOpenChange={p.o?.onOpenChange} value={p.o?.value}><Menubar.Trigger id="A">Git</Menubar.Trigger><Menubar.Portal><Menubar.Content><Menubar.Item id="A1">one</Menubar.Item></Menubar.Content></Menubar.Portal></Menubar.Menu><M id="B" /></Menubar.Root>;
    return <C o={{ open: open(), value: "git", onOpenChange: (x: boolean) => { log("A")(x); setOpen(x); } }} />; },
  dropdown: () => <>{["A", "B"].map(i => <DropdownMenu.Root onOpenChange={log(i)}><DropdownMenu.Trigger id={i}>{i}</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content><DropdownMenu.Item id={`${i}1`}>x</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>)}</>,
  context: () => <ContextMenu.Root onOpenChange={log("A")}><ContextMenu.Trigger id="A">A</ContextMenu.Trigger><ContextMenu.Portal><ContextMenu.Content><ContextMenu.Item id="A1">x</ContextMenu.Item></ContextMenu.Content></ContextMenu.Portal></ContextMenu.Root>,
  nav: () => <NavigationMenu.Root delayDuration={50} skipDelayDuration={100}>{["A", "B"].map(i => <NavigationMenu.Menu value={i}><NavigationMenu.Trigger id={i}>{i}</NavigationMenu.Trigger><NavigationMenu.Portal><NavigationMenu.Content><NavigationMenu.Item id={`${i}1`}>x</NavigationMenu.Item></NavigationMenu.Content></NavigationMenu.Portal></NavigationMenu.Menu>)}<NavigationMenu.Viewport /></NavigationMenu.Root>,
};
render(() => <div style="padding:60px">{V[kind]()}<button id="out" style="position:fixed;left:600px;top:500px">out</button></div>, document.getElementById("root")!);
