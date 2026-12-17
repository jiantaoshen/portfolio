"use client";

import { useState, type ChangeEvent, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Field } from "@/app/[locale]/(career)/dashboard/_components/field";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { parseCommaList, parseLineList } from "@/lib/text";

export function ReorderableCard({
  title,
  index,
  count,
  onMove,
  children,
}: {
  title: string;
  index: number;
  count: number;
  onMove: (from: number, to: number) => void;
  children: ReactNode;
}) {
  const t = useTranslations("dashboard.card");
  const heading = title.trim() || t("untitled");
  const moveUpLabel = t("moveUp", { title: heading });
  const moveDownLabel = t("moveDown", { title: heading });

  return (
    <Collapsible defaultOpen>
      <Card className="bg-background">
        <CardHeader className="flex items-center gap-2">
          <CollapsibleTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="group min-w-0 flex-1 justify-start text-left font-semibold"
              />
            }
          >
            <ChevronDown
              aria-hidden="true"
              className="size-4 transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
            />
            <span className="truncate">{heading}</span>
          </CollapsibleTrigger>

          <div className="flex shrink-0 gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={moveUpLabel}
              title={moveUpLabel}
              disabled={index === 0}
              onClick={() => onMove(index, index - 1)}
            >
              <ArrowUp aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={moveDownLabel}
              title={moveDownLabel}
              disabled={index === count - 1}
              onClick={() => onMove(index, index + 1)}
            >
              <ArrowDown aria-hidden="true" />
            </Button>
          </div>
        </CardHeader>

        <CollapsibleContent>{children}</CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export function ListField({
  label,
  items,
  lines,
  placeholder,
  onChange,
}: {
  label: string;
  items: string[];
  lines?: boolean;
  placeholder?: string;
  onChange: (items: string[]) => void;
}) {
  const value = items.join(lines ? "\n" : ", ");
  const [text, setText] = useState(value);
  const [editing, setEditing] = useState(false);

  const props = {
    value: editing ? text : value,
    placeholder,
    onFocus: () => {
      setText(value);
      setEditing(true);
    },
    onBlur: () => setEditing(false),
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setText(event.target.value);
      onChange((lines ? parseLineList : parseCommaList)(event.target.value));
    },
  };

  return (
    <Field label={label}>
      {lines ? <Textarea rows={4} {...props} /> : <Input {...props} />}
    </Field>
  );
}

export function DeleteButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
      onClick={onClick}
    >
      <Trash2 className="mr-2 size-4" />
      {label}
    </Button>
  );
}
