import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { read, profile } from "./profile.mjs";

if (profile.showRealName !== true) {
    const names = [process.env.REAL_NAME_ROMANIZED,
        existsSync("profile.local.json") && read("profile.local.json").realNameRomanized]
        .filter(n => typeof n === "string" && n.trim());
    for (const path of readdirSync("dist", { recursive: true })) {
        const file = "dist/" + path;
        if (!statSync(file).isFile()) continue;
        const bytes = readFileSync(file);
        for (const raw of names) {
            const name = raw.trim();
            if ([name, encodeURIComponent(name)].some(s => bytes.includes(s) || path.includes(s)))
                throw Error("Unexpected private name in output");
        }
    }
}
