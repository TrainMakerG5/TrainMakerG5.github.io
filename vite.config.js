import { defineConfig } from "vite";
import { profile, getName, read } from "./scripts/profile.mjs";

export default defineConfig(({ mode }) => {
    const draft = mode !== "release";
    const contentFile = draft ? "content/demo.json" : "content/works.json";
    const works = read(contentFile);
    works.sort((a,b) => a.order - b.order);
    for (const key of ["id", "order"]) {
        if (new Set(works.map(item => item[key])).size !== works.length) throw Error("Duplicate " + key);
    }
    if (works[0]?.id !== "about") throw Error("About Me must come first");
    for (const item of works) {
        const original = item.text[item.sourceLang ?? "ja"];
        if (!item.id || !original?.title || !original.summary || !Number.isFinite(item.order)
            || !Number.isInteger(item.art.seed)) throw Error("Invalid work " + item.id);
    }
    const title = profile.handles.join(" / ");
    return {
        base: process.env.SITE_BASE || "./",
        server: { fs: { deny: ["**/.env*", "**/*.{crt,pem}", "**/.git/**", "**/profile.local.json"] } },
        define: {
            __NAME__: JSON.stringify(getName()),
            __WORKS__: JSON.stringify(works)
        },
        plugins: [{
            name: "portfolio-title",
            configureServer(server) {
                server.watcher.on("change", path => {
                    if (path.replaceAll("\\", "/").endsWith("/" + contentFile)) {
                        void server.restart();
                    }
                });
            },
            transformIndexHtml(html) {
                return html.replaceAll("__TITLE__", title);
            }
        }]
    };
});
