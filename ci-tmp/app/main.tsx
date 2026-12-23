import { render } from "@solidjs/web";
import * as FileField from "@k/file-field/index.tsx";
const q = new URLSearchParams(location.search);
const w = window as any;
w.log = [];
const names = (f: any) => [...(f ?? [])].map((x: File) => x.name).join("+");
const fd = () => new FormData(document.querySelector("form")!).getAll("f").map((x: any) => x.name).filter(Boolean).join("+");
render(() => <form method="post" enctype="multipart/form-data" action="/post" onChange={(e: any) => w.log.push(`form-change[${names(e.target.files)}]`)}>
 <FileField.Root multiple={q.has("multiple")} maxFiles={5} maxFileSize={20} required={q.has("required")} disabled={q.has("disabled")}
  onFileAccept={(f) => w.log.push(`accept[${names(f)}]fd[${fd()}]`)}
  onFileReject={(f) => w.log.push(`reject[${names(f.map((x) => x.file))}]fd[${fd()}]`)}
  onFileChange={() => w.log.push(`change-cb fd[${fd()}]`)}>
  <FileField.Dropzone id="drop">drop</FileField.Dropzone>
  <FileField.HiddenInput name="f" id="in" {...(q.has("dir") ? { webkitdirectory: true } : {})} onChange={(e: any) => w.log.push(`user-change[${names(e.currentTarget.files)}]`)} />
  <FileField.ItemList>{() => <FileField.Item><FileField.ItemName class="n" /><FileField.ItemDeleteTrigger class="d">x</FileField.ItemDeleteTrigger></FileField.Item>}</FileField.ItemList>
 </FileField.Root></form>, document.getElementById("root")!);
