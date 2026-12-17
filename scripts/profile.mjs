import { readFileSync, existsSync } from "node:fs";

export const read = path => JSON.parse(readFileSync(path, "utf8"));
export const profile = read("profile.json");
export function getName() {
    if (profile.showRealName !== true) return "";
    const local = "profile.local.json";
    const name = process.env.REAL_NAME_ROMANIZED ??
        (!process.env.CI && existsSync(local) ? read(local).realNameRomanized : "");
    return typeof name === "string" ? name.trim() : "";
}
