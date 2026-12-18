import type { ProjectHeading } from "@/lib/project-document";
import { cn } from "@/lib/utils";

export function ProjectTableOfContents({ headings, label }: { headings: ProjectHeading[]; label: string }) {
  return (
    <aside className="hidden min-w-0 lg:block">
      <nav
        aria-label={label}
        className="sticky top-[calc(var(--nav-min-height)+1.5rem)] max-h-[calc(100dvh-var(--nav-min-height)-3rem)] overflow-y-auto rounded-xl border border-border/30 bg-card px-4 py-4 shadow-sm"
      >
        <p className="mb-3 text-xs font-semibold tracking-wide text-muted-foreground">{label}</p>
        <ul className="space-y-1">
          {headings.map(({ id, title, level }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className={cn(
                  "block wrap-break-word rounded-md py-1.5 pr-2 text-sm leading-snug text-muted-foreground transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary",
                  level === 2 && "pl-2 font-medium text-foreground",
                  level === 3 && "pl-5 text-xs",
                )}
              >
                {title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
