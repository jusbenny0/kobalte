import { render } from "@solidjs/web";
import * as Menubar from "../../packages/core/src/menubar/index.tsx";

render(
	() => (
		<Menubar.Root>
			<Menubar.Menu value="a">
				<Menubar.Trigger>First</Menubar.Trigger>
				<Menubar.Portal><Menubar.Content><Menubar.Item>First item</Menubar.Item></Menubar.Content></Menubar.Portal>
			</Menubar.Menu>
			<Menubar.Menu value="b">
				<Menubar.Trigger disabled>Middle</Menubar.Trigger>
				<Menubar.Portal><Menubar.Content><Menubar.Item>Middle item</Menubar.Item></Menubar.Content></Menubar.Portal>
			</Menubar.Menu>
			<Menubar.Menu value="c">
				<Menubar.Trigger>Last</Menubar.Trigger>
				<Menubar.Portal><Menubar.Content><Menubar.Item>Last item</Menubar.Item></Menubar.Content></Menubar.Portal>
			</Menubar.Menu>
		</Menubar.Root>
	),
	document.getElementById("app")!,
);
