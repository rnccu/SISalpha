import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/** 選取中的粗線。同一個 id 的線會從上一個位置滑過來（Motion 的 layoutId）。 */
export function SlideMark({ id, edge = "bottom", className }: { id: string; edge?: "top" | "bottom"; className?: string }) {
  return (
    <motion.span
      aria-hidden
      layoutId={id}
      transition={{ type: "spring", stiffness: 500, damping: 40 }}
      className={cn("pointer-events-none absolute h-0.5 bg-brand-ink", edge === "bottom" ? "inset-x-0 bottom-0" : "inset-x-5 top-0", className)}
    />
  );
}
