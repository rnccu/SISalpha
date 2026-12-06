import { useCallback, useEffect, useState } from "react";
import type { CategoryId, Service } from "@/data";

export interface Usage { n: number; last: number }

export interface Settings {
  theme: "auto" | "light" | "dark";
  density: "comfy" | "compact";
  icons: boolean;
  topN: number;
  topSort: "count" | "recent";
  allSort: "default" | "count" | "name";
  target: "_blank" | "_self";
  remind: boolean;
  hiddenCats: CategoryId[];
  hiddenSvcs: string[];
  favs: string[];
  custom: Service[];
  usage: Record<string, Usage>;
  loginAt: number;
}

export const DEFAULTS: Settings = {
  theme: "auto",
  density: "comfy",
  icons: true,
  topN: 6,
  topSort: "count",
  allSort: "default",
  target: "_blank",
  remind: true,
  hiddenCats: [],
  hiddenSvcs: [],
  favs: [],
  custom: [],
  usage: {},
  loginAt: 0,
};

const KEY = "inccuPortal:v3";

function read(key: string): Record<string, unknown> | null {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") } catch { return null }
}

/** 讀取設定；沿用舊版原型留下的收藏、使用次數與自訂捷徑 */
function load(): Settings {
  const now = read(KEY);
  if (now) return { ...DEFAULTS, ...now } as Settings;
  const v2 = read("inccuPortal:v2") ?? {};
  const v1favs = read("inccuPortal:favorites");
  const s: Settings = { ...DEFAULTS };
  if (Array.isArray(v2.favs)) s.favs = v2.favs as string[];
  else if (Array.isArray(v1favs)) s.favs = v1favs as unknown as string[];
  if (v2.usage && typeof v2.usage === "object") s.usage = v2.usage as Settings["usage"];
  if (Array.isArray(v2.hiddenSvcs)) s.hiddenSvcs = v2.hiddenSvcs as string[];
  if (Array.isArray(v2.custom)) s.custom = (v2.custom as Service[]).map((c) => ({ ...c, icon: "Link", custom: true }));
  return s;
}

export function parseImport(text: string): Settings {
  const data = JSON.parse(text);
  if (!data || typeof data !== "object") throw new Error("格式不正確");
  return { ...DEFAULTS, ...data };
}

export function useSettings() {
  const [s, setS] = useState<Settings>(load);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(s)) }, [s]);
  useEffect(() => {
    const root = document.documentElement;
    if (s.theme === "auto") delete root.dataset.theme;
    else root.dataset.theme = s.theme;
  }, [s.theme]);
  const update = useCallback((patch: Partial<Settings> | ((s: Settings) => Partial<Settings>)) => {
    setS((prev) => ({ ...prev, ...(typeof patch === "function" ? patch(prev) : patch) }));
  }, []);
  return [s, update, setS] as const;
}

/** 每 30 秒更新一次「現在」，讓登入剩餘時間跟著走 */
export function useNow(ms = 30_000) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
