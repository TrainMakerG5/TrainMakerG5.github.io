import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync,existsSync } from "node:fs";

mkdirSync(".test",{recursive:true});
const browser = await chromium.launch({channel:"chrome",headless:true});
try {
    const page = await browser.newPage({viewport:{width:1366,height:768},locale:"ja-JP",hasTouch:true});
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror",err=>{errors.push(err);console.error(err);});
    const snap = async name=>{
        await page.waitForTimeout(550);
        await page.screenshot({path:".test/"+name+".png"});
    };
    if (!process.argv[2]) {
        await page.route("http://portfolio.test/**",route=>{
            const file="dist"+new URL(route.request().url()).pathname;
            return existsSync(file)?route.fulfill({path:file}):route.abort();
        });
    }
    await page.goto(process.argv[2] || "http://portfolio.test/index.html");
    await page.waitForSelector("h1");
    await page.evaluate(()=>document.fonts.ready);
    await snap("home");
    await page.locator('a[href="#works"]').click();
    await page.waitForTimeout(1000);
    await snap("about");
    await page.getByRole("link",{name:"GitHub ↗",exact:true}).waitFor();
    await page.getByRole("link",{name:"AtCoder ↗",exact:true}).waitFor();
    assert.match(await page.locator("aside button").nth(2).innerText(),/SICHI2026 - 展示/);
    await page.getByRole("button",{name:"English"}).click();
    assert.match(await page.locator("aside button").nth(2).innerText(),/SICHI2026 - Exhibition/);
    await page.locator("aside button").first().focus();
    await page.keyboard.press("ArrowDown");
    assert.equal(await page.locator("h2").innerText(),"Novellog");
    const repo = page.locator("article a");
    assert.equal(await repo.count(),1);
    assert.equal(await repo.getAttribute("href"),"https://github.com/TrainMakerG5/novellog");
    assert.equal(await repo.innerText(),"View code on GitHub ↗");
    await page.getByRole("button",{name:"日本語"}).click();
    assert.equal(await repo.innerText(),"GitHubでコードを見る ↗");
    await page.getByRole("button",{name:"Français"}).click();
    assert.equal(await repo.innerText(),"Voir le code sur GitHub ↗");
    await snap("novel");
    for (const width of [1024,840,839,360]) {
        await page.setViewportSize({width,height:780});
        await page.waitForTimeout(250);
        assert.equal(await page.locator("h2").innerText(),"Novellog");
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await snap("mobile");
    await page.getByRole("button",{name:"Sommaire"}).click();
    await page.keyboard.press("Escape");
    assert(await page.evaluate(()=>document.activeElement.innerText.includes("Sommaire")));
    await page.getByRole("button",{name:"Sommaire"}).click();
    await page.locator("dialog button",{hasText:"SICHI2026"}).click();
    assert.equal(await page.locator("h2").innerText(),"SICHI2026 - Exposition");
    await snap("subtitle");
    await page.locator("article canvas").evaluate(el=>{
        for (const [type,x] of [["touchstart",30],["touchend",200]]) {
            const t=new Touch({identifier:1,target:el,clientX:x,clientY:150});
            el.dispatchEvent(new TouchEvent(type,{touches:[t],changedTouches:[t],bubbles:true}));
        }
    });
    assert.equal(await page.locator("h2").innerText(),"Novellog");
    await page.locator("header a").click();
    await page.waitForTimeout(1000);
    await snap("smallhome");
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.waitForTimeout(400);
    assert.equal(await page.locator("h1 span").count(),2);
    assert.equal(await page.locator("html").getAttribute("lang"),"fr");
    assert.deepEqual(errors,[]);
    console.log("OK");
} finally {
    await browser.close();
}
