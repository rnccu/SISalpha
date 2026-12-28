import { LogIn, Search, Settings2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/app-context";
import { SectionLabel } from "@/components/section-label";
import { ServiceRow, type RowHandlers } from "@/components/service-row";
import { SettingsDialog } from "@/components/settings-dialog";
import { Button } from "@/components/ui/button";
import { SlideMark } from "@/components/ui/slide-mark";
import { Input } from "@/components/ui/input";
import { notify } from "@/components/ui/toast";
import { CATEGORIES, DATA_UPDATED, SERVICES, type Service } from "@/data";
import { useInccu } from "@/inccu";
import { cn } from "@/lib/utils";
import { hasInccuBrowser } from "@/native";

type Filter = "all" | "fav" | Service["category"];

export function InccuStatus({ className }: { className?: string }) {
  const { loggedIn, mins } = useInccu();
  return (
    <span className={cn("whitespace-nowrap tnum", loggedIn && mins <= 5 && "text-now-ink", className)}>
      {loggedIn ? `iNCCU 應該還登入著，估計約剩 ${mins} 分鐘` : "不確定 iNCCU 是否登入"}
    </span>
  );
}

export function LoginPrompt() {
  const { loggedIn, waiting, openLogin } = useInccu();
  if (loggedIn || waiting) return null;
  return (
    <div className="mx-5 flex flex-wrap items-center gap-3 border-s-2 border-brand-ink ps-3">
      <p className="min-w-0 flex-1 basis-60 text-[15px]">
        {hasInccuBrowser
          ? "直接點服務就好。需要登入時會先停在 iNCCU 登入頁，登入後自動進入。帳號密碼只在 iNCCU 網站輸入。"
          : "已經在別處登入 iNCCU 的話，直接點服務就會進入；還沒登入就先按右邊登入。帳號密碼只在 iNCCU 網站輸入。"}
      </p>
      <Button onClick={() => openLogin()}><LogIn aria-hidden />登入 iNCCU</Button>
    </div>
  );
}

export function useRowHandlers(): RowHandlers {
  const { update } = useApp();
  const { open, go } = useInccu();
  return {
    open,
    openNewTab: (svc) => go(svc, "_blank"),
    toggleFav: (svc) => update((p) => ({ favs: p.favs.includes(svc.id) ? p.favs.filter((x) => x !== svc.id) : [...p.favs, svc.id] })),
    hide: (svc) => { update((p) => ({ hiddenSvcs: [...p.hiddenSvcs, svc.id] })); notify(`已隱藏「${svc.title}」，可在設定裡還原`) },
    resetUsage: (svc) => update((p) => { const u = { ...p.usage }; delete u[svc.id]; return { usage: u } }),
    remove: (svc) => update((p) => ({ custom: p.custom.filter((c) => c.id !== svc.id) })),
  };
}

export function ServiceList({ items, showCategory = false, reorder = false }: { items: Service[]; showCategory?: boolean; reorder?: boolean }) {
  const { s } = useApp();
  const h = useRowHandlers();
  return (
    <ul role="list" className="mb-10 grid md:mx-5 md:grid-cols-2 md:gap-x-8">
      {items.map((x) => (
        <ServiceRow key={x.id} s={x} h={h} fav={s.favs.includes(x.id)} uses={s.usage[x.id]?.n ?? 0}
          showCategory={showCategory} showIcon={s.icons} compact={s.density === "compact"} reorder={reorder} />
      ))}
    </ul>
  );
}

/** 依使用次數或最近使用排出的常用服務 */
export function topServices(s: ReturnType<typeof useApp>["s"], n = s.topN) {
  const visible = [...SERVICES, ...s.custom].filter((x) => !s.hiddenSvcs.includes(x.id) && !s.hiddenCats.includes(x.category));
  const key = s.topSort === "recent" ? "last" : "n";
  return visible.filter((x) => s.usage[x.id])
    .sort((a, b) => s.usage[b.id][key] - s.usage[a.id][key] || s.usage[b.id].last - s.usage[a.id].last)
    .slice(0, n);
}

export function ShortcutsView() {
  const { s, update, replace } = useApp();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const services = useMemo(() => [...SERVICES, ...s.custom], [s.custom]);

  // 按 / 跳到搜尋框
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(t.tagName)) { e.preventDefault(); search.current?.focus(); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const query = q.trim().toLowerCase();
  const visible = services.filter((x) => !s.hiddenSvcs.includes(x.id) && !s.hiddenCats.includes(x.category));
  const matched = visible.filter((x) => {
    if (filter === "fav" && !s.favs.includes(x.id)) return false;
    if (filter !== "all" && filter !== "fav" && x.category !== filter) return false;
    if (!query) return true;
    const cat = CATEGORIES.find((c) => c.id === x.category)?.name ?? "";
    return [x.title, cat, ...x.tags].join(" ").toLowerCase().includes(query);
  });
  const uses = (id: string) => s.usage[id]?.n ?? 0;
  const sortCat = (list: Service[]) =>
    s.allSort === "count" ? [...list].sort((a, b) => uses(b.id) - uses(a.id))
    : s.allSort === "name" ? [...list].sort((a, b) => a.title.localeCompare(b.title, "zh-Hant"))
    : list;
  const top = topServices(s);
  const favs = visible.filter((x) => s.favs.includes(x.id));
  const showHome = filter === "all" && !query;

  const filters: { id: Filter; name: string }[] = [
    { id: "all", name: "全部" }, { id: "fav", name: "收藏" },
    ...CATEGORIES.filter((c) => !s.hiddenCats.includes(c.id)),
  ];

  return (
    <>
      <div className="mx-5 flex gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">搜尋服務</span>
          <Search aria-hidden className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input ref={search} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜尋：成績、宿舍、請假" className="ps-10" />
        </label>
        <Button variant="outline" size="icon" onClick={() => setSettingsOpen(true)}>
          <Settings2 aria-hidden /><span className="sr-only">捷徑設定</span>
        </Button>
      </div>

      <p role="status" className="mx-5 mt-3 text-[14px] text-muted-foreground"><InccuStatus /></p>
      <div className="mt-4"><LoginPrompt /></div>

      <div role="group" aria-label="依分類篩選" className="mx-5 mt-6 flex gap-1 overflow-x-auto border-b border-border [scrollbar-width:none]">
        {filters.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
            className={cn("relative min-h-11 shrink-0 whitespace-nowrap px-3 text-[15px] text-muted-foreground transition-colors hover:text-foreground",
              filter === f.id && "font-medium text-brand-ink")}>
            {f.name}
            {filter === f.id && <SlideMark id="inccu-filter" />}
          </button>
        ))}
      </div>

      <div className="pt-8">
        {showHome && s.topN > 0 && top.length > 0 && (<>
          <SectionLabel zh="常用" en="Most used" aside={s.topSort === "count" ? "依使用次數" : "依最近使用"} className="mb-1" />
          <ServiceList items={top} showCategory reorder />
        </>)}
        {showHome && favs.length > 0 && (<>
          <SectionLabel zh="收藏" en="Favorites" aside={`${favs.length} 項`} className="mb-1" />
          <ServiceList items={favs} showCategory />
        </>)}
        {CATEGORIES.map((c) => {
          const items = sortCat(matched.filter((x) => x.category === c.id));
          if (!items.length) return null;
          return (
            <section key={c.id} aria-labelledby={`sec-${c.id}`}>
              <SectionLabel id={`sec-${c.id}`} zh={c.name} en={c.en} aside={`${items.length} 項`} className="mb-1" />
              <ServiceList items={items} />
            </section>
          );
        })}
        {matched.length === 0 && (
          <p className="mx-5 pb-10 text-[15px] text-muted-foreground">
            {filter === "fav" && !query ? "還沒有收藏。按服務右邊的星號就能加入。" : `找不到「${q}」相關的服務。`}
          </p>
        )}
        <p className="mx-5 text-[13px] text-muted-foreground">
          服務網址整理自 iNCCU 校園入口，更新於 <span className="tnum">{DATA_UPDATED}</span>。收藏與使用次數只存在你的瀏覽器。
        </p>
      </div>

      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} s={s} update={update} replace={replace} services={services} />
    </>
  );
}
