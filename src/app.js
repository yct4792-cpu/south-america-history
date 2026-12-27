(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// t(en, zh): both spans, CSS picks by language
const t=(en,zh)=>`<span class="zh">${esc(zh)}</span><span class="en">${esc(en)}</span>`;
const ti=(en,zh)=>`<span class="i">${t(en,zh)}</span>`;
const h2=(en,zh)=>`<h2>${ti(en,zh)}</h2>`,h3=(en,zh)=>`<h3>${ti(en,zh)}</h3>`;
const MON={Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
function yz(s){
  let m;
  if((m=s.match(/^(\d+) (\w{3}) (\d{4})$/)))return `${m[3]}年${MON[m[2]]}月${m[1]}日`;
  if((m=s.match(/^(\w{3})–(\w{3}) (\d{4})$/)))return `${m[3]}年${MON[m[1]]}–${MON[m[2]]}月`;
  if((m=s.match(/^(\w{3}) (\d{4})$/))&&MON[m[1]])return `${m[2]}年${MON[m[1]]}月`;
  if(/^d\. /.test(s))return "卒于"+yz(s.slice(3));
  if(/^b\./.test(s))return s.slice(2)+"年生";
  const ap=/^c\./.test(s);let r=s.replace(/^c\./,"");
  if((m=r.match(/^(\d+) BC–AD (\d+)$/)))r=`前${m[1]}–公元${m[2]}`;
  else if((m=r.match(/^([\d–]+) BC(\?)?(–AD (\d+))?$/)))r="前"+m[1]+(m[4]?"–公元"+m[4]:"")+(m[2]||"");
  else if(/BC–AD/.test(r))r=r.replace(/^(\d+) BC–AD (\d+)$/,"前$1–公元$2");
  r=r.replace(/(\d{4})s/g,"$1年代");
  return (ap?"约":"")+r;
}
const yr=s=>t(s,yz(s));
const C=Object.fromEntries(CT.map(c=>[c.id,c]));
const more=(w)=>w?`<button class="more" data-wiki="${esc(w)}">${ti("Read","读")} ›</button>`:"";

/* timeline */
let h=h2("Timeline","时间线")+`<input type="search" id="q1" placeholder="搜索 Search: Inca, 1822, 铜…"><div class="chips" id="eras"><button data-e="all" aria-pressed="true">${ti("All","全部")}</button>`+ERAS.map(e=>`<button data-e="${e[0]}" aria-pressed="false">${ti(e[2],e[3])}</button>`).join("")+`</div>`;
ERAS.forEach(e=>{
  h+=`<div class="era" data-era="${e[0]}"><h3>${ti(e[2],e[3])}</h3><div class="mute">${yr(e[1])}</div><p>${t(e[4],e[5])}</p><div class="tl">`+
  EV.filter(v=>v[0]===e[0]).map(v=>`<div class="ev${v[5]?" key":""}" data-s="${esc((v[1]+" "+v[2]+" "+v[3]+" "+(v[4]||"")).toLowerCase())}"><div class="yr">${yr(v[1])}</div><p>${t(v[2],v[3])}</p>${more(v[4])}</div>`).join("")+`</div></div>`;
});
$("time").innerHTML=h;
let era="all";
function filterTime(){
  const q=$("q1").value.trim().toLowerCase();
  document.querySelectorAll(".era").forEach(d=>{
    let n=0;d.querySelectorAll(".ev").forEach(v=>{v.hidden=!!q&&!v.dataset.s.includes(q);if(!v.hidden)n++});
    d.hidden=(era!=="all"&&d.dataset.era!==era)||(!!q&&!n);
  });
}
$("q1").oninput=filterTime;
$("eras").onclick=e=>{const b=e.target.closest("button");if(!b)return;era=b.dataset.e;document.querySelectorAll("#eras button").forEach(x=>x.setAttribute("aria-pressed",x===b));filterTime()};

/* maps */
const X=lon=>(lon-GEO.W)*GEO.k,Y=lat=>(GEO.N-lat)*GEO.k;
const VB=`${X(-84)} ${Y(13.5)} ${51*12} ${70.5*12}`;
const GN=Object.fromEntries(CT.map(c=>[c.geo,c.id]));
const LBL={br:[-52,-10,"巴西"],ar:[-66,-36,"阿根廷"],pe:[-75.5,-9.5,"秘鲁"],co:[-73,3.5,"哥伦比亚"],ve:[-66,7,"委内瑞拉"],cl:[-76,-31,"智利"],ec:[-80.5,-1.5,"厄瓜多尔"],bo:[-64.7,-17,"玻利维亚"],py:[-59,-23,"巴拉圭"],uy:[-55.5,-34,"乌拉圭"],gy:[-60,10,"圭亚那"],sr:[-55,8,"苏里南"],gf:[-49.5,5.5,"法属圭亚那"],fk:[-54,-52,"马岛"]};
function mapSVG(m){
  let s=`<svg class="map" viewBox="${VB}" role="img" aria-label="${esc(m.n?m.n[0]:"map")}">`;
  for(const [name,d] of Object.entries(GEO.p)){
    const id=GN[name];let style="";
    if(m.own&&id)style=`fill:${C[id].c};fill-opacity:.55`;
    if(m.fill&&id&&m.fill[id])style=`fill:${m.fill[id]};fill-opacity:.6`;
    if(m.hi===id&&id)style=`fill:${C[id].c};fill-opacity:.85`;
    s+=`<path class="land${id&&m.own?" tap":""}" d="${d}" style="${style}"${id&&m.own?` data-c="${id}"`:""}/>`;
  }
  (m.areas||[]).forEach(a=>{s+=`<polygon points="${a[3].map(p=>X(p[0])+","+Y(p[1])).join(" ")}" fill="${a[0]}" fill-opacity=".45" stroke="${a[0]}" stroke-width="2"/>`});
  (m.lines||[]).forEach(l=>{s+=`<polyline points="${l[3].map(p=>X(p[0])+","+Y(p[1])).join(" ")}" fill="none" stroke="${l[0]}" stroke-width="3" stroke-linejoin="round"${l[4]?' stroke-dasharray="9 6"':""}/>`});
  (m.dots||[]).forEach(d=>{const x=X(d[2]),right=d[2]>-60;s+=`<circle cx="${x}" cy="${Y(d[3])}" r="5" fill="var(--hot)" stroke="var(--card)" stroke-width="2"/><text x="${x+(right?-8:8)}" y="${Y(d[3])+4}" text-anchor="${right?"end":"start"}">${esc(lang()==="en"?d[0]:d[1])}</text>`});
  if(m.labels||m.tags)for(const [id,l] of Object.entries(LBL)){
    const tag=m.tags?m.tags[id]:(lang()==="en"?C[id].n[0].replace(/ \(.*| \/.*/,""):l[2]);
    if(tag)s+=`<text x="${X(l[0])}" y="${Y(l[1])}" text-anchor="middle" style="pointer-events:none">${esc(tag)}</text>`;
  }
  return s+`</svg>`;
}
const lang=()=>document.documentElement.dataset.lang;
let mi=0;
function drawMaps(){
  const m=MAPS[mi];
  let h=h2("Maps","地图")+`<div class="chips" id="mchips">`+MAPS.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===mi}">${ti(x.n[0],x.n[1])}</button>`).join("")+`</div><p>${t(m.d[0],m.d[1])}</p>`;
  const keys=[].concat((m.areas||[]).map(a=>[a[0],a[1],a[2]]),(m.lines||[]).map(a=>[a[0],a[1],a[2]]),m.key||[]);
  if(keys.length)h+=`<div class="key">`+keys.map(k=>`<span><i style="background:${k[0]}"></i>${ti(k[1],k[2])}</span>`).join("")+`</div>`;
  h+=mapSVG(m)+`<p class="mute">${t("Outlines are today’s borders (Natural Earth). Shaded areas and routes are hand-drawn sketches, not survey data.","底图为今日国界（Natural Earth）。色块与路线为手绘示意，并非精确测绘。")}</p>`;
  $("maps").innerHTML=h;
}

/* countries */
$("land").innerHTML=h2("Country by country","逐国历史")+`<p class="mute">${t("Tap a country on the map or a card.","点地图或卡片。")}</p><div id="cmap"></div><div class="grid" style="margin-top:10px">`+
CT.map(c=>`<button class="card" data-c="${c.id}"><span class="flag">${c.flag}</span> <b>${ti(c.n[0],c.n[1])}</b><div class="mute">${t("Pop. "+c.pop,"人口 "+c.pop)}</div></button>`).join("")+`</div>`;

function countryHTML(c){
  const now=NOW.find(n=>n[0]===c.id);
  let h=mapSVG({hi:c.id})+`<p>${t(c.intro[0],c.intro[1])}</p><table>
  <tr><th>${ti("Capital","首都")}</th><td>${t(c.cap[0],c.cap[1])}</td></tr>
  <tr><th>${ti("Independence","独立")}</th><td>${t(c.ind[0],c.ind[1])}</td></tr>
  <tr><th>${ti("Population","人口")}</th><td>${esc(c.pop)}</td></tr>
  <tr><th>${ti("Languages","语言")}</th><td>${t(c.lang[0],c.lang[1])}</td></tr>`+
  (now?`<tr><th>${ti("Leader now","现任领导人")}</th><td>${t(now[1],now[2])}<span class="mute">${t(now[3],now[4])}</span></td></tr>`:"")+`</table>`+h3("History","历史")+`<div class="tl">`+
  c.hist.map(r=>`<div class="ev"><div class="yr">${yr(r[0]==="Before 1500"?"Before 1500":r[0])}</div><p>${t(r[1],r[2])}</p></div>`).join("")+`</div>`+
  h3("Economy","经济")+`<p>${t(c.eco[0],c.eco[1])}</p>`+h3("Culture","文化")+`<p>${t(c.cul[0],c.cul[1])}</p>`+h3("Relations","对外关系")+`<p>${t(c.rel[0],c.rel[1])}</p>`;
  const pl=PP.map((p,i)=>[p,i]).filter(x=>x[0][1]===c.id);
  if(pl.length)h+=h3("People","人物")+pl.map(x=>`<button class="more" data-p="${x[1]}">${ti(x[0][2],x[0][3])}</button> `).join("");
  return h+`<p style="margin-top:14px">${more(c.w)}</p>`;
}

/* people */
$("ppl").innerHTML=h2("People","人物")+`<input type="search" id="q2" placeholder="搜索 Search: Bolívar, 诺奖…"><div class="chips" id="pg"><button data-g="all" aria-pressed="true">${ti("All","全部")}</button>`+PG.map(g=>`<button data-g="${g[0]}" aria-pressed="false">${ti(g[1],g[2])}</button>`).join("")+`</div>`+
PP.map((p,i)=>`<div class="card pc" data-g="${p[0]}" data-s="${esc((p[2]+" "+p[3]+" "+p[5]+" "+p[6]+" "+C[p[1]].n.join(" ")).toLowerCase())}"><b>${C[p[1]].flag} ${ti(p[2],p[3])}</b><div class="yr">${yr(p[4])}</div><p>${t(p[5],p[6])}</p>${more(p[7])}</div>`).join("");
let pg="all";
function filterP(){const q=$("q2").value.trim().toLowerCase();document.querySelectorAll(".pc").forEach(d=>d.hidden=(pg!=="all"&&d.dataset.g!==pg)||(!!q&&!d.dataset.s.includes(q)))}
$("q2").oninput=filterP;
$("pg").onclick=e=>{const b=e.target.closest("button");if(!b)return;pg=b.dataset.g;document.querySelectorAll("#pg button").forEach(x=>x.setAttribute("aria-pressed",x===b));filterP()};

/* stories */
$("story").innerHTML=h2("Stories","故事")+ST.map(s=>`<details><summary>${s[0]} ${ti(s[2],s[3])} <span class="yr">${ti(s[1],yz(s[1]))}</span></summary><p>${t(s[4],s[5])}</p>${more(s[6])}</details>`).join("");

/* themes */
const cards=a=>a.map(c=>`<div class="card"><b>${c[0]} ${ti(c[1],c[2])}</b><p>${t(c[3],c[4])}</p>${more(c[5])}</div>`).join("");
const bars=(a,fmt)=>{const mx=a[0][1];return a.map(r=>`<div class="bar"><span>${C[r[0]].flag} ${ti(C[r[0]].n[0].replace(/ \(.*/,""),LBL[r[0]][2])}</span><span><i style="width:${Math.max(1,r[1]/mx*100)}%"></i></span><span>${fmt(r[1])}</span></div>`).join("")};
function boomSVG(){
  const x=y=>100+(y-1500)/526*250;let s=`<svg viewBox="0 0 360 ${BOOMS.length*26+22}" role="img" aria-label="Export booms">`;
  [1500,1700,1900,2000].forEach(y=>s+=`<line x1="${x(y)}" y1="14" x2="${x(y)}" y2="${BOOMS.length*26+18}" stroke="var(--line)"/><text x="${x(y)}" y="10" font-size="10" text-anchor="middle">${y}</text>`);
  BOOMS.forEach((b,i)=>{const y=i*26+20;s+=`<text x="0" y="${y+11}" font-size="11.5">${esc(lang()==="en"?b[2]:b[3])}</text><rect x="${x(b[0])}" y="${y}" width="${Math.max(3,x(b[1])-x(b[0]))}" height="14" rx="3" fill="var(--accent)"/>`});
  return s+`</svg>`;
}
function graphSVG(g){
  const P=Object.fromEntries(g[3].map(n=>[n[0],n]));const col={a:"#15803d",r:"#dc2626",f:"#2563eb"};const en=lang()==="en";
  let s=`<svg viewBox="-10 0 390 ${g[2]+30}" role="img" aria-label="${esc(g[0])}">`;
  g[4].forEach((e,i)=>{const a=P[e[0]],b=P[e[1]];s+=`<line x1="${a[1]}" y1="${a[2]}" x2="${b[1]}" y2="${b[2]}" stroke="${col[e[4]]}" stroke-width="2"${e[4]==="r"?' stroke-dasharray="6 4"':""}/>`});
  g[4].forEach(e=>{const a=P[e[0]],b=P[e[1]],f=.5;s+=`<text x="${a[1]+(b[1]-a[1])*f}" y="${a[2]+(b[2]-a[2])*f+3}" font-size="9.5" text-anchor="middle" style="paint-order:stroke;stroke:var(--card);stroke-width:4px">${esc(en?e[2]:e[3])}</text>`});
  g[3].forEach(n=>{const l=en?n[3]:n[4];const w=Math.max(54,l.length*(en?6.2:13)+14);s+=`<rect x="${n[1]-w/2}" y="${n[2]-13}" width="${w}" height="26" rx="8" fill="var(--soft)" stroke="var(--accent)"/><text x="${n[1]}" y="${n[2]+4}" font-size="${en?11:12}" text-anchor="middle">${esc(l)}</text>`});
  return s+`</svg>`;
}
let tp="eco";
function drawTopic(){
  let h=h2("Themes","专题")+`<div class="chips" id="tchips">`+[["eco","Economy","经济"],["cul","Society & culture","社会文化"],["rel","Relations","关系图"],["now","Today","今日"],["about","About","说明"]].map(x=>`<button data-k="${x[0]}" aria-pressed="${x[0]===tp}">${ti(x[1],x[2])}</button>`).join("")+`</div>`;
  if(tp==="eco")h+=h3("Export booms","一波波出口热潮")+`<div class="card">${boomSVG()}<p class="mute">${t("Start and end years are rough.","起止年份为约数。")}</p><table>`+BOOMS.map(b=>`<tr><td>${ti(b[2],b[3])}</td><td>${yr(b[0]+"–"+b[1])}</td><td>${t(b[4],b[5])}</td></tr>`).join("")+`</table></div>`+cards(ECON)+h3("Population, millions (approx.)","人口（百万，约数）")+`<div class="card">${bars(POPN,v=>v)}</div>`+h3("Area, thousand km²","面积（千平方公里）")+`<div class="card">${bars(AREA,v=>v.toLocaleString("en"))}</div>`;
  if(tp==="cul")h+=cards(CULT);
  if(tp==="rel")h+=GRAPHS.map(g=>h3(g[0],g[1])+`<div class="card">${graphSVG(g)}<div class="key"><span><i style="background:#15803d"></i>${ti("ally","盟友")}</span><span><i style="background:#dc2626"></i>${ti("conflict","冲突")}</span><span><i style="background:#2563eb"></i>${ti("family / partner","亲属/伴侣")}</span></div></div>`).join("")+
    h3("Regional blocs","区域组织")+`<div class="card">`+BLOCS.map(b=>`<p><b>${ti(b[0],b[1])}</b><br>${b[2].map(id=>`<button class="more" data-c="${id}">${C[id].flag} ${ti(C[id].n[0],C[id].n[1])}</button>`).join(" ")}</p>`).join("")+`<p class="mute">${t("Main South American full members only. Venezuela is suspended from Mercosur.","只列南美主要正式成员。委内瑞拉的南共市资格被中止。")}</p></div>`+
    h3("With the wider world","与世界")+cards(WORLD);
  if(tp==="now")h+=h3("Leaders on 27 Dec 2026","2026年12月27日的领导人")+`<div class="card"><table>`+NOW.map(n=>`<tr><td><button class="more" data-c="${n[0]}">${C[n[0]].flag} ${ti(C[n[0]].n[0],C[n[0]].n[1])}</button></td><td>${t(n[1],n[2])}<span class="mute">${t(n[3],n[4])}${n[5]?"":" *"}</span></td></tr>`).join("")+`</table><p class="mute">${t("* Not re-checked today.","* 本次未重新查证。")}</p></div>`+`<div class="tl">`+EV.filter(v=>/202[56]/.test(v[1])).map(v=>`<div class="ev"><div class="yr">${yr(v[1])}</div><p>${t(v[2],v[3])}</p>${more(v[4])}</div>`).join("")+`</div>`;
  if(tp==="about")h+=`<div class="card"><p><b>${ti("Checked","已查证")}</b></p><p>${t("The late-2025 and 2026 changes of government in Brazil, Peru, Colombia, Bolivia, Paraguay and Venezuela, the December 2026 floods and the UN caretaker were checked against news reports on 27 Dec 2026.","巴西、秘鲁、哥伦比亚、玻利维亚、巴拉圭、委内瑞拉2025年底至2026年的政局变化、2026年12月洪灾和联合国看守秘书长，已于2026年12月27日对照新闻报道。")}</p><p><b>${ti("Not checked","未查证")}</b></p><p>${t("Older history, dates, death tolls, population and area figures, economic lists and people’s biographies come from general knowledge and were not checked one by one. Ancient dates are approximate. Map shapes are sketches.","较早的历史、年份、伤亡数字、人口与面积、经济清单和人物简介来自一般知识，未逐条核对。古代年代为约数，地图形状仅为示意。")}</p><p class="mute">${t("The Read buttons open Wikipedia summaries when the app runs on a website.","“读”按钮在网站上运行时会弹出维基百科摘要。")}</p></div>`;
  $("topic").innerHTML=h;
}

/* popup */
const dlg=$("dlg"),stack=[];
const inClaude=/claude|anthropic/i.test(location.hostname)||!/^https?:/.test(location.protocol);
function show(title,html,push){
  if(push!==false){if(!dlg.open)stack.length=0;stack.push([title,html])}
  $("dt").innerHTML=title;$("db").innerHTML=html;$("db").scrollTop=0;$("back").hidden=stack.length<2;
  if(!dlg.open)dlg.showModal();
}
$("back").onclick=()=>{stack.pop();const s=stack[stack.length-1];show(s[0],s[1],false)};
$("close").onclick=()=>dlg.close();
dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
const link=(l,w)=>`https://${l}.wikipedia.org/w/index.php?search=${encodeURIComponent(w)}`;
async function wiki(w){
  const zh=lang()!=="en";
  const out=`<p><a href="${link("en",w)}" target="_blank" rel="noopener">Wikipedia (English) ↗</a></p>`;
  if(inClaude){show(esc(w),`<p>${t("This preview can’t load Wikipedia inside the app. Open it in a new tab:","预览里无法在应用内加载维基百科，请在新标签页打开：")}</p>`+out);return}
  show(esc(w),`<p>${t("Loading…","加载中…")}</p>`);
  const mine=stack.length;
  try{
    const q=await (await fetch(`https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=langlinks&lllang=zh&format=json&origin=*&titles=${encodeURIComponent(w)}`)).json();
    const pg=Object.values(q.query.pages)[0];const zt=pg.langlinks&&pg.langlinks[0]["*"];
    const use=zh&&zt?["zh",zt]:["en",pg.title];
    const r=await fetch(`https://${use[0]}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(use[1])}`,{headers:{"Accept-Language":use[0]==="zh"?"zh-CN":"en"}});
    if(!r.ok)throw 0;const s=await r.json();
    const html=(s.thumbnail?`<img src="${esc(s.thumbnail.source)}" alt="">`:"")+(s.extract_html?s.extract_html.replace(/<(?!\/?(p|b|i|em|strong|span)\b)[^>]*>/g,"").replace(/<(\w+)[^>]*>/g,"<$1>"):`<p>${esc(s.extract)}</p>`)+
      `<p><a href="${esc(s.content_urls.mobile.page)}" target="_blank" rel="noopener">${use[0]==="zh"?"维基百科全文 ↗":"Full article ↗"}</a></p>`;
    if(dlg.open&&stack.length===mine){stack[mine-1]=[esc(s.title),html];show(esc(s.title),html,false)}
  }catch(e){
    const html=`<p>${t("Could not load the summary.","摘要加载失败。")}</p>`+out;
    if(dlg.open&&stack.length===mine){stack[mine-1]=[esc(w),html];show(esc(w),html,false)}
  }
}
document.addEventListener("click",e=>{
  const el=e.target.closest("[data-c],[data-p],[data-wiki],#mchips button,#tchips button");if(!el)return;
  if(el.dataset.wiki){wiki(el.dataset.wiki)}
  else if(el.dataset.c){const c=C[el.dataset.c];show(c.flag+" "+ti(c.n[0],c.n[1]),countryHTML(c))}
  else if(el.dataset.p){const p=PP[el.dataset.p];show(ti(p[2],p[3]),`<div class="yr">${yr(p[4])}</div><p>${t(p[5],p[6])}</p>${more(p[7])}`)}
  else if(el.closest("#mchips")){mi=+el.dataset.i;drawMaps()}
  else if(el.closest("#tchips")){tp=el.dataset.k;drawTopic()}
});

/* language, mode, tabs */
const store={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
function redraw(){$("cmap").innerHTML=mapSVG({own:1,labels:1});drawMaps();drawTopic()}
function setLang(l){document.documentElement.dataset.lang=l;document.querySelectorAll("[data-l]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.l===l));store.set("sa-lang",l);if(dlg.open)dlg.close();redraw()}
document.querySelectorAll("[data-l]").forEach(b=>b.onclick=()=>setLang(b.dataset.l));
$("mode").onclick=()=>{const m=document.documentElement.dataset.mode==="dark"?"light":"dark";document.documentElement.dataset.mode=m;store.set("sa-mode",m)};
if(store.get("sa-mode"))document.documentElement.dataset.mode=store.get("sa-mode");
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("nav button").forEach(x=>x.setAttribute("aria-selected",x===b));
  document.querySelectorAll("main section").forEach(s=>s.hidden=s.id!==b.dataset.t);
  scrollTo(0,0);
});
setLang(["zh","en","both"].includes(store.get("sa-lang"))?store.get("sa-lang"):"both");

/* keep the tab bar clear of floating overlays (yc's rule) */
(function(){const nav=document.querySelector("nav");
function fix(){if(dlg.open)return;nav.style.paddingBottom="";let lift=0;
nav.querySelectorAll("button").forEach(l=>{const b=l.getBoundingClientRect();
[[b.left+b.width/2,b.top+b.height/2],[b.left+6,b.top+6],[b.right-6,b.top+6]].forEach(pt=>{
const el=document.elementFromPoint(pt[0],pt[1]);
if(el&&!nav.contains(el)&&el!==document.body&&el!==document.documentElement){const o=el.getBoundingClientRect();
if(o.height<innerHeight*.5)lift=Math.max(lift,innerHeight-o.top+8)}})});
lift=Math.min(lift,180);if(lift)nav.style.paddingBottom=`calc(${lift}px + env(safe-area-inset-bottom))`;document.body.style.paddingBottom=(nav.offsetHeight+12)+"px"}
addEventListener("load",fix);addEventListener("resize",fix);[600,1500,3000,6000].forEach(t=>setTimeout(fix,t));
new MutationObserver(()=>setTimeout(fix,300)).observe(document.body,{childList:true})})();
})();
