import { LogIn, Plus } from "lucide-react";
import { StrictMode, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";
import { ORG_EN, ORG_ZH } from "@/components/footer";
import { SectionLabel } from "@/components/section-label";
import { ServiceRow, type RowHandlers } from "@/components/service-row";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { SERVICES } from "@/data";

import "@/styles.css";

/* 範本頁是唯一允許直接寫色碼的地方（用來展示色票） */
const PALETTE: { name: string; hex: string; role: string; src?: string; on?: string }[] = [
  { name: "政大藍", hex: "#23417D", role: "品牌、結構、可以點的東西：標題、主要按鈕、選取中的分類、焦點框", src: "手冊 P26" },
  { name: "政大紅", hex: "#BE3C32", role: "現在／需要立即注意：登入剩 5 分鐘內、表單錯誤。一個畫面最多一兩處", src: "手冊 P26" },
  { name: "暖灰", on: "#000000", hex: "#D0CAC2", role: "分隔與承托：列與列之間的細線；22% 淡化當圖示底", src: "手冊 P26" },
  { name: "黑", hex: "#000000", role: "內文、標籤列下的粗線", src: "手冊 P26" },
  { name: "白", on: "#000000", hex: "#FFFFFF", role: "頁面底色、藍底上的文字", src: "手冊 P26" },
  { name: "次要文字", hex: "#5E5B57", role: "說明、英文小標、使用次數", src: "衍生色" },
];
const DARK: { name: string; hex: string; role: string; on?: string }[] = [
  { name: "深色底", on: "#FFFFFF", hex: "#080E1C", role: "政大藍 22% 混黑（手冊 D／E 反白模式）" },
  { name: "深色卡片", on: "#FFFFFF", hex: "#0D1930", role: "對話框、選單" },
  { name: "淺藍字", hex: "#B2BCD2", role: "深色模式下取代政大藍文字" },
  { name: "淺紅字", hex: "#D0736B", role: "深色模式下取代政大紅文字" },
  { name: "次要文字", hex: "#A1A3A9", role: "深色模式的說明文字" },
];

function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) };
const grade = (r: number) => (r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "大字 AA" : "不足");

function Block({ zh, en, children, note }: { zh: string; en: string; children: ReactNode; note?: string }) {
  return (
    <section className="mb-10">
      <SectionLabel zh={zh} en={en} aside={note} className="mb-3" />
      <div className="px-5">{children}</div>
    </section>
  );
}

const noop: RowHandlers = { open: () => {}, openNewTab: () => {}, toggleFav: () => {}, hide: () => {}, resetUsage: () => {}, remove: () => {} };

function Components() {
  const [seg, setSeg] = useState<"auto" | "light" | "dark">("auto");
  const [sw, setSw] = useState(true);
  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <p className="text-[13px] text-muted-foreground">按鈕：主要／外框／文字／停用（Tab 鍵可看焦點框）</p>
        <div className="flex flex-wrap gap-3">
          <Button><LogIn aria-hidden />登入 iNCCU</Button>
          <Button variant="outline"><Plus aria-hidden />新增捷徑</Button>
          <Button variant="ghost">取消</Button>
          <Button disabled>停用</Button>
        </div>
      </div>
      <div className="grid gap-2">
        <p className="text-[13px] text-muted-foreground">輸入框：預設／錯誤</p>
        <Input placeholder="搜尋：成績、宿舍、請假" />
        <Input defaultValue="ftp://example" aria-invalid aria-describedby="err" />
        <p id="err" className="text-[14px] text-destructive-foreground">網址要以 http:// 或 https:// 開頭</p>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <Segmented label="深淺色" value={seg} onChange={setSeg} options={[{ value: "auto", label: "跟隨系統" }, { value: "light", label: "淺色" }, { value: "dark", label: "深色" }]} />
        <Switch label="範例開關" checked={sw} onChange={setSw} />
        <Badge>免登入</Badge>
        <Badge tone="brand">需登入 iNCCU</Badge>
        <Badge tone="now">5 分鐘後登出</Badge>
      </div>
    </div>
  );
}

function Demo() {
  const [a, b] = [SERVICES.find((s) => s.id === "sid-13")!, SERVICES.find((s) => s.id === "sid-137")!];
  return (
    <div className="-mx-5 border border-border">
      <div className="mx-5 flex items-baseline gap-3 pb-3 pt-5">
        <span className="whitespace-nowrap font-serif text-[clamp(1.375rem,6.4vw,1.75rem)] font-bold leading-none text-brand-ink dark:text-foreground">iNCCU 服務捷徑</span>
        <span className="ms-auto whitespace-nowrap text-[14px] font-medium text-muted-foreground tnum">已登入，約剩 42 分鐘</span>
      </div>
      <SectionLabel zh="常用" en="Most used" aside="依使用次數" className="mb-1 mt-5" />
      <ul role="list">
        <ServiceRow s={a} h={noop} fav uses={12} showCategory showIcon compact={false} />
        <ServiceRow s={b} h={noop} fav={false} uses={3} showCategory showIcon compact={false} />
      </ul>
      <div className="h-5" />
    </div>
  );
}

function Panel({ dark }: { dark: boolean }) {
  return (
    <div className={dark ? "dark" : "light"}>
      <div className="bg-background py-8 text-foreground">
        <p className="mx-5 mb-6 font-serif text-[24px] font-bold text-brand-ink dark:text-foreground">{dark ? "深色模式" : "淺色模式"}</p>

        <Block zh="調色盤" en="Palette" note={dark ? "手冊 P28 D／E" : "手冊 P26"}>
          <ul role="list" className="grid gap-3">
            {(dark ? DARK : PALETTE).map((c) => {
              const base = c.on ?? (dark ? "#080E1C" : "#FFFFFF");
              const r1 = ratio(c.hex, base);
              const vs = c.on ? (c.on === "#000000" ? "對黑字" : "對白字") : dark ? "對深底" : "對白底";
              return (
                <li key={c.name + c.hex} className="grid grid-cols-[48px_minmax(0,1fr)] items-start gap-3">
                  <span aria-hidden className="size-12 rounded-md border border-border" style={{ background: c.hex }} />
                  <span className="grid gap-1">
                    <span className="flex flex-wrap items-baseline gap-2">
                      <span className="font-bold">{c.name}</span>
                      <span className="text-[14px] text-muted-foreground tnum">{c.hex}</span>
                      <span className="text-[13px] text-muted-foreground tnum">{vs} {r1.toFixed(1)}:1（{grade(r1)}）</span>
                    </span>
                    <span className="text-[14px] leading-snug text-muted-foreground">{c.role}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </Block>

        <Block zh="字體" en="Typefaces" note="手冊 P32–33">
          <div className="grid gap-4">
            <div>
              <p className="font-serif text-[32px] font-bold leading-tight">服務捷徑 Crimson Text</p>
              <p className="text-[13px] text-muted-foreground">襯線：Crimson Text＋Noto Serif TC（源流明體的網頁替代）。只用於網站名稱與大標題。</p>
            </div>
            <div>
              <p className="text-[24px] font-bold leading-tight">成績查詢 Outfit 2026</p>
              <p className="text-[13px] text-muted-foreground">無襯線：Outfit＋Noto Sans TC（思源黑體）。所有介面文字與數字。</p>
            </div>
          </div>
        </Block>

        <Block zh="字級" en="Type scale">
          <dl className="grid gap-3">
            {[
              ["網站名稱", "font-serif text-[28px] font-bold leading-none", "iNCCU 服務捷徑"],
              ["區塊大標", "font-serif text-[24px] font-bold leading-tight", "個人化設定"],
              ["列標題 18", "text-[18px] font-bold", "宿舍修繕報修"],
              ["內文 16", "text-[16px]", "校內服務會先經過 iNCCU 登入，之後點服務就會直接進入。"],
              ["小字 14", "text-[14px] text-muted-foreground", "住宿・需登入 iNCCU・用過 3 次"],
              ["標籤 13", "text-[13px] font-medium", "常用 Most used"],
            ].map(([k, cls, text]) => (
              <div key={k} className="grid grid-cols-[6em_minmax(0,1fr)] items-baseline gap-3 border-t border-border pt-3">
                <dt className="text-[13px] text-muted-foreground">{k}</dt>
                <dd className={cls}>{text}</dd>
              </div>
            ))}
          </dl>
        </Block>

        <Block zh="間距與圓角" en="Spacing & radius" note="只用 4 8 12 16 20 24 32 40">
          <div className="grid gap-2">
            {[4, 8, 12, 16, 20, 24, 32, 40].map((n) => (
              <div key={n} className="flex items-center gap-3">
                <span className="w-8 text-end text-[13px] text-muted-foreground tnum">{n}</span>
                <span className="h-3 bg-primary" style={{ width: n * 4 }} />
              </div>
            ))}
            <div className="mt-4 flex gap-4">
              {[["4 標籤", "rounded-sm"], ["6 按鈕", "rounded-md"], ["8 對話框", "rounded-lg"]].map(([t, r]) => (
                <span key={t} className={`grid size-20 place-items-center border border-rule-strong text-[13px] ${r}`}>{t}</span>
              ))}
            </div>
          </div>
        </Block>

        <Block zh="元件" en="Components"><Components /></Block>

        <Block zh="標誌" en="Logo" note="頁尾高 48px">
          <div className="flex items-center gap-3">
            <img src={dark ? logoDark : logoLight} alt="" className="h-12 w-auto" />
            <span className="grid leading-tight">
              <span className="text-[15px] font-bold">{ORG_ZH}</span>
              <span lang="en" className="text-[13px] font-medium text-muted-foreground">{ORG_EN}</span>
            </span>
          </div>
          <p className="mt-3 text-[13px] text-muted-foreground">非學校官方網站，不使用校徽與校名標準字（指南 §1.5）。深色版把黑色字形改為白色，海浪圖樣保留原樣。</p>
        </Block>

        <Block zh="組合示範" en="Composition"><Demo /></Block>
      </div>
    </div>
  );
}

function Specimen() {
  return (
    <div className="select-text">
      <header className="mx-auto max-w-[1080px] px-5 pb-6 pt-10">
        <h1 className="font-serif text-[40px] font-bold leading-tight text-brand-ink dark:text-foreground">品牌範本</h1>
        <p className="mt-2 text-muted-foreground">iNCCU 服務捷徑｜{ORG_ZH}｜依據《國立政治大學品牌識別手冊》2025.08 v4 與政大網頁設計通用指南</p>
      </header>
      <div className="mx-auto grid max-w-[1080px] border-y border-border md:grid-cols-2">
        <Panel dark={false} />
        <Panel dark />
      </div>
    </div>
  );
}


createRoot(document.getElementById("root")!).render(<StrictMode><Specimen /></StrictMode>);
