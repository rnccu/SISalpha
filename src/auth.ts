// 用學校給的 Google 帳號登入（Google Identity Services，純前端）。
// 流程：Google 按鈕 → 取得 ID token（JWT）→ 用 Google 公鑰驗章 → 檢查 aud／iss／exp／hd
// → 取出 email 的 @ 前段當學號 → 存在這台裝置。之後不再需要 token。
import { useCallback, useEffect, useState } from "react";
import { GOOGLE_CLIENT_ID, SCHOOL_DOMAIN, STUDENT_ID } from "@/config";

export interface Member {
  email: string;
  name: string;
  picture?: string;
  /** 學號；不是學生帳號（例如教職員）時為 null */
  studentId: string | null;
  signedInAt: number;
  demo?: boolean;
}

const KEY = "zzxd:member";

/* ---------- Google Identity Services 型別（只寫用到的部分） ---------- */
interface CredentialResponse { credential: string }
interface GsiId {
  initialize(o: {
    client_id: string;
    callback: (r: CredentialResponse) => void;
    hd?: string;
    auto_select?: boolean;
    use_fedcm_for_prompt?: boolean;
    use_fedcm_for_button?: boolean;
    itp_support?: boolean;
  }): void;
  renderButton(el: HTMLElement, o: Record<string, unknown>): void;
  disableAutoSelect(): void;
}
declare global { interface Window { google?: { accounts: { id: GsiId } } } }

let gsiPromise: Promise<GsiId> | null = null;
export function loadGsi(): Promise<GsiId> {
  gsiPromise ??= new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve(window.google.accounts.id);
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => (window.google?.accounts?.id ? resolve(window.google.accounts.id) : reject(new Error("gsi")));
    s.onerror = () => { gsiPromise = null; reject(new Error("無法連線到 Google")) };
    document.head.append(s);
  });
  return gsiPromise;
}

/* ---------- 驗證 ID token ---------- */
const b64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), (c) => c.charCodeAt(0));

interface Claims {
  iss: string; aud: string; exp: number; email: string; email_verified: boolean;
  hd?: string; name?: string; picture?: string;
}

export class SignInError extends Error {}

export async function verifyCredential(jwt: string): Promise<Member> {
  const [h, p, sig] = jwt.split(".");
  const header = JSON.parse(new TextDecoder().decode(b64url(h))) as { kid: string; alg: string };
  const claims = JSON.parse(new TextDecoder().decode(b64url(p))) as Claims;

  // 簽章：Google 公開金鑰（允許跨網域讀取）
  const { keys } = await fetch("https://www.googleapis.com/oauth2/v3/certs").then((r) => r.json()) as { keys: (JsonWebKey & { kid: string })[] };
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk || header.alg !== "RS256") throw new SignInError("登入憑證無法驗證，請再試一次。");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64url(sig), new TextEncoder().encode(`${h}.${p}`));
  if (!ok) throw new SignInError("登入憑證無法驗證，請再試一次。");

  if (!["accounts.google.com", "https://accounts.google.com"].includes(claims.iss)) throw new SignInError("登入憑證來源不正確。");
  if (claims.aud !== GOOGLE_CLIENT_ID) throw new SignInError("登入憑證不是發給本站的。");
  if (claims.exp * 1000 < Date.now()) throw new SignInError("登入憑證已過期，請再登入一次。");
  if (claims.hd !== SCHOOL_DOMAIN || !claims.email.endsWith(`@${SCHOOL_DOMAIN}`) || !claims.email_verified) {
    throw new SignInError(`請改用學校的 Google 帳號（學號@${SCHOOL_DOMAIN}）登入。你剛才用的是 ${claims.email}。`);
  }
  const local = claims.email.split("@")[0];
  return {
    email: claims.email,
    name: claims.name ?? local,
    picture: claims.picture,
    studentId: STUDENT_ID.test(local) ? local : null,
    signedInAt: Date.now(),
  };
}

export const DEMO_MEMBER: Member = {
  email: `12341234@${SCHOOL_DOMAIN}`, name: "示範同學", studentId: "12341234", signedInAt: 0, demo: true,
};

/* ---------- 登入狀態 ---------- */
function read(): Member | null {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "null") } catch { return null }
}

export function useMember() {
  const [member, setMember] = useState<Member | null>(read);
  useEffect(() => {
    if (member) localStorage.setItem(KEY, JSON.stringify(member));
    else localStorage.removeItem(KEY);
  }, [member]);
  // 其他分頁登出時同步
  useEffect(() => {
    const on = (e: StorageEvent) => e.key === KEY && setMember(read());
    addEventListener("storage", on);
    return () => removeEventListener("storage", on);
  }, []);
  const signOut = useCallback(() => {
    window.google?.accounts.id.disableAutoSelect();
    setMember(null);
  }, []);
  return [member, setMember, signOut] as const;
}
