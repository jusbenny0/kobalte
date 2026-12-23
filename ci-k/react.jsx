import { createRoot } from "react-dom/client";
import * as R from "@radix-ui/react-menubar";
import { Menubar } from "@base-ui/react/menubar"; import { Menu } from "@base-ui/react/menu";
window.calls = []; const k = new URLSearchParams(location.search).get("k"); const L = ["A", "B", "C"];
const Radix = () => <R.Root>{L.map(i => <R.Menu key={i}><R.Trigger id={i}>{i}</R.Trigger><R.Portal><R.Content><R.Item id={i + "1"}>{i}1</R.Item></R.Content></R.Portal></R.Menu>)}</R.Root>;
const Base = () => <Menubar>{L.map(i => <Menu.Root key={i}><Menu.Trigger id={i}>{i}</Menu.Trigger><Menu.Portal><Menu.Positioner><Menu.Popup><Menu.Item id={i + "1"}>{i}1</Menu.Item></Menu.Popup></Menu.Positioner></Menu.Portal></Menu.Root>)}</Menubar>;
createRoot(document.getElementById("root")).render(<div style={{ padding: 60 }}>{k === "radix" ? <Radix /> : <Base />}</div>);
