import type { Value } from "platejs";

export function isProjectDocument(value: unknown): value is Value {
  return Array.isArray(value) && value.length <= 500 && value.every((block) =>
    block && typeof block === "object" &&
    ["p", "h2", "h3", "blockquote"].includes(block.type) &&
    Array.isArray(block.children) && block.children.length > 0 && block.children.length <= 500 &&
    block.children.every((leaf: unknown) =>
      leaf !== null && typeof leaf === "object" && "text" in leaf &&
      typeof leaf.text === "string" && leaf.text.length <= 100_000 && !("children" in leaf),
    ),
  );
}

export function hasProjectDocument(value?: Value): value is Value {
  return isProjectDocument(value) && value.some((block) => block.children.some(
    (child) => typeof child.text === "string" && child.text.trim().length > 0,
  ));
}
