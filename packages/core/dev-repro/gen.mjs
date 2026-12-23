// Builds the "HTML forms" example of the docs with the documented HiddenSelect snippet in it.
import { readFileSync, writeFileSync } from "node:fs";
const D = "../../apps/docs/src/routes/docs/core/(1)components/";
for (const [f, C] of [["select", "Select"], ["combobox", "Combobox"]]) {
	const s = readFileSync(`${D}${f}.mdx`, "utf8").split("### HTML forms")[1].split("\n### ")[0];
	const [example, snippet] = [...s.matchAll(/```tsx.*\n([\s\S]*?)```/g)].map((m) => m[1]);
	if (!snippet?.includes('autocomplete="country"')) throw new Error(`no snippet in ${f}`);
	const code = example.replace(/^import .*\n/gm, "").replace(`<${C}.HiddenSelect />`, snippet.trim());
	if (!code.includes(snippet.trim())) throw new Error("snippet not used");
	writeFileSync(`dev/ex580-${f}.tsx`, `import { ${C} } from "../src/${f}/index.tsx";
const CheckIcon = () => <span>x</span>;
const CaretSortIcon = () => <span>v</span>;
const ALL_OPTIONS = ["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"];
export ${code.slice(code.indexOf("function HTMLFormExample"))}`);
}
writeFileSync("dev/ex580-types.tsx", ["Select", "Combobox", "Search"].map((C) => `import { ${C} } from "../src/${C.toLowerCase()}/index.tsx";`).join("\n") + `
const item = () => null;
export const a = () => (
	// @ts-expect-error not a prop of the root
	<Select options={["a"]} itemComponent={item} autoComplete="country" />
);
export const b = () => (
	// @ts-expect-error not a prop of the root
	<Combobox options={["a"]} itemComponent={item} autoComplete="country" />
);
export const c = () => (
	// @ts-expect-error not a prop of the root
	<Search options={["a"]} onInputChange={() => {}} itemComponent={item} autoComplete="country" />
);
// the same without the prop has no errors
export const d = () => <Select options={["a"]} itemComponent={item} />;
export const e = () => <Combobox options={["a"]} itemComponent={item} />;
export const f = () => <Search options={["a"]} onInputChange={() => {}} itemComponent={item} />;
export const g = () => <Search.HiddenSelect autocomplete="country" />;
`);
