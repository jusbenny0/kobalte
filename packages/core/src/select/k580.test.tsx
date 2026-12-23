import { render } from "@solidjs/testing-library";
import { Combobox } from "../combobox/index.tsx";
import { Search } from "../search/index.tsx";
import { Select } from "./index.tsx";

const opts = ["Germany", "France"];

// types only: which lines does tsc report?
export const T1 = () => <Select options={opts} autoComplete="country" />;
export const T2 = () => <Combobox options={opts} autoComplete="country" />;
export const T3 = () => <Search options={opts} autoComplete="country" />;
export const T4 = () => <Select options={opts} autocomplete="country" />;
export const T5 = () => <Combobox options={opts} autocomplete="country" />;
export const T6 = () => <Search options={opts} autocomplete="country" />;
export const T7 = () => <Select.HiddenSelect autocomplete="country" />;
export const T8 = () => <Combobox.HiddenSelect autocomplete="country" />;
export const T9 = () => <Search.HiddenSelect autocomplete="country" />;
export const T10 = () => <Select.HiddenSelect autoComplete="country" />;

for (const [name, C, P] of [
	["Select", Select, "Select"],
	["Combobox", Combobox, "Combobox"],
	["Search", Search, "Search"],
] as any[]) {
	it(`${name} root and hidden`, async () => {
		const extra = name === "Search" ? { onInputChange: () => {} } : {};
		const { container } = render(() => (
			<form>
				<C name="c" options={opts} autoComplete="country" {...extra}
					itemComponent={(p: any) => <C.Item item={p.item}>{p.item.rawValue}</C.Item>}>
					<C.HiddenSelect />
				</C>
			</form>
		));
		console.log(name, "ROOT:", container.innerHTML.replace(/style="[^"]*"/g, ""));
		const r2 = render(() => (
			<form>
				<C name="c" options={opts} {...extra}
					itemComponent={(p: any) => <C.Item item={p.item}>{p.item.rawValue}</C.Item>}>
					<C.HiddenSelect autocomplete="country" />
				</C>
			</form>
		));
		const s = r2.container.querySelector("select")!;
		console.log(name, "HIDDEN:", s.getAttribute("autocomplete"));
		s.value = "France";
		s.dispatchEvent(new Event("change", { bubbles: true }));
		await Promise.resolve();
		await new Promise((r) => setTimeout(r, 50));
		console.log(name, "FORM:", new FormData(r2.container.querySelector("form")!).get("c"));
		expect(s.getAttribute("autocomplete")).toBe("country");
	});
}
