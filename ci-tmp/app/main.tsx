import { render } from "@solidjs/web";
import { Repeat } from "solid-js";
import { I18nProvider } from "@k/i18n/index.tsx";
import * as Rating from "@k/rating/index.tsx";
const q = new URLSearchParams(location.search);
render(() => <I18nProvider locale={q.get("l")!}><div dir={q.get("dir") as any}>
 <Rating.Root allowHalf={q.has("half")}><Rating.Control style="display:flex;width:300px">
  <Repeat count={5}>{() => <Rating.Item style="width:60px;height:60px;box-sizing:border-box;border:1px solid"><Rating.ItemControl>x</Rating.ItemControl></Rating.Item>}</Repeat>
 </Rating.Control><Rating.HiddenInput id="v" /></Rating.Root></div></I18nProvider>, document.getElementById("root")!);
