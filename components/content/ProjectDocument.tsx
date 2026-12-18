import { BaseBlockquotePlugin, BaseBoldPlugin, BaseCodePlugin, BaseH2Plugin, BaseH3Plugin, BaseItalicPlugin, BaseUnderlinePlugin } from "@platejs/basic-nodes";
import { BaseIndentPlugin } from "@platejs/indent";
import { BaseListPlugin } from "@platejs/list";
import { createSlateEditor, type Value } from "platejs";
import { PlateStatic } from "platejs/static";

export function ProjectDocument({ value }: { value: Value }) {
  const editor = createSlateEditor({
    plugins: [BaseH2Plugin, BaseH3Plugin, BaseBlockquotePlugin, BaseBoldPlugin, BaseItalicPlugin, BaseUnderlinePlugin, BaseCodePlugin, BaseIndentPlugin, BaseListPlugin],
    value,
  });

  return <PlateStatic editor={editor} className="project-document text-base leading-relaxed sm:text-[1.0625rem]" />;
}
