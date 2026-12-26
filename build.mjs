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
.replace('pageTitle: "Quartz 4"', 'pageTitle: "IANGAN"')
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
write("quartz/styles/custom.scss",'@use "./base.scss";\n');
const mark='<svg xmlns="http://www.w3.org/2000/svg" class="fn-mark" aria-hidden="true" width="168" height="168" viewBox="0 0 40 40" fill="none"><path d="M2 11.3 17.7 18v17L2 28.2Z" fill="#1642c6"/><path d="m2 6 15.7 6.6V17L2 10.4Z" fill="#4185fc"/><path d="m20 14 17-8v6l-17 7.8Z" fill="#ffac39"/><path d="M20 21.6 37 14v5.7l-17 7.6Z" fill="#588eff"/><path d="m20 29.3 17-7.6v6L20 35.4Z" fill="#2151db"/><path d="M7 3 19 8.1 30.3 3l3.3 1.5L19 11 4 4.6Z" fill="#87bafa"/></svg>';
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


{
// Original line icons and mathematical illustrations. Geometry is generated at build time.
const symbols = {
 home:'<path d="M3 10 12 3l9 7v10H15v-6H9v6H3z"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h12"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 left:'<path d="M20 12H4m6-6-6 6 6 6"/>',
 up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
 down:'<path d="M12 4v16m-6-6 6 6 6-6"/>',
 diagonal:'<path d="M6 18 18 6M7 6h11v11"/>',
 angle:'<path d="m6 9 6 6 6-6"/>',
 next:'<path d="m9 6 6 6-6 6"/>',
 moon:'<path d="M21 13.3A9 9 0 0 1 10.8 3.1a9.1 9.1 0 1 0 10.2 10.2Z"/>',
 sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 1.5v2.1M12 20.4v2.1M1.5 12h2.1M20.4 12h2.1M4.6 4.6l1.5 1.5m11.8 11.8 1.5 1.5M4.6 19.4l1.5-1.5M17.9 6.1l1.5-1.5"/>',
 swap:'<path d="M3 11a9 9 0 0 1 15.7-5.2l2.3 3M21 3v6h-6M21 13a9 9 0 0 1-15.7 5.2L3 15m0 6v-6h6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
 panel:'<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M9 4v16M5 8h1m-1 3h1"/>',
 quiz:'<path d="M9 17q0-1.8-2.4-4.5a7 7 0 1 1 10.8 0Q15 15.2 15 17H9Zm.6 3h4.8M11 22h2M9 8.7c.3-1.4 1.2-2.2 2.7-2.5"/>',
 map:'<circle cx="12" cy="5" r="2.8"/><circle cx="5" cy="18" r="2.8"/><circle cx="19" cy="18" r="2.8"/><path d="m10.5 7.5-4 8m7-8 4 8M8 18h8"/>',
 toc:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.35M3 12h.35M3 19h.35" stroke-width="2.2"/>',
 book:'<path d="M12 6Q7.7 3 2 4.7v14q5.7-1.7 10 1.3 4.3-3 10-1.3v-14Q16.3 3 12 6Zm0 0v14"/>',
 mark:'<path d="M6 4a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 4v17l-6-4-6 4z"/>',
 detail:'<rect x="4" y="4" width="16" height="17" rx="2"/><rect x="8" y="2" width="8" height="4" rx="1.5"/><path d="m8 13 3 3 5-6"/>',
 bolt:'<path d="m13.5 2-10 12h7L10 22l10.5-13h-8z"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5"/>',
 idea:'<path d="M10 3q1.1 8.1 8 9-7 1-8 9-1-8-8-9 7-1 8-9Zm9-1v6m-3-3h6m-2 11v4m-2-2h4"/>',
 expand:'<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
 shrink:'<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 print:'<path d="M6 8V3h12v5M6 17H3V8h18v9h-3"/><path d="M6 13h12v8H6zm11-2h1"/>',
 page:'<path d="M5 3h9l5 5v13H5zM14 3v6h5M8 13h8m-8 4h5"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 send:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 16v-5M12 7.5v.5"/>',
 pin:'<path d="m12 22 1-5 5-2-5-2-1-5-1 5-5 2 5 2zM5 2v6M2 5h6M19 5v5m-2.5-2.5h5"/>',
}
function icon(name,size=20){
 if(!symbols[name])throw Error(name)
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" class="ui-icon ui-'+name+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+symbols[name]+'</svg>'
}
const mark='<svg class="fn-mark" aria-hidden="true" width="37" height="37" viewBox="0 0 40 40" fill="none"><path d="M2 11.3 17.7 18v17L2 28.2Z" fill="#1642c6"/><path d="m2 6 15.7 6.6V17L2 10.4Z" fill="#4185fc"/><path d="m20 14 17-8v6l-17 7.8Z" fill="#ffac39"/><path d="M20 21.6 37 14v5.7l-17 7.6Z" fill="#588eff"/><path d="m20 29.3 17-7.6v6L20 35.4Z" fill="#2151db"/><path d="M7 3 19 8.1 30.3 3l3.3 1.5L19 11 4 4.6Z" fill="#87bafa"/></svg>'
const rng=n=>Array.from({length:n},(_,i)=>i)
const coord=n=>Math.round(n*10)/10
const line=(points,stroke,sw=1,op=1,fill='none',extra='')=>'<path d="M'+points.map(p=>p.map(coord).join(' ')).join('L')+'" stroke="'+stroke+'" stroke-width="'+sw+'" opacity="'+op+'" fill="'+fill+'" '+extra+'/>'
const disk=(x,y,r,col,extra='')=>'<circle cx="'+coord(x)+'" cy="'+coord(y)+'" r="'+r+'" fill="'+col+'" '+extra+'/>'
const cross=(x,y,r=5,c='#8bdcff',o=.75)=>'<path d="M'+(x-r)+' '+y+'h'+2*r+'m-'+r+' -'+r+'v'+2*r+'" stroke="'+c+'" opacity="'+o+'"/>'
function plane(surface,steps,points,tint){
 let plate=''
 for(const side of [true,false])for(let i=0;i<=steps;i++){
  const a=i/steps
  const ps=rng(points+1).map(j=>side?surface(a,j/points):surface(j/points,a))
  plate+=line(ps,...tint(i,side))
 }
 return plate
}
function labBook(){
 // A bound spread in axonometric view, with a ruled surface suspended above it.
 let v='<svg class="fn-art" viewBox="0 0 660 350" fill="none" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><defs>'+
 '<linearGradient id="leaf" x1="0" y1="0" x2="0.85" y2="0.6"><stop stop-color="#1d65d1"/><stop offset="1" stop-color="#113a9d"/></linearGradient>'+
 '<linearGradient id="leaf2" x1=".8" y1=".1" x2=".15" y2=".8"><stop stop-color="#569ef7"/><stop offset="1" stop-color="#2155be"/></linearGradient>'+
 '<linearGradient id="net" x1=".12" y1=".75" x2=".85" y2=".14"><stop stop-color="#1ac7ff"/><stop offset=".55" stop-color="#93fffa"/><stop offset="1" stop-color="#fffada"/></linearGradient>'+
 '<linearGradient id="paint" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#05dbff" stop-opacity=".4"/><stop offset="1" stop-color="#112f9d" stop-opacity=".8"/></linearGradient></defs>'
 const dot=(x,y,c,r=3)=>disk(x,y,r+5,c,'opacity=".14"')+disk(x,y,r,c)
 v+='<g stroke="#89cbff" stroke-opacity=".26" stroke-width=".8">'
 for(let i=-5;i<6;i++)v+='<path d="M'+(266+i*53)+' 322l321 -131M'+(264+i*53)+' 313  '+(-57+i*53)+' 182"/>'
 v+='</g><g stroke="#b8eeff" stroke-opacity=".45" stroke-dasharray="3 6"><ellipse cx="341" cy="159" rx="274" ry="95" transform="rotate(-17 341 159)"/><path d="M62 204 333 95l285 103M332 18v302M137 98v141M532 101v135"/></g>'
 v+='<g stroke="#80cfff" opacity=".5"><path d="M116 262 299 337m-187-71 8-9m175 85 8-10M486 72l89 38m-89-43-4 10m94 27-5 11"/><path d="M72 168h39m-22-18v35m477-31v40m-20-20h40" opacity=".6"/></g>'
 for(const [x,y] of [[46,233],[204,36],[119,99],[516,36],[578,286],[631,129],[469,309],[326,30],[512,100],[95,289],[599,55]])v+=cross(x,y,5)
 v+=dot(106,254,'#ffbc49',4)+dot(541,53,'#aaf6ff',3.2)+dot(587,187,'#ffbc49',3.4)+dot(190,62,'#ffe385',2.8)
 // A dark board, staggered page edges and two curved blocks of paper.
 v+='<path d="M99 221 334 135 573 223 335 332Z" fill="#092776" opacity=".45"/>'
 for(const sign of [1,-1]){
  v+='<g transform="translate(333 293) scale('+sign+' 1)">'
  v+='<path d="M0 16q12 7 27-1l199-80v-7L99-144-2-92Z" fill="#082c89" stroke="#92cfff" stroke-width="1.6"/>'
  v+='<path d="M0 10Q12 13 26 8l200-80-103-67-122 53Z" fill="#367cf5" stroke="#e2faff" stroke-width="1.2"/>'
  v+='<path d="M0 1C24-21 54-18 96-42L210-89v17L97-26C47-5 27-13 0 10Z" stroke="#79beff" fill="#194ba9"/>'
  for(let i=0;i<6;i++)v+='<path transform="translate(0 '+(-5+i*2.5)+')" d="M1 1C23-20 54-17 97-36L210-82" stroke="'+(i%3===0?'#e4f5ff':'#84c5ff')+'" stroke-width=".75"/>'
  v+='<path d="M1-3C31-34 58-19 119-50L210-91l-12-7L25-57Z" fill="#347fe7" stroke="#d8f7ff" stroke-width="1.25"/>'
  v+='<path d="M1-4C26-39 67-25 110-48L209-99 66-165Q30-174 0-150Z" fill="url(#'+(sign===1?'leaf2':'leaf')+')" stroke="#e8fcff" stroke-width="1.9"/>'
  v+='<path d="M0-6C29-53 80-27 135-71L199-106 65-166Q25-180 0-151Z" fill="url(#leaf)" stroke="#bcfaff" stroke-width="1.3"/>'
  for(let i=0;i<12;i++){
   const t=i/11
   v+='<path transform="matrix('+(1-.64*t)+' 0 0 '+(1-.64*t)+' 0 '+(-139*t)+')" d="M10-29Q29-46 61-49Q99-53 124-70l51-30" stroke="#bcefff" stroke-width="'+(.8+.38*t)+'" opacity=".48"/>'
  }
  if(sign===1)v+='<path d="M61-25Q81-30 90-35L90-7 62 8 62-8Z" fill="#f8881b" stroke="#ffe7a6"/><path d="M62-26Q80-29 90-36V3L76-1 62 15Z" fill="#ffb438"/>'
  v+='</g>'
 }
 // Isolines and thin vertical projection guides.
 const pt=(a,b)=>[334+156*(a-b),119+61*(a+b)-88*(.44*Math.cos(5.25*a+1.3)+.39*Math.sin(4.5*b-2.2)+.16*Math.sin(4.6*(a-b))+.49)]
 for(const [a,b] of [[0,0],[1,1],[1,0],[0,1],[.5,0],[0,.5],[.5,1],[1,.5]]) {
  const [x,y]=pt(a,b); v+=line([[x,y],[x,144+62*(a+b)]],'#99e6ff',.95,.75,'none','stroke-dasharray="3 4"')
 }
 const corners=[[0,0],[1,0],[1,1],[0,1]]
 const border=corners.flatMap(([a,b],n)=>rng(35).map(k=>pt(a+(corners[(n+1)%4][0]-a)*k/35,b+(corners[(n+1)%4][1]-b)*k/35)))
 v+=line([...border,border[0]],'#ccfdff',1.5,1,'url(#paint)')
 v+=plane(pt,18,26,(i,side)=>[i%6===0?'#e9ffff':'url(#net)',i%6===0?1.18:.86,side?.96:.8])
 const edge=rng(56).map(i=>pt(.33,i/55))
 v+=line(edge,'#ffca58',2.4)+dot(...edge[17],'#ffd966',4)+dot(...pt(1,1),'#fbf4b1',3)
 v+='<g stroke="#d6f6ff" stroke-width="1.15" opacity=".8"><path d="M334 141V17m-4 7 4-7 4 7M461 199l59 24-5-6m5 6-8 1M203 193l-57 24 6-7m-6 7 9 1"/></g>'
 v+='<g fill="#dbf6ff" font-family="Georgia,serif" font-size="15" font-style="italic"><text x="343" y="24">z</text><text x="524" y="230">x</text><text x="134" y="222">y</text></g>'
 v+='<path d="M89 181Q101 47 400 51" stroke="#a3f1ff" stroke-opacity=".3" stroke-dasharray="3 5"/>'
 return v+'</svg>'
}
const COURSE={
 complex:['复变函数与积分变换','#225cda','#77baff','#e7f1ff','复变函数'],
 circuits:['电路理论','#d36210','#ffb43f','#ffefd7','电路理论'],
 analog:['模拟电子技术','#008379','#44d5b6','#ddf7f0','模电'],
 dsa:['数据结构与算法设计','#6941c6','#b397ff','#efe9fc','数据结构'],
 cpp:['高级语言程序设计','#2755ce','#769bfd','#e6eeff','高程'],
 digital:['数字电子技术','#0074a3','#42c9ed','#dff4fb','数电'],
 probability:['概率论与数理统计','#c24669','#ff98ad','#ffe8ed','概率论'],
 projects:['项目手记','#325bc5','#81b8ff','#e5edff','项目手记'],
 methods:['工具与方法','#037d78','#4cd2b1','#dbf6ee','工具与方法'],
 catalog:['全部笔记','#49607a','#93b0d2','#e5eff9','全部笔记']
}
function vignette(name,large=false){
 const [,ink,lit,base]=COURSE[name]
 let v='<svg class="fn-sketch" aria-hidden="true" viewBox="0 0 104 98" fill="none" stroke-linejoin="round" stroke-linecap="round">'
 const flat=(d,f=ink,st='none',sw=1.5)=>'<path d="'+d+'" fill="'+f+'" stroke="'+st+'" stroke-width="'+sw+'"/>'
 const path=(d,s=ink,w=1.5)=>flat(d,'none',s,w)
 const group=(d,x,y,scale=1)=>'<g transform="translate('+x+' '+y+') scale('+scale+')">'+d+'</g>'
 const ellipse=(x,y,xr,yr,fill,s='none')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+xr+'" ry="'+yr+'" fill="'+fill+'" stroke="'+s+'" />'
 const tile=(x,y,scale,top=base)=>group(flat('M0 0 18 9 0 18-18 9Z',top,ink,1.4)+flat('M-18 9v19L0 37V18Z',lit,ink,1.4)+flat('M18 9v19L0 37V18Z',ink,ink,1.4)+path('M-15 13v13l5 2','white',1.2),x,y,scale)
 if(name==='complex'){
  v+=path('M10 71 89 42M52 87V10m-4 5 4-5 4 5M12 45 91 74m-4-6 4 6-7 1',ink,1.3)
  const surf=(a,b)=>[52+42*(a-b),33+22*(a+b)-23*Math.sin(4.2*a-1.3)*Math.cos(3.7*b+.25)]
  const corners=[[0,0],[1,0],[1,1],[0,1]]
  const br=corners.flatMap(([a,b],n)=>rng(16).map(i=>surf(a+(corners[(n+1)%4][0]-a)*i/16,b+(corners[(n+1)%4][1]-b)*i/16)))
  v+=line([...br,br[0]],ink,1.3,1,base)+plane(surf,9,16,(i,d)=>[d?ink:'#4585ec',i%3===0?1.35:.9,.95])
  v+=disk(36,31,3,'#f5a638')+disk(72,53,2.4,ink)
 }else if(name==='circuits'){
  v+=flat('M16 47 55 25 90 45 51 68Z',base,lit)+path('M18 62 55 83 93 62 77 53M25 41 11 49 24 56M80 31 91 37 75 46M16 71 29 78 39 73M72 23 82 17M15 32 31 23',ink,2.2)
  v+=path('M20 52 50 69 87 49M26 38 50 25 73 37M22 59 49 74 68 64',lit,1.5)
  for (const [x,y] of [[18,62],[25,41],[24,56],[80,31],[16,71],[82,17],[15,32],[77,53]])v+=disk(x,y,2.9,'white','stroke="'+ink+'" stroke-width="1.6"')
  v+=flat('M50 44 35 43l4 6h10l-6 24 33-40-5-5-14 4 11-21-6-4-33 36z',ink,ink)+flat('M62 7 29 43h19l-6 25 29-40H53Z','#ffc748',ink,1.8)+path('m38 39 15-17','#fff8df',2.2)
 }else if(name==='analog'){
  v+=flat('M9 26 30 16 94 26 72 38Z',base,ink)+flat('M72 38 94 26v44L73 81Z',lit,ink)+flat('M9 26 73 37V81L9 69Z','#fbfffd',ink,1.9)
  v+=flat('M14 32 56 39v33L14 65Z',ink,ink)
  v+=path('M17 43 53 49M17 52 53 58M17 60 53 66M25 37v26M35 39v25M45 41v25',lit,.55)
  v+=path('M17 50c7 1 8-24 16 1s11 9 13 5 4-7 7-3','#e5ff8f',2.15)
  v+=disk(64,47,4.5,lit,'stroke="'+ink+'" stroke-width="1.5"')+disk(64,60,3.5,ink)+disk(64,71,2.2,'#ffaf37')
  v+=path('M79 46v14M83 44v14M87 42v14M91 40v14',ink,1.6)
 }else if(name==='dsa'){
  v+=flat('M11 69 51 51l41 18-42 20Z',base)
  v+=path('M51 28v14L23 55m28-13 30 13M51 42v19',ink,2.6)
  v+=tile(23,49,.75)+tile(81,49,.75)+tile(52,59,.77,'#ffe3a3')+tile(51,9,1.02,'#e9dbff')
 }else if(name==='cpp'){
  v+=flat('M13 24 24 16 92 24 92 70 81 79 13 69Z',lit,ink,1.8)
  v+=flat('M13 24 81 32v47L13 69Z',ink,ink)+flat('M13 24 81 32v10L13 33Z',base,ink)
  v+=disk(20,29,1.6,ink)+disk(25,29.6,1.6,lit)+disk(30,30.2,1.6,'#ffa927')
  v+=path('m36 44-10 8 10 10m23-14 10 10-10 7M53 43 42 67','#f9fbff',3.3)+path('M85 35v34',base)
 }else if(name==='digital'){
  for(let i=-3;i<=3;i++)for(const s of [-1,1])for(const t of [-1,1]){
   const x=52+s*(23+i*4),y=52+t*(11.5-i*2)
   v+=line([[x,y],[x+s*9,y+t*4.5]],ink,2.8)+line([[x,y-.75],[x+s*7,y+t*2.75]],lit,1.25)
  }
  v+=flat('M12 43 52 23 92 43v9L52 72 12 52Z',ink,ink)+flat('M12 43 52 23 92 43 52 63Z',lit,ink)+flat('M23 40 52 25 81 40 52 55Z',base,ink,1.3)
  v+=flat('M23 40v4l29 15 29-15v-4L52 55Z',ink,ink)
  v+=path('m39 43 11-6 5 2-5 3 5 2 11-6',ink,2.4)+disk(51,51,1.8,'#ffa220')
  v+=path('M23 20 34 26M81 20 70 26M15 73 27 67M88 72 77 66',lit)+disk(23,20,2,ink)+disk(81,20,2,ink)
 }else if(name==='probability'){
  for(let i=4;i>=0;i--){
    const points=rng(41).map(k=>[10+i*5+k*1.65,62+k*.55-i*3-49*Math.exp(-(((k-20)/8)**2))])
    v+=line(points,ink,1.55,1,i===0?base:lit)
  }
  v+=path('M10 62 76 84l20-12M43 24v48',ink,1.1)+disk(43,24,3.2,ink)
  for(let i=-5;i<=5;i++){const x=43+i*3.3;v+=line([[x,71+i*1.1],[x,73+i*1.1-46*Math.exp(-((i/4)**2))]],ink,1,.62)}
 }else if(name==='projects'){
  v+=tile(51,17,1.2)+tile(27,37,1.12)+tile(73,38,1.14)+tile(49,51,1,'#ffdda3')
 }else if(name==='methods'){
  for (let i=0;i<3;i++)v+=group(flat('M16 43 50 25 89 42 54 60Z',i===2?'#effff8':i===1?lit:ink,ink,1.8)+path('m35 38 13 6 17-8',i===0?lit:ink,2),0,21-i*15)
 }else{
  v+=path('M15 18h30v27H15zM57 18h30v27H57zM15 55h30v27H15zM57 55h30v27H57z',ink,3)
 }
 v+=cross(14,17,4,ink,.62)+cross(84,78,4,ink,.72)+disk(86,11,2.2,lit)
 return v+'</svg>'
}
function coverArt(name){
 let v='<svg class="fn-art fn-technical" aria-hidden="true" viewBox="0 0 480 280" fill="none">'
 v+='<g stroke="#bcebff" stroke-width=".9" opacity=".65"><ellipse cx="254" cy="145" rx="197" ry="78" transform="rotate(-18 254 145)" stroke-dasharray="3 7"/><ellipse cx="254" cy="145" rx="165" ry="84" transform="rotate(21 254 145)"/><path d="M33 184 256 70l194 96M252 24v235M111 54v148M389 77v137" stroke-dasharray="2 5"/></g>'
 for(const [x,y] of [[102,67],[56,189],[425,74],[403,208],[143,254],[271,32],[363,43]])v+=cross(x,y,5)
 v+=disk(94,162,5,'#ffc053')+disk(419,70,3,'#86f6ff')
 const s=vignette(name).replace('class="fn-sketch"','x="121" y="10" width="263" height="256"')
 return v+s.replaceAll(COURSE[name][1],'#123b96').replaceAll(COURSE[name][2],'#60d7ff').replaceAll(COURSE[name][3],'#d8f4ff')+'</svg>'
}

const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const uiBtn=(i,label,attributes='')=>'<button type="button" class="fn-tool" title="'+label+'" aria-label="'+label+'" '+attributes+'>'+icon(i)+'</button>'
const themeButton=(web=false)=>'<button class="fn-tool '+(web?'darkmode':'local-night')+'" title="切换亮色与深色" aria-label="切换亮色与深色">'+icon('moon')+icon('sun')+'</button>'
const settings='<div class="fn-font"><button class="fn-tool fn-type" aria-expanded="false" aria-label="阅读设置" title="阅读设置" aria-controls="fn-prefs">Aa</button><div id="fn-prefs" hidden><div class="fn-subhead">正文字号</div><div class="fn-choice"><button data-size="small">小</button><button data-size="normal">标准</button><button data-size="large">大</button><button data-size="xl">特大</button></div><div class="fn-subhead">正文字体</div><div class="fn-choice"><button data-font="sans">黑体</button><button data-font="serif">宋体</button></div></div></div>'
const brand=(url,alt='IANGAN')=>'<a href="'+url+'" class="fn-brand" aria-label="工程学习手记首页" data-no-popover="true">'+mark+'<span>'+alt+'</span></a>'
const upBtn='<button class="fn-up" title="回到顶部" aria-label="回到顶部" hidden>'+icon('up')+'</button>'
const heading=(t,sub='')=>'<div class="fn-section"><h2 id="'+t+'">'+t+'</h2>'+sub+'</div>'
const lab=(t)=>'<div class="fn-lab"><i></i>'+t+'</div>'
const button=(href,label,ico,cls='')=>'<a class="fn-button '+cls+'" data-no-popover="true" href="'+href+'">'+label+icon(ico,17)+'</a>'
function webHeader(base,area,page,search,reader){
 const links=[['首页','', 'index'],['课程笔记','#课程笔记','courses'],['考点速查','#考点速查','exam'],['项目手记','projects/','projects'],['工具与方法','methods/','methods']]
 const cur=['projects','methods'].includes(area)?area:page==='index'?'index':area in COURSE?'courses':''
 const linksHtml=links.map(([label,to,key])=>'<a '+(cur===key?'aria-current="page"':'')+' href="'+(page==='index'&&to.startsWith('#')?'':base)+to+'" data-no-popover="true">'+label+'</a>').join('')
 return '<header class="fn-bar"><div class="fn-wrap fn-flex">'+uiBtn('menu','打开目录','id="fn-menu" data-drawer')+brand(base)+'<nav class="fn-nav" aria-label="主导航">'+linksHtml+'</nav><div class="fn-tools">'+search+
 (reader?settings+'<button class="fn-tool readermode" aria-label="专注阅读" title="专注阅读">'+icon('expand',18)+icon('shrink',18)+'</button>':'')+
 themeButton(true)+'<button class="fn-tool fn-tree" title="全部笔记" aria-label="全部笔记" data-drawer>'+icon('panel')+'</button></div></div><div class="fn-meter"></div></header>'
}
const drawer=(to,items,slug,area,home)=>{
 let content=''
 for (const [key,group] of Object.entries(items)){
  content+='<details '+(area===key?'open':'')+'><summary>'+icon('angle',15)+'<b>'+COURSE[key][0]+'</b><span>'+group.length+'</span></summary><a href="'+to+key+'/">查看本辑目录 '+icon('arrow',14)+'</a>'+group.map(x=>'<a href="'+to+x.key+'" '+(x.key===slug?'aria-current="page"':'')+'>'+x.title+'</a>').join('')+'</details>'
 }
 return '<dialog id="fn-drawer" class="fn-drawer" aria-label="笔记目录"><div class="fn-drawer-top"><strong>'+icon('book')+'笔记目录</strong>'+uiBtn('close','关闭目录','data-dismiss')+'</div><nav class="fn-drawer-links"><a href="'+to+'">首页</a><a href="'+to+'#课程笔记">课程笔记</a><a href="'+to+'#考点速查">考点速查</a><a href="'+to+'#串起来读">阅读路线</a></nav><div class="fn-dir">'+content+'</div></dialog>'
}
function dashboard(txt,items,globalGraph){
 const block=(s)=>txt.split('id="'+s+'"')[1].split('</h2>')[1].split('<h2')[0]
 const cards=(hdr)=>{
  const lines=Array.from(block(hdr).matchAll(/<li><a (?=[^>]*data-slug="([a-z]+)\/index")[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>([^<]+)<\/li>/g))
  return lines.map(([,key,href,title,desc])=>{
   const stats=items[key].length
   return '<a class="fn-card" data-no-popover="true" data-subject="'+key+'" href="'+href+'"><span class="fn-iconbox">'+vignette(key)+'</span><div><h3>'+title+'</h3><p>'+desc.trim()+'</p><span class="fn-amount">'+stats+' 篇笔记</span></div>'+icon('diagonal',17)+'</a>'
  }).join('')
 }
 const course=cards('课程笔记'),hands=cards('动手实践')
 if((course.match(/fn-card/g)||[]).length!==7||!hands)throw Error('Missing course cards')
 const count=Object.values(items).flat().length
 const quick=Array.from(block('考点速查').matchAll(/<p><strong>([^<]+)<\/strong>(.*?)<\/p>/g)).map(([,t,links])=>'<div class="fn-quick-row"><h3>'+t+'</h3><div>'+links.trim().replaceAll(' · ','')+'</div></div>').join('')
 const routes=Array.from(block('串起来读').matchAll(/<p><strong>([^<]+)<\/strong>(.*?)<\/p>/g)).map(([,t,links],i)=>'<div class="fn-route"><h3><span>0'+(i+1)+'</span>'+t+'</h3><div>'+links.trim().replaceAll(' → ',icon('arrow',15))+'</div></div>').join('')
 const intro=txt.match(/<p>([^<]+)<\/p>/)[1],note=txt.match(/<p>([^<]+)<\/p>\s*$/)[1]
 const hero='<section class="fn-hero fn-front">'+lab('ENGINEERING &nbsp; / &nbsp; FIELD NOTES')+'<h1 class="article-title">工程学习手记</h1><p>'+intro+'</p><div class="fn-links">'+button('#课程笔记','浏览课程','down','fn-white')+'<button class="global-graph-icon fn-button fn-glass" aria-label="打开关系图谱">'+icon('map',18)+'关系图谱</button></div>'+labBook()+'</section>'
 return '<main id="fn-main" class="fn-wrap center"><article class="fn-home popover-hint">'+hero+
 '<div class="fn-split"><div class="fn-major">'+heading('课程笔记','<span class="fn-minor">7 门课程</span>')+'<div class="fn-cards">'+course+
 '<button class="fn-card fn-all" data-drawer><span class="fn-iconbox">'+vignette('catalog')+'</span><div><h3>全部笔记</h3><p>按目录浏览全部 '+count+' 篇笔记</p><span class="fn-amount">打开目录 '+icon('arrow',15)+'</span></div></button></div>'+
 heading('动手实践')+'<div class="fn-cards">'+hands+'</div></div>'+
 '<div class="fn-aux"><div id="fn-quiz-place"></div><section class="fn-quick"><h2 id="考点速查"><span>'+icon('bolt',18)+'</span>考点速查</h2>'+quick+'</section></div></div>'+
 heading('串起来读')+'<div class="fn-routes">'+routes+'</div><p class="fn-notice">'+note+'</p></article></main>'+globalGraph
}
function collection(area,txt,items,to){
 const label=COURSE[area][0]
 const overview=txt.match(/^<p>(.*?)<\/p>/)[1]
 let body=txt.replace(/^<p>.*?<\/p>\s*/,'')
 let k=0
 body=body.replace(/<p><strong>(?:[0-9]+　)?<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a><\/strong><\/p>\s*<p>(.*?)<\/p>/g,(_,href,t,desc)=>{
  const val=String(++k).padStart(2,'0')
  return '<a class="fn-item internal" href="'+href+'"><span class="fn-no">'+val+'</span><div><h3>'+t+'</h3><p>'+desc+'</p></div>'+icon('next')+'</a>'
 })
 if(items[area].length!==k)throw Error('Missing article in '+area+' '+k+'/'+items[area].length)
 const head='<section class="fn-hero fn-compact">'+lab((['projects','methods'].includes(area)?'动手实践':'课程笔记')+' &nbsp; / &nbsp; '+k+' 篇')+'<h1 class="article-title">'+label+'</h1><p>'+overview+'</p>'+coverArt(area)+'</section>'
 return '<main class="fn-wrap center" id="fn-main"><article class="fn-subject popover-hint">'+head+'<div class="fn-index">'+body+'</div></article></main>'
}
function lesson(area,slug,oldTitle,txt,outline,graph,links,to,items){
 const list=items[area]
 const i=list.findIndex(item=>item.key===slug)
 if(i<0)throw Error(slug)
 const userTitle=COURSE[area][0]
 const idx=String(i+1).padStart(2,'0')
 const crumb='<nav class="fn-crumb" aria-label="面包屑"><a href="'+to+'">首页</a>'+icon('next',13)+'<a href="'+to+area+'/">'+userTitle+'</a>'+icon('next',13)+'<span>第 '+idx+' 篇</span></nav>'
 const title='<div class="fn-title"><div class="fn-subhead">'+(slug.includes('/exam-')?'考点讲义':area==='projects'?'项目手记':area==='methods'?'工具与方法':'分题精讲')+'</div><h1 class="article-title">'+oldTitle+'</h1></div>'
 const jump=(item,dir)=>item?'<a href="'+to+item.key+'"><span>'+dir+'</span><b>'+item.title+'</b></a>':'<a href="'+to+area+'/"><span>回到目录</span><b>'+userTitle+'</b></a>'
 const tail='<div class="fn-pager">'+jump(list[i-1],'上一篇')+jump(list[i+1],'下一篇')+'</div>'
 const tocList=Array.from(outline.matchAll(/<a [^>]*href="(#[^"]+)"[^>]*>(.*?)<\/a>/g))
 const tocSmall=tocList.length?'<details class="fn-smalltoc"><summary>本篇目录</summary><nav>'+tocList.map(([,link,t])=>'<a href="'+link+'">'+t+'</a>').join('')+'</nav></details>':''
 const rail='<aside class="fn-rail"><div class="fn-outline">'+outline.replace('<h3>目录</h3>','<h3>本篇目录</h3>')+'</div>'+graph+links+'</aside>'
 return '<main id="fn-main" class="fn-wrap fn-reading"><div class="center">'+crumb+'<div class="fn-page"><div class="popover-hint">'+title+tocSmall+'</div><article class="fn-paper popover-hint">'+txt+'</article>'+tail+'</div></div>'+rail+'</main>'
}
function minor(tag,txt,to,items){
 const none=!tag?'这个地址没有对应的笔记。可以返回首页，或打开目录继续查找。':'暂时没有按标签归类的内容，可以从课程目录查找笔记。'
 const title=tag?'标签索引':'找不到这一页'
 return '<main id="fn-main" class="fn-wrap center"><article class="fn-minipage popover-hint"><div class="fn-hero fn-compact">'+lab(tag?'INDEX':'404')+'<h1 class="article-title">'+title+'</h1><p>'+none+'</p><div class="fn-links">'+button(to,'返回首页','arrow','fn-white')+'<button data-drawer class="fn-button fn-glass">'+icon('toc',18)+'笔记目录</button></div>'+labBook()+'</div>'+(tag&&!txt.includes('0个标签')?'<div class="fn-page">'+txt+'</div>':'')+'</article></main>'
}

function decorate(folder,extraCss){
 const read=f=>fs.readFileSync(path.join(folder,f),'utf8')
 const start=read('index.html'),toMatch=/^([a-z]+)\/([^/]+)\.html$/
 const categories=Object.keys(COURSE).filter(n=>n!=='catalog')
 const items=Object.fromEntries(categories.map(key=>[key,[]]))
 const files=fs.readdirSync(folder,{recursive:true}).filter(f=>f.endsWith('.html')).map(f=>f.replaceAll('\\','/')).sort()
 const part=(s,re,def='')=>s.match(re)?.[1]||def
 const article=s=>part(s,/<article[^>]*>([\s\S]*?)<\/article>/)
 const titleOf=s=>part(s,/<h1 class="article-title">(.+?)<\/h1>/)
 const search='<div class="search"><button class="search-button" aria-label="搜索笔记">'+icon('search',18)+'<span>搜索笔记</span><kbd>Ctrl K</kbd></button><div class="search-container"><div class="search-space"><input autocomplete="off" class="search-bar" name="search" type="text" aria-label="搜索全部笔记" placeholder="搜索课程、考点和关键词…"><div class="search-layout" data-preview="true"></div></div></div></div>'
 const full=part(start,/(<div class="global-graph-outer">.*?<\/div><\/div>)/)
 if(!full)throw Error('Graph not available')
 for(const area of categories){
  const s=article(read(area+'/index.html'))
  for(const [,slug] of s.matchAll(/<p><strong>(?:[0-9]+　)?<a [^>]*data-slug="([a-z]+\/[a-z0-9-]+)"[^>]*>/g)){
   const title=titleOf(read(slug+'.html'))
   if(title&&slug.startsWith(area+'/'))items[area].push({key:slug,title})
  }
 }
 for(const f of files){
  const old=read(f),slug=part(old,/<body data-slug="([^"]+)">/),area=slug.split('/')[0]
  const main=slug==='index',groups=slug.endsWith('/index')&&!!items[area],post=!main&&!groups&&!!items[area]
  const to=main?'./':slug==='404'?'/knowledge/':'../'
  const title=titleOf(old),txt=article(old)
  let inner
  if(main)inner=dashboard(txt,items,full)
  else if(groups)inner=collection(area,txt,items,to)+full
  else if(post){
   const outline=part(old,/(<div class="toc desktop-only">[\s\S]*?<\/ul><\/div>)/)
   const graph=part(old,/(<div class="graph">[\s\S]*?<div class="global-graph-outer">[\s\S]*?<\/div><\/div><\/div>)/,full)
   const links=part(old,/(<div class="backlinks">[\s\S]*?<\/div>)/)
   inner=lesson(area,slug,title,txt,outline,graph,links,to,items)
  }else if(slug==='404'||slug==='tags/index')inner=minor(slug==='tags/index',txt,to,items)+full
  else throw Error('Unexpected layout '+f)
  const sign='<footer class="fn-wrap fn-foot"><span>工程学习手记 &nbsp; / &nbsp; IANGAN</span><span><a href="https://github.com/uoiangan/knowledge">GitHub '+icon('diagonal',14)+'</a><a href="https://quartz.jzhao.xyz/">Quartz v4.5.2</a></span></footer>'
  const shell='<div class="fn-shell" id="quartz-root"><a class="fn-skip" href="#fn-main">跳到正文</a>'+webHeader(to,area,slug,search,post)+inner+sign+drawer(to,items,slug,area,main)+upBtn+'</div>'
  const startIdx=old.indexOf('<div id="quartz-root"'),end=old.indexOf('<script src=',startIdx)
  if(startIdx<0||end<0||!old.slice(end,end+90).includes('study.js'))throw Error('Missing layout '+f)
  let out=old.slice(0,startIdx)+shell.replace('<div class="global-graph-outer">','<div class="global-graph-outer">'+uiBtn('close','关闭图谱','data-graph-close'))+old.slice(end)
  if(slug==='404')out=out.replaceAll('src="static/','src="/knowledge/static/').replaceAll('href="static/','href="/knowledge/static/')
  out=out.replace('<html ','<html class="fn-web" ')
  if(!out.includes('class="fn-web"'))out=out.replace('<html>','<html class="fn-web">')
  if(!out.includes('class="fn-web"')||/<img[\s>]|data:image|file:\/\/\//i.test(out))throw Error('Check source: '+f)
  fs.writeFileSync(path.join(folder,f),out)
 }
 fs.appendFileSync(path.join(folder,'index.css'),'\n'+extraCss+'\n')
 console.log('Styled',files.length,'pages,',Object.values(items).flat().length,'articles.')
}

decorate("public",read(path.join(base,"site.scss")))
}
