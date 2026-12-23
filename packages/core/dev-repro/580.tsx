import { render } from "@solidjs/web";
import { HTMLFormExample as ComboboxExample } from "../dev/ex580-combobox.tsx";
import { HTMLFormExample as SelectExample } from "../dev/ex580-select.tsx";

render(
	() => (location.search === "?combobox" ? <ComboboxExample /> : <SelectExample />),
	document.getElementById("root")!,
);
