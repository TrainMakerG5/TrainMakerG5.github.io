import { cpSync, readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { build } from "vite";
import assert from "node:assert/strict";

const root = ".test/privacy";
mkdirSync(root,{recursive:true});
for (const path of ["src","scripts","index.html","vite.config.js","package.json","tsconfig.json"]) {
    cpSync(path,root+"/"+path,{recursive:true});
}
mkdirSync(root+"/content",{recursive:true});
cpSync("content/demo.json",root+"/content/works.json");
process.chdir(root);
const name="TestIdentity987X";
const profile={handles:["TravelSashimi","TrainMakerG5"],events:[],social:[]};
for (const [show,secret] of [[true,name],[false,name],[true,""]]) {
    process.env.REAL_NAME_ROMANIZED=secret;
    writeFileSync("profile.json",JSON.stringify({...profile,showRealName:show}));
    await build({mode:"release",logLevel:"error"});
    const html=readFileSync("dist/index.html","utf8");
    assert(!html.includes(name));
    const contains=readdirSync("dist/assets").some(f=>readFileSync("dist/assets/"+f).includes(name));
    assert.equal(contains,Boolean(show && secret));
    console.log("Privacy OK",show,Boolean(secret));
}
