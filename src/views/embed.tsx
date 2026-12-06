import { RotateCw, SquareArrowOutUpRight } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Module } from "@/modules";

/** 免登入的外部網站直接內嵌（這三個網站都沒有禁止嵌入）。被擋或想看完整版時可以另開。 */
export function EmbedView({ m }: { m: Module }) {
  const [key, setKey] = useState(0);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mx-5 flex items-center gap-2 border-b border-rule-strong pb-2">
        <p className="min-w-0 flex-1 truncate text-[13px] leading-5">
          <span className="font-medium">{m.title}</span>
          <span className="text-muted-foreground">・來源：{m.source}</span>
        </p>
        <Button variant="ghost" size="sm" onClick={() => setKey((k) => k + 1)}>
          <RotateCw aria-hidden /><span className="max-sm:sr-only">重新載入</span>
        </Button>
        <a href={m.embed} target="_blank" rel="noopener" className="inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-[14px] font-medium text-brand-ink hover:bg-accent [&_svg]:size-4">
          <SquareArrowOutUpRight aria-hidden /><span className="max-sm:sr-only">在新分頁開啟</span>
        </a>
      </div>
      <iframe key={key} src={m.embed} title={m.title} loading="lazy"
        allow="geolocation; fullscreen; clipboard-write"
        referrerPolicy="strict-origin-when-cross-origin"
        className="min-h-[60dvh] w-full flex-1 border-0 bg-background md:px-5" />
    </div>
  );
}
