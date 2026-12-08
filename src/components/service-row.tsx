import { Ellipsis, EyeOff, RotateCcw, SquareArrowOutUpRight, Star, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { ActionMenu, ContextActions, type MenuAction } from "@/components/ui/menu";
import { CATEGORIES, ICONS, needsLogin, type Service } from "@/data";
import { cn } from "@/lib/utils";

export interface RowHandlers {
  open: (s: Service) => void;
  openNewTab: (s: Service) => void;
  toggleFav: (s: Service) => void;
  hide: (s: Service) => void;
  resetUsage: (s: Service) => void;
  remove: (s: Service) => void;
}

export function ServiceRow({ s, fav, uses, showCategory, showIcon, compact, reorder = false, h }: {
  s: Service;
  fav: boolean;
  uses: number;
  showCategory: boolean;
  showIcon: boolean;
  compact: boolean;
  /** 順序變動時滑到新位置（常用區用） */
  reorder?: boolean;
  h: RowHandlers;
}) {
  const Icon = ICONS[s.icon] ?? ICONS.Link;
  const cat = CATEGORIES.find((c) => c.id === s.category)?.name ?? "";
  const meta = [
    showCategory ? cat : null,
    s.custom ? "自訂" : needsLogin(s) ? null : "免登入",
    uses ? `用過 ${uses} 次` : null,
  ].filter(Boolean) as string[];

  const actions: MenuAction[] = [
    { label: fav ? "取消收藏" : "加入收藏", icon: Star, onSelect: () => h.toggleFav(s) },
    { label: "在新分頁開啟", icon: SquareArrowOutUpRight, onSelect: () => h.openNewTab(s) },
    { label: "隱藏這個服務", icon: EyeOff, onSelect: () => h.hide(s) },
    ...(uses ? [{ label: "清除使用次數", icon: RotateCcw, onSelect: () => h.resetUsage(s) }] : []),
    ...(s.custom ? [{ label: "刪除這個捷徑", icon: Trash2, onSelect: () => h.remove(s), destructive: true }] : []),
  ];

  return (
    <motion.li layout={reorder ? "position" : false} transition={{ type: "spring", stiffness: 400, damping: 36 }} className="border-b border-border">
      <ContextActions actions={actions}>
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => h.open(s)}
            className={cn("flex min-w-0 flex-1 items-center gap-3 py-4 ps-5 text-start md:ps-0 hover:bg-accent focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring", compact && "py-3")}
          >
            {showIcon && (
              <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-md bg-muted text-brand-ink", compact && "size-9")}>
                <Icon className="size-5" strokeWidth={1.75} />
              </span>
            )}
            <span className="grid min-w-0 flex-1 gap-1">
              {meta.length > 0 && <span className="text-[14px] leading-5 text-muted-foreground tnum">
                {meta.map((m, i) => <span key={m} className="whitespace-nowrap">{i > 0 && "・"}{m}</span>)}
              </span>}
              <span className={cn("text-[18px] font-bold leading-snug", compact && "text-[16px]")}>{s.title}</span>
            </span>
            <span className="sr-only">（另開新視窗）</span>
          </button>
          <button
            type="button"
            onClick={() => h.toggleFav(s)}
            aria-pressed={fav}
            className="grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Star aria-hidden className={cn("size-5", fav && "fill-current text-brand-ink")} />
            <span className="sr-only">{fav ? `取消收藏${s.title}` : `收藏${s.title}`}</span>
          </button>
          <ActionMenu
            actions={actions}
            trigger={
              <button type="button" className="me-2 grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground">
                <Ellipsis aria-hidden className="size-5" />
                <span className="sr-only">{s.title}的更多動作</span>
              </button>
            }
          />
        </div>
      </ContextActions>
    </motion.li>
  );
}
