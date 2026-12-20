export function TechList({ items }: { items: string[] }) {
  if (items.length === 0) return null;

  return (
    <p className="text-sm leading-relaxed text-slate-600 wrap-anywhere min-[1536px]:text-base min-[1920px]:text-lg">
      {items.join(" · ")}
    </p>
  );
}
