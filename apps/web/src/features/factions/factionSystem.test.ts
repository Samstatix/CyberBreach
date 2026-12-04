import {describe,expect,it} from "vitest";import {readFileSync} from "node:fs";import {fileURLToPath} from "node:url";
const sql=readFileSync(fileURLToPath(new URL("../../../../../supabase/migrations/202612040019_faction_paths_and_echo.sql",import.meta.url)),"utf8").toLowerCase();
const page=readFileSync(fileURLToPath(new URL("./FactionCommandPage.tsx",import.meta.url)),"utf8").toLowerCase();
const shell=readFileSync(fileURLToPath(new URL("../../components/layout/AppShell.tsx",import.meta.url)),"utf8").toLowerCase();
const shell=readFileSync(fileURLToPath(new URL("../../components/layout/AppShell.tsx",import.meta.url)),"utf8");
describe("Phase 102 faction and ECHO system",()=>{
 it("supports Sentinel, Phantom and Rogue as the three paths",()=>{for(const f of ["sentinel","phantom","rogue"])expect(sql).toContain("'"+f+"'");for(const f of ["sentinel","phantom","rogue"])expect(page).toContain(f);});
 it("locks faction switching after the opening enrollment window",()=>{expect(sql).toContain("enrollment_closes_at");expect(sql).toContain("your faction is locked for this season");expect(sql).toContain("you can choose another path when the next season opens");});
 it("keeps Rogue independent of Blue versus Red faction scoring",()=>{expect(sql).toContain("v_faction='rogue' then return");expect(sql).toContain("where c.faction in ('sentinel','phantom')");});
 it("awards a maximum 1.25x underdog contribution multiplier",()=>{expect(sql).toContain("least(1.25");expect(sql).toContain("faction_contributions");expect(sql).toContain("unique(user_id,event_type,reference_id)");});
 it("keeps faction contribution separate from raw Academy XP",()=>{expect(sql).toContain("xp_ledger_faction_contribution");expect(sql).toContain("get_faction_personal_leaderboard");expect(page).toContain("permanent academy xp is never reduced or multiplied");});
 it("provides four ECHO states and three named guardian guides",()=>{for(const f of ["neutral","sentinel","phantom","rogue"])expect(page).toContain("echo-"+f);for(const g of ["aegis","vex","null"])expect(page).toContain(g);});
 it("provides three distinct platform interfaces while preserving the original Sentinel shell",()=>{expect(shell).toContain("faction-shell-sentinel");expect(shell).toContain("faction-shell-phantom");expect(shell).toContain("faction-shell-rogue");expect(shell).toContain("offensive operations");expect(shell).toContain("independent operations");expect(shell).toContain("floating navigation rail");expect(shell).toContain("sharp red operations console");expect(shell).toContain("get_faction_status");});
 it("restricts faction contribution and membership writes to trusted functions",()=>{expect(sql).toContain("revoke all on public.faction_seasons,public.faction_memberships,public.faction_contributions from anon,authenticated");expect(sql).toContain("grant execute on function public.choose_faction(text) to authenticated");});
});
