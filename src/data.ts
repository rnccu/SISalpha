// 服務清單：換學期或網址變動時只改這個檔案。
// 校內服務網址格式：https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=<服務代碼>&g=n
// 來源：iNCCU 校園入口，整理於 2026-12-06。
import { ArrowRightLeft, Award, BadgeCheck, BookMarked, BookOpen, Brain, Building, Bus, Calendar, CalendarCheck, CalendarX, Car, ChartBar, Clock, Compass, CreditCard, Dices, Dumbbell, FileBadge, FileSpreadsheet, FileText, Gift, Globe, GraduationCap, Hammer, HeartHandshake, IdCard, Landmark, Laptop, Library, Link, ListChecks, MapPin, Megaphone, MessageSquareText, Mic, Music, Newspaper, Package, Percent, Plane, Presentation, Receipt, Scale, Search, Star, Stethoscope, Sun, ThumbsUp, Ticket, UserCog, Users, Utensils, Wallet, Wifi } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const DATA_UPDATED = "2026-12-06";

/**
 * iNCCU 登入網址：用不帶 ReturnUrl 的登入頁。
 * 2026-11-30 起 i.nccu 加了 CSP form-action 'self'，帶 ReturnUrl 登入時表單送出後會轉址到
 * webapp.nccu.edu.tw，Chrome 依 CSP 擋下，登入按鈕看起來按不下去（2026-12-08 查證）。
 * 登入後開服務一律走 ssoUrl，會順便建立 webapp 登入狀態。
 * 2026-12-28 再查：CSP 已沒有 form-action，直達網址未登入時也改成帶 ReturnUrl 的登入頁。學校可能再改，所以先不依賴它。
 */
export const LOGIN_URL = "https://i.nccu.edu.tw/Login.aspx";
/** 已登入會看到入口首頁，未登入才轉到登入頁；iOS App 用它來單純登入 */
export const PORTAL_URL = "https://i.nccu.edu.tw/";
/**
 * 免密碼直達：i.nccu 還記得你時直接跳到該服務，並順便替 webapp 重新建立登入狀態。
 * i.nccu 已登出時會掉到沒有 ReturnUrl 的登入頁（登入後要再點一次）。
 * 校內服務一律先走這條：Login.aspx 就算已登入也會要求重新輸入密碼，比多點一次更糟。
 */
export const ssoUrl = (sid: string) => `https://i.nccu.edu.tw/sso_app/NewMoltkeSSO.aspx?sid=${sid}&lan=zh-TW`;
export const sidOf = (url: string) => /webapp\.nccu\.edu\.tw\/SSO2\/AppTransfer\.aspx\?(?:.*&)?sid=(\d+)/.exec(url)?.[1] ?? null;
/**
 * 估計 i.nccu 閒置多久會登出；每次經 iNCCU 開服務都會重新計時。
 * 2026-12-06 實測：閒置 30、60、120 分鐘後 i.nccu 與 webapp 都還有效，所以取 2 小時。
 * 估太長也不會壞：免密碼直達失敗時只是停在 iNCCU 登入頁，登入後再點一次。
 */
export const SESSION_MS = 2 * 60 * 60 * 1000;

export const ICONS = { ArrowRightLeft, Award, BadgeCheck, BookMarked, BookOpen, Brain, Building, Bus, Calendar, CalendarCheck, CalendarX, Car, ChartBar, Clock, Compass, CreditCard, Dices, Dumbbell, FileBadge, FileSpreadsheet, FileText, Gift, Globe, GraduationCap, Hammer, HeartHandshake, IdCard, Landmark, Laptop, Library, Link, ListChecks, MapPin, Megaphone, MessageSquareText, Mic, Music, Newspaper, Package, Percent, Plane, Presentation, Receipt, Scale, Search, Star, Stethoscope, Sun, ThumbsUp, Ticket, UserCog, Users, Utensils, Wallet, Wifi } satisfies Record<string, LucideIcon>;
export type IconName = keyof typeof ICONS;

/** 自訂捷徑可選的圖示 */
export const CUSTOM_ICONS: IconName[] = ["Link", "Star", "BookMarked", "BookOpen", "FileText", "Calendar", "Laptop", "Library", "Users", "MapPin", "Globe", "FileSpreadsheet", "Megaphone", "Newspaper", "Utensils", "Music", "Bus", "Wifi"];

export type CategoryId = "course" | "academic" | "finance" | "housing" | "service" | "wellness" | "info";
export interface Category { id: CategoryId; name: string; en: string }
export interface Service {
  id: string;
  title: string;
  category: CategoryId;
  icon: IconName;
  tags: string[];
  url: string;
  custom?: boolean;
}

export const CATEGORIES: Category[] = [
  { id: "course", name: "課程", en: "Courses" },
  { id: "academic", name: "學籍與學術", en: "Academics" },
  { id: "finance", name: "學雜費與獎助", en: "Tuition & Aid" },
  { id: "housing", name: "住宿", en: "Housing" },
  { id: "service", name: "校園服務", en: "Campus Services" },
  { id: "wellness", name: "身心健康", en: "Wellness" },
  { id: "info", name: "校園資訊", en: "Campus Info" },
];

export const SERVICES: Service[] = [
  { id: "sid-89", title: "選課系統", category: "course", icon: "ListChecks", tags: ["選課", "加退選"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=89&g=n" },
  { id: "sid-174", title: "導師課選課", category: "course", icon: "Users", tags: ["導師"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=174&g=n" },
  { id: "sid-13", title: "成績查詢", category: "course", icon: "ChartBar", tags: ["成績", "GPA"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=13&g=n" },
  { id: "sid-88", title: "教學意見調查", category: "course", icon: "MessageSquareText", tags: ["期末", "評鑑"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=88&g=n" },
  { id: "sid-87", title: "教學優良教師投票", category: "course", icon: "ThumbsUp", tags: ["投票"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=87&g=n" },
  { id: "sid-189", title: "優良導師推薦", category: "course", icon: "Award", tags: ["導師"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=189&g=n" },
  { id: "sid-90", title: "超減修學分申請", category: "course", icon: "Scale", tags: ["學分", "超修", "減修"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=90&g=n" },
  { id: "sid-176", title: "出國選課申請", category: "course", icon: "Plane", tags: ["交換", "出國"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=176&g=n" },
  { id: "sid-104", title: "大四體育補修申請", category: "course", icon: "Dumbbell", tags: ["體育"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=104&g=n" },
  { id: "sid-15", title: "輔系雙主修申請", category: "academic", icon: "BookOpen", tags: ["輔系", "雙主修"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=15&g=n" },
  { id: "sid-216", title: "轉系申請", category: "academic", icon: "ArrowRightLeft", tags: ["轉系"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=216&g=n" },
  { id: "sid-17", title: "畢業離校檢核", category: "academic", icon: "BadgeCheck", tags: ["畢業", "離校"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=17&g=n" },
  { id: "sid-18", title: "論文題目登記", category: "academic", icon: "FileText", tags: ["論文", "研究生"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=18&g=n" },
  { id: "sid-218", title: "學位考試", category: "academic", icon: "Mic", tags: ["口試", "研究生"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=218&g=n" },
  { id: "sid-203", title: "學籍狀態查詢", category: "academic", icon: "IdCard", tags: ["學籍", "休學"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=203&g=n" },
  { id: "sid-195", title: "在學證明申請", category: "academic", icon: "FileBadge", tags: ["證明"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=195&g=n" },
  { id: "sid-136", title: "學雜費查詢", category: "finance", icon: "Receipt", tags: ["學費", "繳費"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=136&g=n" },
  { id: "sid-23", title: "就學貸款申請", category: "finance", icon: "Landmark", tags: ["貸款"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=23&g=n" },
  { id: "sid-29", title: "學雜費減免申請", category: "finance", icon: "Percent", tags: ["減免"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=29&g=n" },
  { id: "sid-27", title: "獎學金查詢", category: "finance", icon: "Gift", tags: ["獎學金"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=27&g=n" },
  { id: "sid-31", title: "個人獎學金申請", category: "finance", icon: "Award", tags: ["獎學金"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=31&g=n" },
  { id: "sid-105", title: "弱勢學生補助申請", category: "finance", icon: "HeartHandshake", tags: ["補助"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=105&g=n" },
  { id: "sid-25", title: "入帳明細查詢", category: "finance", icon: "Wallet", tags: ["入帳", "薪資"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=25&g=n" },
  { id: "sid-168", title: "工讀時數登錄", category: "finance", icon: "Clock", tags: ["工讀", "時數"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=168&g=n" },
  { id: "sid-137", title: "宿舍申請", category: "housing", icon: "Building", tags: ["宿舍"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=137&g=n" },
  { id: "sid-138", title: "宿舍分配結果", category: "housing", icon: "Dices", tags: ["宿舍", "抽籤"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=138&g=n" },
  { id: "sid-208", title: "宿舍修繕報修", category: "housing", icon: "Hammer", tags: ["宿舍", "報修"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=208&g=n" },
  { id: "sid-40", title: "宿舍包裹查詢", category: "housing", icon: "Package", tags: ["包裹"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=40&g=n" },
  { id: "sid-147", title: "暑期宿舍申請", category: "housing", icon: "Sun", tags: ["暑假", "宿舍"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=147&g=n" },
  { id: "sid-33", title: "個人基本資料維護", category: "service", icon: "UserCog", tags: ["資料", "通訊"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=33&g=n" },
  { id: "sid-133", title: "教室借用", category: "service", icon: "Presentation", tags: ["借教室"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=133&g=n" },
  { id: "sid-243", title: "場地借用", category: "service", icon: "MapPin", tags: ["借場地"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=243&g=n" },
  { id: "sid-49", title: "失物招領", category: "service", icon: "Search", tags: ["遺失"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=49&g=n" },
  { id: "sid-50", title: "重要會議查詢", category: "service", icon: "CalendarCheck", tags: ["會議", "校務會議"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=50&g=n" },
  { id: "sid-75", title: "活動報名", category: "service", icon: "Ticket", tags: ["活動"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=75&g=n" },
  { id: "sid-96", title: "學生證補發申請", category: "service", icon: "CreditCard", tags: ["學生證"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=96&g=n" },
  { id: "sid-191", title: "請假系統", category: "service", icon: "CalendarX", tags: ["請假"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=191&g=n" },
  { id: "sid-219", title: "停車證申請", category: "service", icon: "Car", tags: ["停車"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=219&g=n" },
  { id: "sid-41", title: "校園診所", category: "wellness", icon: "Stethoscope", tags: ["看診", "健康"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=41&g=n" },
  { id: "sid-45", title: "諮商預約", category: "wellness", icon: "Brain", tags: ["心理", "諮商"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=45&g=n" },
  { id: "sid-230", title: "UCAN 職涯測驗", category: "wellness", icon: "Compass", tags: ["職涯"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=230&g=n" },
  { id: "sid-200", title: "Eduroam WiFi 設定", category: "info", icon: "Wifi", tags: ["網路", "wifi"], url: "https://webapp.nccu.edu.tw/SSO2/AppTransfer.aspx?sid=200&g=n" },
  { id: "course-query", title: "課程查詢", category: "course", icon: "Library", tags: ["課表", "開課"], url: "https://qrysub.nccu.edu.tw/" },
  { id: "moodle", title: "Moodle 數位學習", category: "course", icon: "Laptop", tags: ["作業", "教材"], url: "https://moodle45.nccu.edu.tw/" },
  { id: "calendar", title: "校園行事曆", category: "info", icon: "Calendar", tags: ["行事曆"], url: "https://www.nccu.edu.tw/p/426-1000-14.php?Lang=zh-tw" },
  { id: "bus", title: "校園公車動態", category: "info", icon: "Bus", tags: ["公車", "交通"], url: "https://sgnweb.nccu.edu.tw/campusbus/" },
];

export const needsLogin = (s: Pick<Service, "url">) => /webapp\.nccu\.edu\.tw/.test(s.url);
