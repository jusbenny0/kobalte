import { render } from "@solidjs/web";
import { createSignal, For, Show } from "solid-js";
import * as Popover from "@k/popover/index.tsx";
import * as Tooltip from "@k/tooltip/index.tsx";
import * as HoverCard from "@k/hover-card/index.tsx";
import * as Select from "@k/select/index.tsx";
import * as Combobox from "@k/combobox/index.tsx";
import * as DropdownMenu from "@k/dropdown-menu/index.tsx";
import * as ContextMenu from "@k/context-menu/index.tsx";
import * as NavigationMenu from "@k/navigation-menu/index.tsx";
const w = window as any; w.calls = []; 
const kind = new URLSearchParams(location.search).get("k")!;
const log = (p: string) => w.calls.push(p);
const x: any = { onCurrentPlacementChange: log, flip: true };
const box = "height:120px;width:160px;background:#ccc";
const list = { options: ["a", "b"], placeholder: "x" };
const V: Record<string, () => any> = {
 popover: () => <Popover.Root {...x}><Popover.Trigger id="t">T</Popover.Trigger><Popover.Portal><Popover.Content id="c" style={box}><Popover.Arrow/>C</Popover.Content></Popover.Portal></Popover.Root>,
 tooltip: () => <Tooltip.Root {...x} openDelay={0} closeDelay={0} gutter={20} placement="bottom"><Tooltip.Trigger id="t">T</Tooltip.Trigger><Tooltip.Portal><Tooltip.Content id="c" style={box}>C</Tooltip.Content></Tooltip.Portal></Tooltip.Root>,
 hovercard: () => <HoverCard.Root placement="bottom" gutter={20} openDelay={0} closeDelay={0}><HoverCard.Trigger id="t">T</HoverCard.Trigger><HoverCard.Portal><HoverCard.Content id="c" style={box}>C</HoverCard.Content></HoverCard.Portal></HoverCard.Root>,
 select: () => <Select.Root {...x} {...list} itemComponent={(p: any) => <Select.Item item={p.item} style="height:60px">{p.item.rawValue}</Select.Item>}><Select.Trigger id="t">T</Select.Trigger><Select.Portal><Select.Content id="c"><Select.Listbox/></Select.Content></Select.Portal></Select.Root>,
 combobox: () => <Combobox.Root {...x} {...list} itemComponent={(p: any) => <Combobox.Item item={p.item} style="height:60px">{p.item.rawValue}</Combobox.Item>}><Combobox.Control><Combobox.Input/><Combobox.Trigger id="t">T</Combobox.Trigger></Combobox.Control><Combobox.Portal><Combobox.Content id="c"><Combobox.Listbox/></Combobox.Content></Combobox.Portal></Combobox.Root>,
 dropdown: () => <DropdownMenu.Root {...x} modal={false}><DropdownMenu.Trigger id="t">T</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content id="c" style={box}><DropdownMenu.Item>i</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>,
 context: () => <ContextMenu.Root {...x} modal={false}><ContextMenu.Trigger id="t">T</ContextMenu.Trigger><ContextMenu.Portal><ContextMenu.Content id="c" style={box}><ContextMenu.Item>i</ContextMenu.Item></ContextMenu.Content></ContextMenu.Portal></ContextMenu.Root>,
 navigation: () => <NavigationMenu.Root><NavigationMenu.Menu value="l"><NavigationMenu.Trigger id="t">T</NavigationMenu.Trigger><NavigationMenu.Portal><NavigationMenu.Content style={box}><NavigationMenu.Item>i</NavigationMenu.Item></NavigationMenu.Content></NavigationMenu.Portal></NavigationMenu.Menu><NavigationMenu.Viewport id="c" style={box}/></NavigationMenu.Root>,
};
render(() => <div style="height:3000px;padding-top:900px;padding-left:200px">{V[kind]()}</div>, document.getElementById("root")!);
