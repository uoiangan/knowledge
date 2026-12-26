import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
import {createRequire} from "node:module";
const base=path.dirname(fileURLToPath(import.meta.url)), engine=path.resolve(process.argv[2]||"../engine");
const read=f=>fs.readFileSync(f,"utf8");
const run=(command,args,cwd)=>{
 const result=spawnSync(command,args,{cwd,stdio:"inherit"});
 if (result.error) throw result.error;
 if (result.status!==0) throw new Error(command+" failed: "+result.status);
};
run(process.platform==="win32"?"python":"python3",["-B","guard.py"],base);
if(JSON.parse(read(path.join(engine,"package.json"))).version!=="4.5.2") throw Error("Use pinned Quartz 4.5.2");
process.chdir(engine);
const Q=createRequire(path.join(engine,"package.json"));
const sharp=Q("sharp");
const original=file=>{
 let bak=file+".original";
 if(!fs.existsSync(bak)) fs.copyFileSync(file,bak);
 return read(bak);
};
const write=(f,t)=>fs.writeFileSync(f,t);
const config=original("quartz.config.ts")
.replace('pageTitle: "Quartz 4"', 'pageTitle: "UOIANGAN"')
.replace(/analytics: \{[^}]*\}/,'analytics: null')
.replace('"en-US"','"zh-CN"').replace('"quartz.jzhao.xyz"','"uoiangan.github.io/knowledge"')
.replace('"googleFonts"','"local"').replace('cdnCaching: true','cdnCaching: false')
.replace('Schibsted Grotesk','Segoe UI').replace('Source Sans Pro','Segoe UI').replace('IBM Plex Mono','Consolas')
.replace('#faf8f8','#fbfbf8').replace('#e5e5e5','#dfe4e6').replace('#4e4e4e','#293748').replace('#2b2b2b','#13202f').replace('#284b63','#235e95').replace('#84a59d','#117462')
.replace('["frontmatter", "git", "filesystem"]','["frontmatter", "filesystem"]')
.replace('"shortest"','"relative"')
.replace('Plugin.Static(),','').replace('Plugin.Assets(),','').replace('Plugin.CustomOgImages(),','')
.replace('enableRSS: true','enableRSS: false');
write("quartz.config.ts",config);
write("quartz.layout.ts",original("quartz.layout.ts")
.replace(/GitHub: [\s\S]*?"Discord Community": [^\n]+/,'GitHub: "https://github.com/uoiangan/knowledge",')
.replaceAll('Component.Breadcrumbs()', 'Component.Breadcrumbs({rootName: "首页"})')
.replaceAll('Component.Explorer()','Component.Explorer({ title: "笔记目录" })')
.replaceAll('Component.ContentMeta(),','').replace('Component.ContentMeta()]',']')
.replace('Component.Graph()', 'Component.Graph({localGraph:{depth:1,showTags:false},globalGraph:{showTags:false}})'));
write("quartz/styles/custom.scss",'@use "./base.scss";\n'+read(path.join(base,'site.scss')));
const mark='<svg width="168" height="168" xmlns="http://www.w3.org/2000/svg"><rect width="168" height="168" rx="42" fill="#235e95"/><path d="M41 40v52a43 43 0 0 0 86 0V40" fill="none" stroke="#fff" stroke-width="13"/><circle cx="84" cy="62" r="10" fill="#c1eadc"/></svg>';
await sharp(Buffer.from(mark)).png().toFile("quartz/static/icon.png");
const source=path.join(base,"content");
run(process.execPath,['quartz/bootstrap-cli.mjs','build','-d',source,'-o','public','--concurrency=1'],engine);
const dist="public/static/";
fs.mkdirSync(dist,{recursive:true});
fs.copyFileSync("quartz/static/icon.png",dist+"icon.png");
await sharp({create:{width:1200,height:630,channels:3,background:"#f2f6fc"}}).composite([{input:Buffer.from(mark)}]).png().toFile(dist+"og-image.png");
const math='node_modules/katex/dist/';
fs.cpSync(math+'fonts',dist+'fonts',{recursive:true});
for(const f of ['katex.min.css','contrib/copy-tex.min.js'])fs.copyFileSync(math+f,dist+path.basename(f));
fs.copyFileSync("node_modules/katex/LICENSE",dist+"katex-license.txt");
fs.copyFileSync("LICENSE.txt",dist+"quartz-license.txt");
fs.copyFileSync(path.join(base,"study.js"),dist+"study.js");
for (const f of fs.readdirSync("public",{recursive:true}).filter(x=>x.endsWith(".html"))){
 const file=path.join("public",f);
 const rel=path.relative(path.dirname(file),"public/static").split(path.sep).join("/");
 const out=read(file).replace(/<link[^>]*cdnjs\.cloudflare\.com[^>]*>/g,"").replaceAll(/https:\/\/cdn\.jsdelivr\.net\/npm\/katex@[\d.]+\/dist\/(?:contrib\/)?/g,rel+"/")
  .replace("</body>",'<script src="'+rel+'/study.js" defer></script></body>');
 if(/class="katex-error"|<img[\s>]|data:image|file:\/\/\/|knowledge-private/i.test(out))throw Error("Check math / embeds: "+file);
 write(file,out);
}

