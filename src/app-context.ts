import { createContext, useContext } from "react";
import type { Member } from "@/auth";
import type { Route } from "@/modules";
import type { Settings } from "@/store";

export interface AppCtx {
  s: Settings;
  update: (p: Partial<Settings> | ((s: Settings) => Partial<Settings>)) => void;
  replace: (s: Settings) => void;
  member: Member;
  signOut: () => void;
  navigate: (r: Route) => void;
}
export const Ctx = createContext<AppCtx | null>(null);
export const useApp = () => useContext(Ctx)!;
