import { Download, Plus, RotateCcw, Upload } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { notify } from "@/components/ui/toast";
import { CATEGORIES, CUSTOM_ICONS, ICONS, type CategoryId, type IconName, type Service } from "@/data";
import { hasInccuBrowser } from "@/native";
import { cn } from "@/lib/utils";
import { parseImport, type Settings } from "@/store";

function Group({ zh, en, children }: { zh: string; en: string; children: ReactNode }) {
  return (
    <section className="pb-8">
      <h3 className="flex items-baseline gap-2 border-b border-rule-strong pb-2 text-[13px] leading-5">
        <span className="font-medium">{zh}</span>
        <span lang="en" className="font-normal text-muted-foreground">{en}</span>
      </h3>
      <dl>{children}</dl>
    </section>
  );
}

function Row({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="grid items-center gap-x-3 gap-y-2 border-b border-border py-3 sm:grid-cols-[6.5em_minmax(0,1fr)]">
      <dt className="text-[14px] font-medium text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{children}</dd>
      {hint && <dd className="text-[13px] sm:col-start-2 text-muted-foreground">{hint}</dd>}
    </div>
  );
}

export function SettingsDialog({ open, onOpenChange, s, update, replace, services }: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  s: Settings;
  update: (p: Partial<Settings>) => void;
  replace: (s: Settings) => void;
  services: Service[];
}) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [cat, setCat] = useState<CategoryId>("info");
  const [icon, setIcon] = useState<IconName>("Link");
  const [error, setError] = useState("");
  const file = useRef<HTMLInputElement>(null);
  const hidden = services.filter((x) => s.hiddenSvcs.includes(x.id));

  const add = () => {
    if (!title.trim()) return setError("請填入名稱");
    if (!/^https?:\/\/\S+$/.test(url.trim())) return setError("網址要以 http:// 或 https:// 開頭");
    const svc: Service = { id: `custom-${Date.now()}`, title: title.trim(), url: url.trim(), category: cat, icon, tags: ["自訂"], custom: true };
    update({ custom: [...s.custom, svc] });
    setTitle(""); setUrl(""); setError("");
    notify(`已新增「${svc.title}」`);
  };

  const exportJson = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(s, null, 1)], { type: "application/json" }));
    a.download = "inccu-portal-settings.json";
    a.click();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} title="iNCCU 捷徑設定" className="max-w-[560px]"
      footer={<Button onClick={() => onOpenChange(false)}>完成</Button>}>
      <Group zh="外觀" en="Appearance">
        <Row label="深淺色">
          <Segmented label="深淺色" value={s.theme} onChange={(theme) => update({ theme })}
            options={[{ value: "auto", label: "跟隨系統" }, { value: "light", label: "淺色" }, { value: "dark", label: "深色" }]} />
        </Row>
        <Row label="列表密度">
          <Segmented label="列表密度" value={s.density} onChange={(density) => update({ density })}
            options={[{ value: "comfy", label: "標準" }, { value: "compact", label: "緊湊" }]} />
        </Row>
        <Row label="服務圖示"><Switch label="顯示服務圖示" checked={s.icons} onChange={(icons) => update({ icons })} /></Row>
      </Group>

      <Group zh="排序" en="Order">
        <Row label="常用區數量" hint="依你點擊的次數或時間排在最上方。選 0 就不顯示。">
          <Segmented label="常用區數量" value={String(s.topN)} onChange={(v) => update({ topN: Number(v) })}
            options={["0", "4", "6", "8", "12"].map((v) => ({ value: v, label: v }))} />
        </Row>
        <Row label="常用區依據">
          <Segmented label="常用區依據" value={s.topSort} onChange={(topSort) => update({ topSort })}
            options={[{ value: "count", label: "使用次數" }, { value: "recent", label: "最近使用" }]} />
        </Row>
        <Row label="分類內排序">
          <Segmented label="分類內排序" value={s.allSort} onChange={(allSort) => update({ allSort })}
            options={[{ value: "default", label: "預設" }, { value: "count", label: "使用次數" }, { value: "name", label: "名稱" }]} />
        </Row>
        <Row label="使用紀錄">
          <Button variant="outline" size="sm" onClick={() => { update({ usage: {} }); notify("已清除所有使用次數") }}>
            <RotateCcw aria-hidden />清除使用次數
          </Button>
        </Row>
      </Group>

      {/* iOS App 一律在 App 內開啟並經 iNCCU，這兩項沒有作用 */}
      {!hasInccuBrowser && <Group zh="開啟方式" en="Behavior">
        <Row label="服務開在">
          <Segmented label="服務開在" value={s.target} onChange={(target) => update({ target })}
            options={[{ value: "_blank", label: "新分頁" }, { value: "_self", label: "目前分頁" }]} />
        </Row>
        <Row label="經 iNCCU 開啟" hint="校內服務先經過 iNCCU：還記得你就直接進入，否則先登入再跳到該服務。">
          <Switch label="經 iNCCU 開啟" checked={s.remind} onChange={(remind) => update({ remind })} />
        </Row>
      </Group>}

      <Group zh="顯示的分類" en="Categories">
        <div className="flex flex-wrap gap-x-5 gap-y-3 py-3">
          {CATEGORIES.map((c) => {
            const on = !s.hiddenCats.includes(c.id);
            return (
              <label key={c.id} className="flex min-h-11 items-center gap-2 text-[15px]">
                <Switch label={c.name} checked={on}
                  onChange={(v) => update({ hiddenCats: v ? s.hiddenCats.filter((x) => x !== c.id) : [...s.hiddenCats, c.id] })} />
                <span aria-hidden>{c.name}</span>
              </label>
            );
          })}
        </div>
      </Group>

      <Group zh="已隱藏的服務" en="Hidden">
        {hidden.length === 0 ? (
          <p className="py-3 text-[14px] text-muted-foreground">沒有隱藏的服務。在服務右邊的「⋯」可以隱藏。</p>
        ) : (
          <div className="flex flex-wrap gap-2 py-3">
            {hidden.map((x) => (
              <Button key={x.id} variant="outline" size="sm" onClick={() => update({ hiddenSvcs: s.hiddenSvcs.filter((id) => id !== x.id) })}>
                <RotateCcw aria-hidden />還原{x.title}
              </Button>
            ))}
          </div>
        )}
      </Group>

      <Group zh="新增自訂捷徑" en="Custom shortcut">
        <div className="grid gap-3 py-3">
          <label className="grid gap-1 text-[14px] font-medium">名稱
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="例如：系辦公告" aria-invalid={!!error && !title.trim()} aria-describedby="custom-error" />
          </label>
          <label className="grid gap-1 text-[14px] font-medium">網址
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" inputMode="url" aria-invalid={!!error && !!title.trim()} aria-describedby="custom-error" />
          </label>
          <div className="grid gap-1">
            <span className="text-[14px] font-medium">放在哪個分類</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="分類">
              {CATEGORIES.map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={cat === c.id} onClick={() => setCat(c.id)}
                  className={cn("min-h-9 rounded-sm border border-input px-3 text-[14px]", cat === c.id && "border-primary bg-primary text-primary-foreground")}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-1">
            <span className="text-[14px] font-medium">圖示</span>
            <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="圖示">
              {CUSTOM_ICONS.map((n) => {
                const I = ICONS[n];
                return (
                  <button key={n} type="button" role="radio" aria-checked={icon === n} aria-label={n} onClick={() => setIcon(n)}
                    className={cn("grid size-11 place-items-center rounded-md border border-transparent text-muted-foreground hover:bg-accent", icon === n && "border-primary text-brand-ink")}>
                    <I className="size-5" aria-hidden />
                  </button>
                );
              })}
            </div>
          </div>
          <p id="custom-error" role="alert" className="min-h-5 text-[14px] text-destructive-foreground">{error}</p>
          <div><Button onClick={add}><Plus aria-hidden />新增捷徑</Button></div>
        </div>
      </Group>

      <Group zh="備份" en="Backup">
        <div className="flex flex-wrap gap-3 py-3">
          <Button variant="outline" size="sm" onClick={exportJson}><Download aria-hidden />下載設定檔（JSON）</Button>
          <Button variant="outline" size="sm" onClick={() => file.current?.click()}><Upload aria-hidden />匯入設定檔</Button>
          <input ref={file} type="file" accept="application/json" hidden onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try { replace(parseImport(await f.text())); notify("已匯入設定") } catch { notify("這個檔案不是本站的設定檔") }
            e.target.value = "";
          }} />
        </div>
        <p className="text-[13px] text-muted-foreground">設定、收藏和使用次數只存在這台裝置的瀏覽器裡。換裝置時用這裡搬過去。</p>
      </Group>
    </Dialog>
  );
}
