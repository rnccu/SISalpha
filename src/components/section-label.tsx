import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** 每個區塊的開頭：中文標籤＋英文小標，下方一條黑線（指南 §4.3） */
export function SectionLabel({ zh, en, aside, id, className }: { zh: string; en: string; aside?: ReactNode; id?: string; className?: string }) {
  return (
    <div className={cn("mx-5 flex items-baseline gap-2 border-b border-rule-strong pb-2 text-[13px] leading-5", className)}>
      <h2 id={id} className="flex items-baseline gap-2 font-normal">
        <span className="font-medium">{zh}</span>
        <span lang="en" className="text-muted-foreground">{en}</span>
      </h2>
      {aside && <span className="ms-auto whitespace-nowrap text-muted-foreground tnum">{aside}</span>}
    </div>
  );
}
