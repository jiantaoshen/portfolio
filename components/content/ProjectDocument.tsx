import { BaseBlockquotePlugin, BaseBoldPlugin, BaseCodePlugin, BaseH2Plugin, BaseH3Plugin, BaseItalicPlugin, BaseUnderlinePlugin } from "@platejs/basic-nodes";
import { BaseIndentPlugin } from "@platejs/indent";
import { BaseListPlugin } from "@platejs/list";
import { createSlateEditor, type Value } from "platejs";
import { PlateStatic } from "platejs/static";
import { getDocumentHeadingId } from "@/lib/project-document";

const headingProps = {
  node: {
    props: ({ element }: { element: { documentHeadingId?: unknown } }) => ({
      id: typeof element.documentHeadingId === "string" ? element.documentHeadingId : undefined,
    }),
  },
};

export function ProjectDocument({ value }: { value: Value }) {
  const editor = createSlateEditor({
    plugins: [BaseH2Plugin.configure(headingProps), BaseH3Plugin.configure(headingProps), BaseBlockquotePlugin, BaseBoldPlugin, BaseItalicPlugin, BaseUnderlinePlugin, BaseCodePlugin, BaseIndentPlugin, BaseListPlugin],
    value: value.map((block, index) => block.type === "h2" || block.type === "h3"
      ? { ...block, documentHeadingId: getDocumentHeadingId(index) }
      : block),
  });

  return <PlateStatic editor={editor} className="project-document text-base leading-relaxed sm:text-[1.0625rem]" />;
}
