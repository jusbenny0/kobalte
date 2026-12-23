import { render } from "@solidjs/web";
import { Show, createSignal } from "solid-js";
import * as FileField from "@k/file-field/index.tsx";
const q = new URLSearchParams(location.search);
const w = window as any;
w.log = [];
if (q.has("nodt")) w.DataTransfer = undefined;
const names = (f: any) => [...(f ?? [])].map((x: File) => x.name[0]).join("");
const act = () => {
  if (q.get("cb") === "sync") (document.querySelector(".d") as any)?.click();
  if (q.get("cb") === "micro") queueMicrotask(() => (document.querySelector(".d") as any)?.click());
  if (q.get("cb") === "reset") document.querySelector("form")!.reset();
};
let depth = 0;
render(() => <form method="post" enctype="multipart/form-data">
 <FileField.Root multiple={q.has("multiple")} maxFiles={Number(q.get("max") ?? 5)} maxFileSize={20} required={q.has("required")}
  onFileAccept={(f) => w.log.push(`acc[${names(f)}]`)}
  onFileReject={(f) => w.log.push(`rej[${names(f.map((x) => x.file))}]`)}
  onFileChange={(d) => { w.log.push(`chg[${names(d.acceptedFiles)}]`); if (depth++ < 5) act(); depth--; }}>
  <FileField.Dropzone id="drop" style={{ width: "300px", height: "200px", background: "#ddd" }}>drop</FileField.Dropzone>
  <FileField.HiddenInput name="f" id="in" onInput={() => w.log.push("input-ev")} onChange={() => w.log.push("change-ev")} />
  <FileField.ItemList>{() => <FileField.Item><FileField.ItemName class="n" /><FileField.ItemDeleteTrigger class="d">x</FileField.ItemDeleteTrigger></FileField.Item>}</FileField.ItemList>
 </FileField.Root></form>, document.getElementById("root")!);
