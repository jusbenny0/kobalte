import { render } from "@solidjs/web";
import { createSignal, For } from "solid-js";
import * as D from "@k/drawer/index.tsx";
import * as T from "@k/toast/index.tsx";
import * as M from "@k/menubar/index.tsx";
import * as C from "@k/combobox/index.tsx";
import * as S from "@k/segmented-control/index.tsx";
const q = new URLSearchParams(location.search);
const log: string[] = ((window as any).log = []);
const toastC = (text: string) => (p: any) => <T.Root toastId={p.toastId} class="toast" persistent><T.Title>{text}</T.Title><T.CloseButton class="x">x</T.CloseButton></T.Root>;
(window as any).t = { ...T.toaster, mk: toastC };
const Menu = (p: any) => <M.Menu value={p.v}><M.Trigger id={`t-${p.v}`} disabled={p.disabled}>{p.v}</M.Trigger><M.Portal><M.Content id={`c-${p.v}`}><M.Item>Item {p.v}</M.Item></M.Content></M.Portal></M.Menu>;
const cases: Record<string, () => any> = {
	drawer: () => <D.Root defaultOpen side={(q.get("side") as any) ?? "bottom"} onOpenChange={(o: boolean) => log.push(`open ${o}`)}><D.Portal><D.Content id="dc" class={`dc ${q.get("side") ?? "bottom"}`}><D.Title>Title</D.Title><div id="sc" style={{ height: "200px", "overflow-y": "auto" }}><div style={{ height: "1000px" }}>long</div></div></D.Content></D.Portal></D.Root>,
	toast: () => <><T.Region><T.List id="def" /></T.Region><T.Region regionId="custom"><T.List id="cus" /></T.Region></>,
	menubar: () => <M.Root><Menu v="a" /><Menu v="b" disabled /><Menu v="c" /></M.Root>,
	combobox: () => <C.Root options={["One", "Two", "Three"]} defaultValue="Two" triggerMode={(q.get("mode") as any) ?? "focus"} readOnly={q.get("ro") === "1"} onChange={(v: any) => log.push(`change ${v}`)} itemComponent={(p: any) => <C.Item item={p.item} class="item"><C.ItemLabel>{p.item.rawValue}</C.ItemLabel></C.Item>}><C.Control><C.Input id="ci" disabled={q.get("idis") === "1"} /><C.Trigger id="ct">v</C.Trigger></C.Control><C.Portal><C.Content><C.Listbox id="cl" /></C.Content></C.Portal></C.Root>,
	segmented: () => <form id="f"><S.Root name="s" defaultValue={q.get("def") ?? undefined}><S.Indicator id="ind" /><For each={["A", "B"]}>{(v: any) => <S.Item value={typeof v === "function" ? v() : v}><S.ItemInput class="inp" /><S.ItemLabel class="lab">{typeof v === "function" ? v() : v}</S.ItemLabel></S.Item>}</For></S.Root></form>,
};
render(cases[q.get("c")!], document.getElementById("root")!);
