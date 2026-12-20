"use client";

import { BlockquotePlugin, BoldPlugin, CodePlugin, H2Plugin, H3Plugin, ItalicPlugin, UnderlinePlugin } from "@platejs/basic-nodes/react";
import { IndentPlugin } from "@platejs/indent/react";
import { ListStyleType, toggleList } from "@platejs/list";
import { ListPlugin } from "@platejs/list/react";
import { AlignLeft, Bold, Code, Heading2, Heading3, Italic, List, ListOrdered, Quote, Redo2, Underline, Undo2, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Value } from "platejs";
import { Plate, PlateContent, useEditorRef, useEditorSelector, usePlateEditor, type PlateEditor } from "platejs/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Format = {
  label: string;
  icon: LucideIcon;
  run: (editor: PlateEditor) => void;
  active?: (editor: PlateEditor) => boolean;
};

const block = (type: string, label: string, icon: LucideIcon): Format => ({
  label, icon,
  run: (editor) => editor.tf.toggleBlock(type),
  active: (editor) => editor.api.some({ match: { type } }),
});

const mark = (type: string, icon: LucideIcon): Format => ({
  label: type, icon,
  run: (editor) => editor.tf.toggleMark(type),
  active: (editor) => editor.api.hasMark(type),
});

const list = (type: ListStyleType, label: string, icon: LucideIcon): Format => ({
  label, icon,
  run: (editor) => toggleList(editor, { listStyleType: type }),
  active: (editor) => editor.api.some({ match: { listStyleType: type } }),
});

const formats: Format[] = [
  { ...block("p", "paragraph", AlignLeft), run: (editor) => editor.tf.setNodes({ type: "p" }, { match: (node) => "type" in node }) },
  block("h2", "heading", Heading2), block("h3", "subheading", Heading3),
  mark("bold", Bold), mark("italic", Italic), mark("underline", Underline), mark("code", Code),
  list(ListStyleType.Disc, "bullets", List), list(ListStyleType.Decimal, "numbered", ListOrdered),
  block("blockquote", "quote", Quote),
  { label: "undo", icon: Undo2, run: (editor) => editor.tf.undo() },
  { label: "redo", icon: Redo2, run: (editor) => editor.tf.redo() },
];

function FormatButton({ format }: { format: Format }) {
  const t = useTranslations("dashboard.projects.document");
  const editor = useEditorRef();
  const active = useEditorSelector((current) => format.active?.(current) ?? false, [format]);
  const Icon = format.icon;
  const label = t(format.label);
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      title={label}
      aria-label={label}
      aria-pressed={format.active ? active : undefined}
      className={cn("hover:bg-foreground/5", active && "bg-primary/10 text-primary")}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => { format.run(editor); editor.tf.focus(); }}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

export function ProjectDocumentEditor({ value, onChange }: { value?: Value; onChange: (value: Value) => void }) {
  const t = useTranslations("dashboard.projects.document");
  const editor = usePlateEditor({
    plugins: [H2Plugin, H3Plugin, BlockquotePlugin, BoldPlugin, ItalicPlugin, UnderlinePlugin, CodePlugin, IndentPlugin, ListPlugin],
    value: value?.length ? structuredClone(value) : [{ type: "p", children: [{ text: "" }] }],
  });

  return (
    <Plate editor={editor} onValueChange={({ value }) => onChange(value)}>
      <div className="min-w-0 overflow-hidden rounded-lg border border-input/60 focus-within:ring-2 focus-within:ring-ring/40">
        <div role="group" aria-label={t("formatting")} className="flex flex-wrap gap-1 border-b border-border/20 bg-foreground/[0.025] p-2">
          {formats.map((format) => <FormatButton key={format.label} format={format} />)}
        </div>
        <PlateContent
          aria-label={t("title")}
          placeholder={t("placeholder")}
          className="project-document min-h-56 max-h-[34rem] overflow-y-auto p-4 text-sm leading-relaxed outline-none sm:p-5 sm:text-base"
        />
      </div>
    </Plate>
  );
}
