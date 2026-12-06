// 平台的六個功能。換網址只改這裡。
import { Bus, CalendarSearch, Home, IdCard, Library, Map, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Route = "home" | "inccu" | "courses" | "bus" | "map" | "library" | "member";

export interface Module {
  id: Route;
  title: string;
  /** 手機底部導覽列用的短名 */
  short: string;
  en: string;
  icon: LucideIcon;
  desc: string;
  /** 「免登入」「iNCCU 帳號」這類提示 */
  note?: string;
  /** 有值時用內嵌畫面開啟這個網址 */
  embed?: string;
  /** 內嵌時的出處說明 */
  source?: string;
}

export const MODULES: Module[] = [
  { id: "inccu", title: "iNCCU 捷徑", short: "iNCCU", en: "iNCCU Shortcuts", icon: Zap,
    desc: "選課、成績、宿舍等校內服務", note: "iNCCU 帳號" },
  { id: "courses", title: "課程查詢", short: "課程", en: "Course Search", icon: CalendarSearch,
    desc: "全校課程、時間、教室與教師", note: "免登入",
    embed: "https://qrysub.nccu.edu.tw/", source: "政大全校課程查詢系統" },
  { id: "bus", title: "校園公車", short: "公車", en: "Shuttle", icon: Bus,
    desc: "校園公車與聯外公車的下一班時刻", note: "免登入",
    embed: "https://rnccu.github.io/SBPalpha/", source: "NCCU Shuttle" },
  { id: "map", title: "校園地圖", short: "地圖", en: "Campus Map", icon: Map,
    desc: "大樓、教室、步道與校園設施位置", note: "免登入",
    embed: "https://bdmap.nccu.edu.tw/zh-tw/campus-mapbox?layout=0", source: "政大校園導覽" },
  { id: "library", title: "圖書館", short: "圖書館", en: "Library", icon: Library,
    desc: "館藏查詢、借閱紀錄、續借與預約", note: "圖書館帳號" },
  { id: "member", title: "會員", short: "會員", en: "Member", icon: IdCard,
    desc: "學號 QR code、帳號與個人化設定" },
];

export const HOME: Pick<Module, "id" | "title" | "short" | "en" | "icon"> = { id: "home", title: "首頁", short: "首頁", en: "Home", icon: Home };

/** 手機底部導覽列放的五個（其餘從首頁進入） */
export const TAB_BAR: Route[] = ["home", "inccu", "bus", "library", "member"];

export const mod = (id: Route) => (id === "home" ? HOME : MODULES.find((m) => m.id === id)!);

/* ---------- 圖書館（Ex Libris Primo VE，登入走圖書館自己的 SAML IdP） ---------- */
const VID = "886NCCU_INST:886NCCU_INST";
const PRIMO = "https://nccu.primo.exlibrisgroup.com";

/** 經由圖書館登入再跳到 target。已登入圖書館時會直接通過，不用再輸入密碼。 */
export const libLogin = (target = `${PRIMO}/discovery/search?vid=${VID}`) =>
  `${PRIMO}/primaws/suprimaExtLogin?institution=886NCCU_INST&target-url=${encodeURIComponent(target)}` +
  `&authenticationProfile=nccu_saml&idpCode=nccu_saml&auth=SAML&view=${encodeURIComponent(VID)}`;

export const libSearch = (q: string) =>
  `${PRIMO}/discovery/search?query=any,contains,${encodeURIComponent(q)}&vid=${VID}&lang=zh-tw`;

export const LIB_ACCOUNT = `${PRIMO}/discovery/account?vid=${VID}&section=overview&lang=zh-tw`;

export const LIB_LINKS = [
  { title: "個人借閱紀錄", meta: "續借、預約、逾期", url: libLogin(LIB_ACCOUNT), login: true },
  { title: "借閱中的資料", meta: "到期日與續借", url: libLogin(`${PRIMO}/discovery/account?vid=${VID}&section=loans&lang=zh-tw`), login: true },
  { title: "預約與調閱", meta: "預約狀態", url: libLogin(`${PRIMO}/discovery/account?vid=${VID}&section=requests&lang=zh-tw`), login: true },
  { title: "電子資源：資料庫", meta: "校外使用需登入", url: `${PRIMO}/discovery/dbsearch?vid=${VID}&lang=zh-tw` },
  { title: "電子資源：電子期刊", meta: "校外使用需登入", url: `${PRIMO}/discovery/jsearch?vid=${VID}&lang=zh-tw` },
  { title: "台聯大館藏查詢", meta: "清華、陽明交大、中央", url: `${PRIMO}/discovery/search?tab=UST&search_scope=UST&vid=${VID}&lang=zh-tw` },
  { title: "開放時間", meta: "各館開館時間", url: "https://www.lib.nccu.edu.tw/p/404-1000-532.php?Lang=zh-tw" },
  { title: "圖書館首頁", meta: "公告與服務", url: "https://www.lib.nccu.edu.tw/" },
];
