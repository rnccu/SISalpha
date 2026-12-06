import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Badge({ children, tone = "muted", className }: { children: ReactNode; tone?: "muted" | "brand" | "now"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-sm px-2 text-[13px] font-medium leading-5",
        tone === "muted" && "bg-muted text-muted-foreground",
        tone === "brand" && "border border-brand-ink text-brand-ink",
        tone === "now" && "border border-now-ink text-now-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}
