{
const NOW = new Date().getFullYear();
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc = encodeURIComponent;

// ===== 语言 =====
let LANG = 'zh'; try { LANG = localStorage.getItem('sa-lang') || 'zh'; } catch (e) {}
if (!['zh', 'bi', 'en'].includes(LANG)) LANG = 'zh';
const EN = LANG === 'en', BI = LANG === 'bi';
document.documentElement.lang = EN ? 'en' : 'zh-CN';
const T = (zh, en) => EN ? en : zh;
const N = (zh, en) => EN ? (en || zh) : zh;
const NM = (zh, en) => EN ? esc(en || zh) : BI && en && en !== zh ? `${esc(zh)}<span class="en2">${esc(en)}</span>` : esc(zh);
const TX = (zh, en) => EN ? (en || zh) : zh;
for (const el of document.querySelectorAll('[data-en]')) { if (EN) el.innerHTML = el.dataset.en; else if (BI && el.closest('#tabs')) el.innerHTML = `${el.innerHTML}<span class="en2">${el.dataset.en}</span>`; }
if (EN) for (const el of document.querySelectorAll('[data-en-ph]')) el.placeholder = el.dataset.enPh;
if (EN) document.title = 'A History of South America';
for (const b of $('langSeg').children) { b.setAttribute('aria-pressed', b.dataset.lang === LANG); b.onclick = () => { try { localStorage.setItem('sa-lang', b.dataset.lang); } catch (e) {} location.reload(); }; }

// ===== 数据整理 =====
const GEN = {early:'First peoples and cultures', andes:'Andean civilisations', inca:'Inca Empire', conquest:'Conquest', colony:'Colonial era', indep:'Independence', c19:'19th-century nations', mid20:'Mass politics & world wars', cold:'Cold War & juntas', now:'Democracy & today'};
const LEN = {pre:'Early cultures', andes:'Andes & Indigenous', col:'Viceroyalties', br:'Brazil', ar:'Argentina', cl:'Chile', pe:'Peru', bo:'Bolivia', ec:'Ecuador', co:'Colombia', ve:'Venezuela', py:'Paraguay', uy:'Uruguay', gui:'The Guianas'};
const CEN = {'政治':'Politics','战争':'War','宗教':'Religion','文化':'Culture','科技':'Science & tech','经济':'Economy','外交':'Diplomacy','政治家与大臣':'Statesmen & ministers','立法者与改革者':'Lawgivers & reformers','思想家':'Thinkers','文学家':'Writers','艺术家':'Artists','音乐家':'Musicians','科学家':'Scientists','军事家':'Commanders','宗教人物':'Religious figures','探险家':'Explorers','法典':'Law codes','宪章与宪法':'Charters & constitutions','改革':'Reforms','条约与国际法':'Treaties','宗教法令':'Religious decrees','人权与社会':'Rights & society','中东':'Middle East','北非':'North Africa','非洲':'Africa','南亚':'South Asia','东亚':'East Asia','东南亚':'Southeast Asia','中亚':'Central Asia','美洲':'Americas','大洋洲':'Oceania','欧洲':'Europe','全球':'Global','体育家':'Athletes'};
const C = s => EN ? (CEN[s] || s) : s;
const G = Object.fromEntries(GROUPS.map(g => [g.id, Object.assign(g, {ne: GEN[g.id]})]));
const LN = Object.fromEntries(LINES.map(l => [l.id, Object.assign(l, {ne: LEN[l.id]})]));
const gN = g => N(g.n, g.ne), lN = l => N(l.n, l.ne);
const EP = window.EN_POL || {};
const POL = POL0.map((p, i) => { const x = POLX[p[0]] || {}, e = EP[p[0]] || {};
  return {i, id: p[0], n0: p[1], line: p[2], s: p[3], e: p[4], ap: !!p[5], period: !!p[6], en: p[7], full0: x.full, cap0: x.cap, f0: x.f, l0: x.l, d0: x.d, h0: x.h, q: x.q, modern0: x.modern, ex: e}; });
for (const p of POL) { p.n = N(p.n0, p.en); p.full = N(p.full0 || p.n0, p.ex.full || p.en); p.cap = TX(p.cap0, p.ex.cap); p.f = TX(p.f0, p.ex.f); p.l = TX(p.l0, p.ex.l); p.d = TX(p.d0, p.ex.d); p.h = EN && p.ex.h ? p.ex.h : p.h0; p.modern = TX(p.modern0, p.ex.modern); }
const P = Object.fromEntries(POL.map(p => [p.id, p]));
const pcol = p => LN[p.line].c;
const pNM = p => NM(p.n0, p.en);
const eraOf = y => { if (y == null) y = NOW; let g = GROUPS[0].id; for (const x of GROUPS) if (y >= x.s) g = x.id; return g; };
const PERA = {brcol:'colony', vperu:'conquest', capchl:'conquest', capven:'colony', vilca:'conquest', mapuche:'inca', guiana_f:'colony', dutchg:'colony', amazon:'andes', guarani:'andes', muisca:'andes'};
const polEra = p => PERA[p.id] || eraOf(p.s);

const fy = (y, ap) => y == null ? T('今', 'now') : EN ? (ap ? 'c. ' : '') + (y < 0 ? -y + ' BC' : String(y)) : (ap ? '约' : '') + (y < 0 ? '前' + (-y) : String(y));
const span = (s, e, ap) => {
  if (s == null && e == null) return T('年代不详', 'date unknown');
  if (s == null) return '?–' + fy(e);
  const a = fy(s, ap), b = e == null ? T('今', 'present') : fy(e);
  return s === e ? a : a + (EN ? '–' : '—') + b;
};
const yrs = (s, e) => { if (s == null) return null; const t = e ?? NOW; return t - s - (s < 0 && t > 0 ? 1 : 0); };
const pYears = p => yrs(p.s, p.e);
const YR = n => EN ? n + (n === 1 ? ' year' : ' years') : n + '年';
const approxN = (ap, n) => (ap ? T('约', 'c. ') : '') + YR(n);
const yearLbl = y => EN ? (y < 0 ? -y + ' BC' : 'AD ' + y) : (y < 0 ? '公元前' + -y + '年' : '公元' + y + '年');

// 君主
const ER = window.EN_RUL || {};
const RL = [];
for (const p of POL) (RUL[p.id] || []).forEach((r, k) => { const e = (ER[p.id] || [])[k] || [];
  RL.push({i: RL.length, p: p.id, t0: r[0], o: r[1], s: r[2], e: r[3], h0: r[4], note0: r[5], ap: !!r[6], q: r[7] || r[0], te: e[1], notee: e[2], he: e[3]}); });
for (const r of RL) { r.t = N(r.t0, r.te); r.h = TX(r.h0, r.he); r.note = TX(r.note0, r.notee); }
const byPol = id => RL.filter(r => r.p === id);
const reign = r => r.s == null ? null : yrs(r.s, r.e);
const reignTxt = r => { const n = reign(r); return n == null ? '' : n === 0 ? T('不足1年', '<1 year') : YR(n); };
const isMod = r => /总统|首相|总理|主席|总书记|书记|领袖|执政|元首|议长|总督|都督|宰相|护国公|大议长|高级代表/.test(r.h0);
const short = r => N(r.t0.replace(/（.*?）/g, ''), r.te ? r.te.replace(/\s*\(.*?\)/g, '') : '');
const rNM = r => NM(r.t0, r.te);
// 人物、法律、大事、世界、地名
const EPE = window.EN_PE || [], EEV = window.EN_EVT || [], ELW = window.EN_LAW || [], EWD = window.EN_WORLD || [], EPL = window.EN_PL || [];
const PE = PEOPLE.map((x, i) => ({i, n0: x[0], o: x[1], b: x[2], d: x[3], p: x[4], c: x[5], note0: x[6], q: x[7] || x[0], ne: (EPE[i] || [])[1], notee: (EPE[i] || [])[2]}));
for (const h of PE) { h.n = N(h.n0, h.ne); h.note = TX(h.note0, h.notee); }
const hNM = h => NM(h.n0, h.ne);
const HCATS = ['政治家与大臣','立法者与改革者','思想家','文学家','艺术家','音乐家','科学家','军事家','宗教人物','探险家','体育家'];
const LW = LAWS.map((x, i) => { const e = ELW[i] || []; return {i, y: x[0], t0: x[1], p: x[2], c: x[3], d0: x[4], q: x[5] || x[1], who0: x[6], te: e[1], de: e[2], whoe: e[3]}; }).sort((a, b) => a.y - b.y || a.i - b.i);
for (const x of LW) { x.t = N(x.t0, x.te); x.d = TX(x.d0, x.de); x.who = TX(x.who0, x.whoe); }
const LCATS = ['法典','宪章与宪法','改革','条约与国际法','宗教法令','人权与社会'];
const EV = EVT.map((x, i) => { const e = EEV[i] || []; return {i, s: x[0], e: x[1], t0: x[2], p: x[3], c: x[4], d0: x[5], q: x[6] || x[2], te: e[1], de: e[2]}; }).sort((a, b) => a.s - b.s || a.i - b.i);
for (const e of EV) { e.t = N(e.t0, e.te); e.d = TX(e.d0, e.de); }
const WD = WORLD.map((x, i) => { const e = EWD[i] || []; return {i, s: x[0], e: x[1], t0: x[2], r: x[3], d0: x[4], q: x[5] || x[2], te: e[1], de: e[2]}; }).sort((a, b) => a.s - b.s);
for (const w of WD) { w.t = N(w.t0, w.te); w.d = TX(w.d0, w.de); }
const PLC = PL.map((x, i) => { const e = EPL[i] || []; return {i, a0: x[0], ao: x[1], m0: x[2], mo: x[3], c0: x[4], lon: x[5], lat: x[6], ps: x[7] || [], d0: x[8], ae: e[1], me: e[2], ce: e[3], de: e[4]}; });
for (const x of PLC) { x.a = N(x.a0, x.ae); x.m = N(x.m0, x.me); x.c = TX(x.c0, x.ce); x.d = TX(x.d0, x.de); }
const ST = (window.STORIES || []).slice().sort((a, b) => a.y - b.y);
const REL = window.REL || [], VIDS = (window.VIDEOS || []).slice().sort((a, b) => a.y - b.y);
const evYear = e => e.e ? span(e.s, e.e) : fy(e.s, e.s < -1000);
const findE = i => EV.find(x => x.i == i), findL = i => LW.find(x => x.i == i), findW = i => WD.find(x => x.i == i), findS = id => ST.find(s => s.id === id);
const RBYNAME = {}; for (const r of RL) (RBYNAME[r.t0] = RBYNAME[r.t0] || []).push(r);
const HBYNAME = {}; for (const h of PE) HBYNAME[h.n0] = h;
const EBYT = {}; for (const e of EV) EBYT[e.t0] = e;

// 同期中国
const CND = CN.dyn.map(d => ({id: d[0], n: d[1], s: d[2], e: d[3], period: d[4], full: d[5]}));
const CNR = CN.rul.map(r => ({d: r[0], t: r[1], s: r[2], e: r[3]}));
const CNDn = Object.fromEntries(CND.map(d => [d.id, d]));
const cnDyn = (a, b) => { b = b ?? a; return CND.filter(d => d.s <= b && (d.e ?? NOW) >= a && d.id !== 'legend' || (d.id === 'legend' && a < -2070 && b >= -2700)); };
const cnRul = y => CNR.filter(r => r.s <= y && (r.e ?? NOW) >= y && r.d !== 'legend');
const cnShort = t => t.replace(/（.*?）/g, '');
const zhw = q => 'https://zh.wikipedia.org/zh-cn/Special:Search?search=' + enc(q) + '&go=Go';
const enw = q => 'https://en.wikipedia.org/w/index.php?search=' + enc(q);
const cnLine = (a, b) => {
  const ds = cnDyn(a, b).filter(d => !d.period || cnDyn(a, b).length < 3);
  if (!ds.length) return '';
  const rs = cnRul(a).slice(0, 5);
  return `<div class="cnline"><b>${T('同期中国', 'China at the time')}</b>　${ds.map(d => `<a class="chip" href="${zhw(d.full.replace(/（.*?）/g, ''))}" target="_blank" rel="noopener">${esc(d.n)}<span class="small"> ${esc(span(d.s, d.e))}</span></a>`).join(' ')}${rs.length ? `<div class="small" style="margin-top:6px">${esc(yearLbl(a))}${T('在位：', ' reigning: ')}${rs.map(r => `<a href="${zhw(cnShort(r.t))}" target="_blank" rel="noopener">${esc(CNDn[r.d]?.n || '')}${esc(cnShort(r.t))}</a>`).join('、')}</div>` : ''}</div>`;
};
const worldNear = (a, b, k = 25) => WD.filter(w => w.s <= (b ?? a) + k && (w.e ?? w.s) >= a - k);

// 链接
const baike = q => 'https://baike.baidu.com/item/' + enc(q.replace(/\s*[（(].*?[)）]\s*/g, '').trim());
const bing = q => 'https://www.bing.com/search?q=' + enc(q + T(' 南美历史', ' South American history'));
const hasLatin = s => /[A-Za-zÀ-ž]/.test(s || '');
const wikiBtn = (zq, eq) => `<button type="button" class="chip" data-wk="${EN && eq ? 'en' : 'zh'}" data-wq="${esc(EN && eq ? eq : zq)}" data-wq2="${esc(EN ? zq : (eq || ''))}" style="background:var(--ink);color:var(--bg);border-color:var(--ink);min-height:44px;font-size:15px">📖 ${T('在这里阅读维基百科', 'Read Wikipedia here')}</button>${eq && !EN ? `<button type="button" class="chip" data-wk="en" data-wq="${esc(eq)}" style="min-height:44px">📖 English Wikipedia</button>` : ''}${EN && zq ? `<button type="button" class="chip" data-wk="zh" data-wq="${esc(zq)}" style="min-height:44px">📖 中文维基</button>` : ''}`;
const links = (q, en) => `<div class="chips" style="margin-top:14px">${wikiBtn(q, en)}</div><div class="links"><a href="${zhw(q)}" target="_blank" rel="noopener">${T('维基百科', 'Wikipedia (zh)')}</a><a href="${baike(q)}" target="_blank" rel="noopener">${T('百度百科', 'Baidu Baike')}</a>${en ? `<a class="alt" href="${enw(en)}" target="_blank" rel="noopener">${T('英文维基', 'Wikipedia (en)')}</a>` : ''}<a class="alt" href="${bing(EN && en ? en : q)}" target="_blank" rel="noopener">${T('网上搜索', 'Web search')}</a></div><p class="small">${T('外部链接在新窗口打开。检索词：', 'External links open in a new window. Search terms: ')}${esc(q)}${en ? ' / ' + esc(en) : ''}</p>`;

// ===== 联网功能（维基、图片、视频）=====
let NET = null;
const API = lang => `https://${lang}.wikipedia.org/w/api.php`;
const cache = new Map();
const getJSON = async url => { if (cache.has(url)) return cache.get(url); const p = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); cache.set(url, p); try { const j = await p; NET = true; return j; } catch (e) { cache.delete(url); if (NET !== true) NET = false; throw e; } };
const OFFLINE = () => `<div class="offline">${T('这里打不开外部内容（claude.ai 的预览会挡住维基百科、图片和视频）。请在 GitHub 网页版打开本页，或点下面的链接在新窗口阅读。', 'External content cannot load here (the claude.ai preview blocks Wikipedia, pictures and videos). Open the GitHub version of this page, or use the links below.')}</div>`;
async function findTitle(lang, q) {
  const vq = lang === 'zh' ? '&variant=zh-cn' : '';
  const j = await getJSON(`${API(lang)}?action=query&format=json&origin=*&redirects=1&titles=${enc(q)}${vq}`);
  const pg = Object.values(j.query?.pages || {})[0];
  if (pg && !('missing' in pg) && !('invalid' in pg)) return pg.title;
  const s = await getJSON(`${API(lang)}?action=query&format=json&origin=*&list=search&srlimit=1&srsearch=${enc(q)}`);
  return s.query?.search?.[0]?.title || null;
}
async function loadPic(el) {
  const lang = el.dataset.lang, q = el.dataset.q; if (!q) return;
  try {
    const t = await findTitle(lang, q); if (!t || !el.isConnected) return;
    const j = await getJSON(`${API(lang)}?action=query&format=json&origin=*&prop=pageimages|extracts|pageprops&piprop=thumbnail|name&pithumbsize=800&exintro=1&explaintext=1&exsentences=3&redirects=1&titles=${enc(t)}${lang === 'zh' ? '&variant=zh-cn' : ''}`);
    const pg = Object.values(j.query?.pages || {})[0]; if (!pg || !el.isConnected) return;
    if (pg.pageprops && 'disambiguation' in pg.pageprops) return;
    let h = '';
    if (pg.thumbnail?.source) h += `<img src="${esc(pg.thumbnail.source)}" alt="${esc(pg.title)}" loading="lazy"><div class="cap">${T('图片：维基共享资源', 'Picture: Wikimedia Commons')} · <a href="https://commons.wikimedia.org/wiki/File:${enc(pg.pageimage || '')}" target="_blank" rel="noopener">${T('查看原图与授权', 'original and licence')}</a></div>`;
    if (pg.extract && pg.extract.length > 40) h += `<p class="intro">${esc(pg.extract.slice(0, 400))}${pg.extract.length > 400 ? '…' : ''} <span class="small">— ${T('维基百科', 'Wikipedia')}「${esc(pg.title)}」</span></p>`;
    if (h) { el.innerHTML = h; el.classList.add('on'); const im = el.querySelector('img'); if (im) im.onerror = () => { im.nextElementSibling?.remove(); im.remove(); }; }
  } catch (e) {}
}
const picDiv = (zq, eq) => `<div class="pic" data-lang="${EN && eq ? 'en' : 'zh'}" data-q="${esc(EN && eq ? eq : zq)}"></div>`;
const KEEP = new Set(['P','H2','H3','H4','UL','OL','LI','B','STRONG','I','EM','A','IMG','TABLE','TBODY','THEAD','TR','TD','TH','FIGURE','FIGCAPTION','BLOCKQUOTE','DL','DT','DD','SUP','SUB','BR','CAPTION','SPAN','DIV','SMALL']);
function cleanWiki(html, lang) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,link,meta,.mw-editsection,.reference,.reflist,.references,.navbox,.navbox-styles,.metadata,.ambox,.mbox-small,.hatnote,.noprint,.mw-empty-elt,.sistersitebox,#toc,.toc,.mw-references-wrap,.authority-control,.catlinks,.vertical-navbox').forEach(n => n.remove());
  const walk = el => { for (const c of [...el.children]) {
    if (!KEEP.has(c.tagName)) { c.replaceWith(...c.childNodes); continue; }
    for (const a of [...c.attributes]) { const n = a.name; if (!['href','src','colspan','rowspan','class','alt','width','height'].includes(n)) c.removeAttribute(n); else if (n === 'class' && !/infobox|thumb|thumbcaption/.test(a.value)) c.removeAttribute(n); }
    if (c.tagName === 'IMG') { const s = c.getAttribute('src') || ''; const u = s.startsWith('//') ? 'https:' + s : s; if (!/^https:\/\/upload\.wikimedia\.org\//.test(u)) { c.remove(); continue; } c.setAttribute('src', u); c.setAttribute('loading', 'lazy'); }
    if (c.tagName === 'A') { const h = c.getAttribute('href') || ''; const m = h.match(/^\/wiki\/([^#?]+)/);
      let t = ''; try { t = m ? decodeURIComponent(m[1]) : ''; } catch (e) {}
      if (m && t && !/^(File|Special|Help|Wikipedia|Category|Template|Portal|Talk|User|Module|Draft|文件|特殊|帮助|分类|模板|维基百科|主题|Image|Media)\s*[:：]/i.test(t)) { c.setAttribute('data-wk', lang); c.setAttribute('data-wq', t.replace(/_/g, ' ')); c.setAttribute('href', '#'); }
      else if (/^https:\/\//.test(h)) { c.setAttribute('target', '_blank'); c.setAttribute('rel', 'noopener'); }
      else { c.replaceWith(...c.childNodes); continue; } }
    walk(c); } };
  walk(doc.body);
  return doc.body.innerHTML;
}
async function renderWiki(lang, q, alt) {
  setHead(T('维基百科', 'Wikipedia') + '：' + q, '#334155');
  body.innerHTML = `<p class="small">${T('正在载入维基百科…', 'Loading Wikipedia…')}</p>`;
  const myHist = hist.length, myTop = hist[hist.length - 1];
  try {
    const t = await findTitle(lang, q);
    if (hist[hist.length - 1] !== myTop) return;
    if (!t) { body.innerHTML = `<p>${T('维基百科上没有找到这一条。', 'No Wikipedia article found.')}</p>${alt ? `<div class="chips"><button type="button" class="chip" data-wk="${lang === 'en' ? 'zh' : 'en'}" data-wq="${esc(alt)}">📖 ${esc(alt)}</button></div>` : ''}<div class="links"><a href="${lang === 'en' ? enw(q) : zhw(q)}" target="_blank" rel="noopener">${T('在维基百科搜索', 'Search Wikipedia')}</a></div>`; return; }
    const j = await getJSON(`${API(lang)}?action=parse&format=json&origin=*&redirects=1&prop=text&disableeditsection=1&disabletoc=1&page=${enc(t)}${lang === 'zh' ? '&variant=zh-cn' : ''}`);
    if (hist.length !== myHist || hist[hist.length - 1] !== myTop) return;
    const url = `https://${lang}.wikipedia.org/wiki/${enc(t.replace(/ /g, '_'))}`;
    setHead((lang === 'zh' ? '维基百科：' : 'Wikipedia: ') + t, '#334155');
    body.innerHTML = `<h2>${esc(t)}</h2><p class="small">${lang === 'zh' ? '中文维基百科（简体）' : 'English Wikipedia'} · <a href="${url}" target="_blank" rel="noopener">${T('在新窗口打开原文', 'Open original')}</a> · ${T('内容以 CC BY-SA 4.0 授权', 'Text under CC BY-SA 4.0')}</p><div class="wiki">${cleanWiki(j.parse?.text?.['*'] || '', lang)}</div><p class="small" style="margin-top:16px">${T('以上内容来自维基百科，作者为维基百科编者，按 CC BY-SA 4.0 授权使用。点文中的蓝色链接可继续在这里阅读。', 'Content from Wikipedia by its editors, used under CC BY-SA 4.0. Tap blue links to keep reading here.')}</p>`;
    body.scrollTop = 0;
  } catch (e) {
    if (hist[hist.length - 1] !== myTop) return;
    body.innerHTML = OFFLINE() + `<div class="links"><a href="${lang === 'en' ? enw(q) : zhw(q)}" target="_blank" rel="noopener">${T('在新窗口打开维基百科', 'Open Wikipedia in a new window')}</a></div>`;
  }
}
// 视频
const ytThumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const ytURL = id => 'https://www.youtube.com/watch?v=' + id;
const VBYID = Object.fromEntries(VIDS.map(v => [v.id, v]));
const vidCard = (id, t, ch) => `<button type="button" class="vid" data-yt="${esc(id)}"><div class="th" style="background-image:url('${ytThumb(id)}')"></div><div class="vt">${esc(t || T('视频', 'Video'))}</div><div class="vc">${esc(ch || 'YouTube')} · YouTube</div></button>`;
const vCard = v => vidCard(v.id, N(v.t.zh, v.t.en) + (BI && v.t.en ? ' / ' + v.t.en : ''), v.ch + (v.lang === 'en' ? T(' · 英语', ' · English') : v.lang === 'zh' ? T(' · 中文', ' · Chinese') : ''));
const playVid = btn => { const id = btn.dataset.yt;
  if (NET === false) { window.open(ytURL(id), '_blank', 'noopener'); return; }
  const d = document.createElement('div'); d.className = 'vframe';
  d.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${enc(id)}?autoplay=1&rel=0&playsinline=1" title="YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  const a = document.createElement('a'); a.href = ytURL(id); a.target = '_blank'; a.rel = 'noopener'; a.className = 'small'; a.textContent = T('播放不了？在 YouTube 打开', 'Not playing? Open on YouTube');
  btn.replaceWith(d); d.after(a); };
const vidsFor = (pid, y0, y1, ids) => { const set = new Map(); (ids || []).forEach(id => set.set(id, VBYID[id] || {id, t: {zh: '', en: ''}, ch: 'YouTube'}));
  VIDS.forEach(v => { if ((pid && (v.p || []).includes(pid)) || (y0 != null && v.y >= y0 && v.y <= (y1 ?? y0))) set.set(v.id, v); });
  return [...set.values()]; };
const vidSect = vs => vs.length ? `<h3>${T('视频', 'Videos')}（${vs.length}）</h3><div class="vids">${vs.slice(0, 6).map(v => v.t.zh || v.t.en ? vCard(v) : vidCard(v.id)).join('')}</div>` : '';

// ===== 主题 =====
let chart = null, gchart = null;
const setTheme = dark => {
  document.documentElement.classList.toggle('dark', dark);
  $('themeBtn').textContent = dark ? T('浅色', 'Light') : T('深色', 'Dark');
  $('themeBtn').setAttribute('aria-pressed', dark);
  try { localStorage.setItem('sa-theme', dark ? 'dark' : 'light'); } catch (e) {}
  if (chart) drawMap(); if (gchart) drawGraph();
};
let dark0 = false; try { dark0 = localStorage.getItem('sa-theme') === 'dark'; } catch (e) {}
$('themeBtn').onclick = () => setTheme(!document.documentElement.classList.contains('dark'));

// ===== 标签 =====
const VIEWS = ['overview','timeline','map','stories','states','rulers','people','relations','laws','events','videos','compare','charts','sources'];
const show = v => {
  if (!VIEWS.includes(v)) v = 'overview';
  for (const x of VIEWS) $('v-' + x).classList.toggle('on', x === v);
  for (const b of $('tabs').children) { const on = b.dataset.v === v; b.setAttribute('aria-selected', on); if (on) b.scrollIntoView({block: 'nearest', inline: 'nearest'}); }
  if (v === 'timeline') drawGantt();
  if (v === 'map') initMap();
  if (v === 'relations') initGraph();
};
$('tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (location.hash.slice(1) === b.dataset.v) show(b.dataset.v); else location.hash = b.dataset.v; window.scrollTo({top: 0}); };
addEventListener('hashchange', () => show(location.hash.slice(1)));
const goTab = v => { close(); if (location.hash.slice(1) === v) show(v); else location.hash = v; window.scrollTo({top: 0}); };

// ===== 总览 =====
const gSpan = g => span(g.s, g.e, g.id === 'early');
const inEra = (g, s, e) => s < (g.e ?? NOW + 1) && (e ?? NOW) > g.s;
if (EN) $('ribbon').classList.add('en');
$('ribbon').innerHTML = GROUPS.map(g => { const n = (g.e ?? NOW) - g.s;
  return `<button type="button" data-g="${g.id}" style="background:${g.c};flex:${Math.pow(n, .3).toFixed(2)} 1 0" aria-label="${esc(gN(g))}"><b>${esc(gN(g))}</b><i>${esc(fy(g.s, g.id === 'early'))}</i></button>`; }).join('');
const nMod = RL.filter(isMod).length;
$('stats').innerHTML = [[POL.length, T('个国家、政权与时期', 'states, polities and periods')], [RL.length, T('位君主与领导人', 'rulers and leaders')], [PE.length, T('位历史名人', 'famous people')], [EV.length + LW.length, T('件大事与法律改革', 'events, laws and reforms')], [ST.length, T('个历史故事', 'stories')], [REL.length, T('张人物关系图', 'relationship maps')], [VIDS.length, T('个视频', 'videos')], [MAPS.length, T('幅历代地图', 'historical maps')]]
  .map(([a, b]) => `<div class="stat"><b>${a}</b><span>${b}</span></div>`).join('');
const curL = RL.filter(r => r.e == null);
$('today').innerHTML = `<div class="facts">${curL.map(r => { const l = LN[P[r.p].line]; return `<div><span>${esc(r.p === 'guyana' || r.p === 'suriname' ? N(P[r.p].n0, P[r.p].en) : lN(l))}</span><button type="button" class="chip" data-r="${r.i}">${rNM(r)}</button><span>${esc(span(r.s, null))}</span></div>`; }).join('')}</div><p class="small">${T('现任者核对于2026年12月。', 'Office-holders as of December 2026.')}</p>`;
const eraPols = g => POL.filter(p => inEra(g, p.s, p.e) && (p.s >= g.s || g.id === 'early' || (p.e ?? NOW) - g.s > 15));
$('groups').innerHTML = GROUPS.map(g => { const ps = POL.filter(p => polEra(p) === g.id);
  const ne = EV.filter(x => eraOf(x.s) === g.id).length, nh = PE.filter(h => h.b != null && eraOf(h.b + 30) === g.id).length;
  return `<div class="gcard" style="--c:${g.c}"><h4><button type="button" class="chip" style="border:0;background:none;padding:0;font:inherit" data-g="${g.id}">${esc(gN(g))} ›</button></h4><div class="small">${esc(gSpan(g))} · ${EN ? `${ps.length} new states · ${ne} events · ${nh} people` : `新兴政权${ps.length}个 · 大事${ne}件 · 名人${nh}位`}</div><div class="chips">${ps.map(p => `<button type="button" class="chip" data-p="${p.id}">${pNM(p)}</button>`).join('')}</div></div>`; }).join('');
$('lines').innerHTML = LINES.map(l => { const ps = POL.filter(p => p.line === l.id); const nr = RL.filter(r => P[r.p].line === l.id).length;
  return `<div class="gcard" style="--c:${l.c}"><h4>${NM(l.n, l.ne)}</h4><div class="small">${EN ? `${ps.length} states · ${nr} rulers and leaders` : `${ps.length}个政权 · ${nr}位君主与领导人`}</div><div class="chips">${ps.map(p => `<button type="button" class="chip" data-p="${p.id}">${pNM(p)}</button>`).join('')}</div></div>`; }).join('');

// ===== 时间轴 =====
const SEG = [[-15000, -3000, .006], [-3000, -900, .045], [-900, 1400, .2], [1400, 1800, .8], [1800, NOW + 1, 3.2]];
const Y = y => { let p = 0; for (const [a, b, k] of SEG) { if (y <= b) return p + (Math.max(y, a) - a) * k; p += (b - a) * k; } return p; };
let gLines = new Set(LINES.map(l => l.id));
$('gfilter').innerHTML = `<button type="button" class="chip sel" data-gl="*">${T('全部', 'All')}</button>` + LINES.map(l => `<button type="button" class="chip" data-gl="${l.id}" style="border-color:${l.c}">${esc(lN(l))}</button>`).join('');
let gAll = true;
$('gfilter').onclick = e => { const b = e.target.closest('[data-gl]'); if (!b) return; const id = b.dataset.gl;
  if (id === '*') { gAll = true; gLines = new Set(LINES.map(l => l.id)); }
  else { if (gAll) { gAll = false; gLines = new Set([id]); } else if (gLines.has(id)) { gLines.delete(id); if (!gLines.size) { gAll = true; gLines = new Set(LINES.map(l => l.id)); } } else gLines.add(id); }
  for (const c of $('gfilter').children) { const on = c.dataset.gl === '*' ? gAll : !gAll && gLines.has(c.dataset.gl); c.classList.toggle('sel', on); c.setAttribute('aria-pressed', on); }
  gw = 0; drawGantt(); };
const TICKS = [-15000, -5000, -3000, -900, -200, 500, 900, 1200, 1438, 1532, 1600, 1700, 1780, 1810, 1830, 1860, 1880, 1900, 1930, 1960, 1980, 2000, 2020];
let gw = 0;
const drawGantt = () => {
  const W = $('gwrap').clientWidth; if (!W) return; const key = W + [...gLines].join(); if (key === gw) return; gw = key;
  const lines = LINES.filter(l => gLines.has(l.id)); const lane = {}, cols = [];
  for (const l of lines) { const ps = POL.filter(p => p.line === l.id).sort((a, b) => a.s - b.s); const le = [];
    for (const p of ps) { let k = le.findIndex(x => x <= p.s); if (k < 0) { k = le.length; le.push(p.e ?? NOW); } else le[k] = p.e ?? NOW; lane[p.id] = k; }
    cols.push({l, n: le.length}); }
  const NL = cols.reduce((a, c) => a + c.n, 0), ax = 54, lw = Math.max(EN ? 44 : 36, Math.min(120, (W - ax - 4) / NL)), H = Y(NOW + 1) + 12;
  let x = ax, hd = '', h = '', off = {};
  for (const c of cols) { off[c.l.id] = x; hd += `<span style="left:${x}px;width:${c.n * lw}px;--c:${c.l.c}">${esc(lN(c.l))}</span>`; x += c.n * lw; }
  const TW = x + 4;
  $('ghd').style.width = TW + 'px'; $('ghd').innerHTML = hd;
  const g = $('gantt'); g.style.height = H + 'px'; g.style.width = TW + 'px';
  h += `<div class="gax" style="height:0">${TICKS.map(t => `<div style="top:${Y(t).toFixed(1)}px">${esc(fy(t))}</div>`).join('')}</div>`;
  h += TICKS.map(t => `<div class="tick" style="top:${Y(t).toFixed(1)}px"></div>`).join('');
  for (const p of POL) { if (!gLines.has(p.line)) continue;
    const top = Y(p.s), ht = Math.max(14, Y(p.e ?? NOW) - top), tiny = ht < 30, vert = !EN && lw < 70 && ht > 60;
    h += `<button type="button" class="bar${p.period ? ' period' : ''}${tiny ? ' tiny' : ''}${vert ? ' v' : ''}" data-p="${p.id}" style="top:${top.toFixed(1)}px;height:${ht.toFixed(1)}px;left:${(off[p.line] + lane[p.id] * lw + 1).toFixed(1)}px;width:${(lw - 3).toFixed(1)}px;background-color:${pcol(p)}" aria-label="${esc(p.n + ' ' + span(p.s, p.e, p.ap))}"><b>${esc(p.n)}</b>${tiny || vert ? '' : esc(span(p.s, p.e, p.ap))}</button>`; }
  g.innerHTML = h;
};
new ResizeObserver(() => { if ($('v-timeline').classList.contains('on')) { gw = 0; drawGantt(); } }).observe($('gwrap'));

// ===== 故事 =====
$('storyList').innerHTML = ST.map(s => { const p = P[(s.p || [])[0]];
  return `<button type="button" class="pcard" style="--c:${p ? pcol(p) : '#1e3a8a'}" data-s="${esc(s.id)}"><h4>${NM(s.t.zh, s.t.en)}</h4><div class="o">${esc(s.e ? span(s.y, s.e) : fy(s.y, s.y < -1000))} · ${esc(gN(G[eraOf(s.y)]))}${(s.v || []).length ? ' · ▶' : ''}</div><div class="ds">${esc(TX(s.sum.zh, s.sum.en))}</div></button>`; }).join('') || `<p class="small">${T('暂无故事。', 'No stories yet.')}</p>`;

// ===== 国家政权 =====
const pCard = p => { const nr = byPol(p.id).length;
  return `<button type="button" class="dcard" style="--c:${pcol(p)}" data-p="${p.id}"><h4>${NM(p.full0 || p.n0, p.ex.full || p.en)}</h4><div class="yr">${esc(span(p.s, p.e, p.ap))} · ${approxN(p.ap, pYears(p))}${p.period ? T(' · 时期', ' · period') : ''}</div><div class="meta">${p.cap ? T('都城：', 'Capital: ') + esc(p.cap.length > 40 ? p.cap.slice(0, 40) + '…' : p.cap) + '<br>' : ''}${nr ? T('收录君主与领导人' + nr + '位', nr + ' rulers and leaders') : ''}</div></button>`; };
const drawStates = () => {
  if ($('sv').value === 'era') $('stateList').innerHTML = GROUPS.map(g => { const ps = POL.filter(p => polEra(p) === g.id); return ps.length ? `<div class="ghead" style="--c:${g.c}">${esc(gN(g))}<span class="small">${esc(gSpan(g))}</span></div><div class="dgrid">${ps.map(pCard).join('')}</div>` : ''; }).join('');
  else $('stateList').innerHTML = LINES.map(l => `<div class="ghead" style="--c:${l.c}">${esc(lN(l))}</div><div class="dgrid">${POL.filter(p => p.line === l.id).map(pCard).join('')}</div>`).join('');
};
$('sv').oninput = drawStates; drawStates();

// ===== 君主 =====
$('rd').innerHTML = `<option value="">${T('全部政权', 'All states')}</option>` + LINES.map(l => `<optgroup label="${esc(lN(l))}"><option value="L:${l.id}">${esc(lN(l))}${T('（整条线）', ' (whole line)')}</option>${POL.filter(p => p.line === l.id && byPol(p.id).length).map(p => `<option value="${p.id}">${esc(p.n)}</option>`).join('')}</optgroup>`).join('');
const rRow = r => { const p = P[r.p];
  return `<button type="button" class="row" style="--c:${pcol(p)}" data-r="${r.i}"><span><span class="t">${rNM(r)}</span><span class="s">${EN ? esc(r.h) + (r.o && r.o !== r.te ? ' · ' + esc(r.o) : '') : esc(r.o) + (r.h ? ' · ' + esc(r.h) : '')}</span></span><span class="y"><b>${esc(span(r.s, r.e, r.ap))}</b>${esc(reignTxt(r))}</span></button>`; };
const drawRulers = () => {
  const q = $('rq').value.trim().toLowerCase(), dv = $('rd').value, so = $('rs').value;
  let list = RL.filter(r => (!dv || (dv.startsWith('L:') ? P[r.p].line === dv.slice(2) : r.p === dv)) && (!q || [r.t0, r.te, r.o, r.h0, r.he, r.note0, r.notee, P[r.p].n0, P[r.p].en].join(' ').toLowerCase().includes(q)));
  $('rcount').textContent = T(`共 ${list.length} 位`, `${list.length} people`);
  if (so === 'l') { list = list.filter(r => reign(r) != null && !r.ap).sort((a, b) => reign(b) - reign(a)).slice(0, 300); $('rulerList').innerHTML = `<div class="rlist">${list.map(rRow).join('')}</div>`; return; }
  let h = '', cur = '';
  for (const r of list) { if (r.p !== cur) { if (cur) h += '</div>'; cur = r.p; const p = P[cur]; h += `<div class="ghead" style="--c:${pcol(p)}"><button type="button" class="chip" data-p="${p.id}">${esc(p.full)}</button><span class="small">${esc(span(p.s, p.e, p.ap))}</span></div><div class="rlist">`; } h += rRow(r); }
  if (cur) h += '</div>';
  $('rulerList').innerHTML = h || `<p class="small">${T('没有找到匹配的人物。', 'No matches.')}</p>`;
};
for (const id of ['rq', 'rd', 'rs']) $(id).addEventListener('input', drawRulers);
drawRulers();

// ===== 名人 =====
let hcat = '';
$('hl').innerHTML = `<option value="">${T('全部国别线', 'All country lines')}</option>` + LINES.map(l => `<option value="${l.id}">${esc(lN(l))}</option>`).join('');
const drawHCats = () => { $('hcats').innerHTML = ['', ...HCATS].map(c => `<button type="button" class="chip${c === hcat ? ' sel' : ''}" data-hc="${c}" aria-pressed="${c === hcat}">${c ? esc(C(c)) : T('全部类别', 'All categories')}${c ? `<span class="small"> ${PE.filter(h => h.c === c).length}</span>` : ''}</button>`).join(''); };
const life = h => (h.b == null && h.d == null) ? T('生卒不详', 'dates unknown') : `${h.b == null ? '?' : fy(h.b)}${EN ? '–' : '—'}${h.d == null ? (h.b != null && NOW - h.b < 105 ? '' : '?') : fy(h.d)}`;
const hCard = h => { const p = P[h.p]; return `<button type="button" class="pcard" style="--c:${pcol(p)}" data-h="${h.i}"><h4>${hNM(h)}</h4><div class="o">${EN ? '' : esc(h.o) + ' · '}${esc(life(h))} · ${esc(C(h.c))}</div><div class="ds">${esc(h.note)}</div></button>`; };
const drawPeople = () => {
  const q = $('hq').value.trim().toLowerCase(), l = $('hl').value;
  const list = PE.filter(h => (!hcat || h.c === hcat) && (!l || P[h.p].line === l) && (!q || [h.n0, h.ne, h.o, h.note0, h.notee, h.c, P[h.p].n0].join(' ').toLowerCase().includes(q))).sort((a, b) => (a.b ?? a.d ?? 0) - (b.b ?? b.d ?? 0));
  $('hcount').textContent = T(`共 ${list.length} 位`, `${list.length} people`);
  let html = '';
  for (const g of GROUPS) { const xs = list.filter(h => eraOf((h.b ?? (h.d ?? 0) - 50) + 30) === g.id); if (xs.length) html += `<div class="ghead" style="--c:${g.c}">${esc(gN(g))}<span class="small">${xs.length}</span></div><div class="pgrid">${xs.map(hCard).join('')}</div>`; }
  $('peopleList').innerHTML = html || `<p class="small">${T('没有找到匹配的人物。', 'No matches.')}</p>`;
};
$('hcats').onclick = e => { const b = e.target.closest('[data-hc]'); if (!b) return; hcat = b.dataset.hc; drawHCats(); drawPeople(); };
$('hq').addEventListener('input', drawPeople); $('hl').addEventListener('input', drawPeople);
drawHCats(); drawPeople();

// ===== 法律 =====
let lcat = '';
const drawLCats = () => { $('lcats').innerHTML = ['', ...LCATS].map(c => `<button type="button" class="chip${c === lcat ? ' sel' : ''}" data-lc="${c}" aria-pressed="${c === lcat}">${c ? esc(C(c)) : T('全部类别', 'All categories')}</button>`).join(''); };
const lCard = x => { const p = P[x.p]; return `<button type="button" class="ev" style="--c:${pcol(p)}" data-l="${x.i}"><div class="yr">${esc(fy(x.y, x.y < -600))}<span class="tag">${esc(p.n)}</span><span class="tag">${esc(C(x.c))}</span></div><div class="tt">${NM(x.t0, x.te)}</div><div class="ds">${esc(x.d)}</div></button>`; };
const drawLaws = () => { const q = $('lq').value.trim().toLowerCase();
  const list = LW.filter(x => (!lcat || x.c === lcat) && (!q || [x.t0, x.te, x.d0, x.de, x.who0, P[x.p].n0].join(' ').toLowerCase().includes(q)));
  $('lcount').textContent = T(`共 ${list.length} 项`, `${list.length} items`); $('lawList').innerHTML = list.map(lCard).join('') || `<p class="small">${T('没有找到。', 'No matches.')}</p>`; };
$('lcats').onclick = e => { const b = e.target.closest('[data-lc]'); if (!b) return; lcat = b.dataset.lc; drawLCats(); drawLaws(); };
$('lq').addEventListener('input', drawLaws); drawLCats(); drawLaws();

// ===== 大事 =====
let ecat = '';
$('eg').innerHTML = `<option value="">${T('全部阶段', 'All periods')}</option>` + GROUPS.map(g => `<option value="${g.id}">${esc(gN(g))}</option>`).join('');
$('el').innerHTML = `<option value="">${T('全部国别线', 'All country lines')}</option>` + LINES.map(l => `<option value="${l.id}">${esc(lN(l))}</option>`).join('');
const drawCats = () => { $('ecats').innerHTML = ['', ...CATS].map(c => `<button type="button" class="chip${c === ecat ? ' sel' : ''}" data-c="${c}" aria-pressed="${c === ecat}">${c ? esc(C(c)) : T('全部类别', 'All categories')}</button>`).join(''); };
const evCard = e => { const p = P[e.p];
  return `<button type="button" class="ev" style="--c:${pcol(p)}" data-e="${e.i}"><div class="yr">${esc(evYear(e))}<span class="tag">${esc(p.n)}</span><span class="tag">${esc(C(e.c))}</span></div><div class="tt">${NM(e.t0, e.te)}</div><div class="ds">${esc(e.d)}</div></button>`; };
const drawEvents = () => {
  const q = $('eq').value.trim().toLowerCase(), g = $('eg').value, l = $('el').value;
  const list = EV.filter(e => (!ecat || e.c === ecat) && (!g || eraOf(e.s) === g) && (!l || P[e.p].line === l) && (!q || [e.t0, e.te, e.d0, e.de, P[e.p].n0].join(' ').toLowerCase().includes(q)));
  $('ecount').textContent = T(`共 ${list.length} 件`, `${list.length} events`);
  $('evList').innerHTML = list.map(evCard).join('') || `<p class="small">${T('没有找到匹配的事件。', 'No matches.')}</p>`;
};
$('ecats').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; ecat = b.dataset.c; drawCats(); drawEvents(); };
for (const id of ['eq', 'eg', 'el']) $(id).addEventListener('input', drawEvents);
drawCats(); drawEvents();

// ===== 视频 =====
$('videoList').innerHTML = GROUPS.map(g => { const vs = VIDS.filter(v => v.g === g.id); return vs.length ? `<div class="ghead" style="--c:${g.c}">${esc(gN(g))}<span class="small">${vs.length}</span></div><div class="vids">${vs.map(vCard).join('')}</div>` : ''; }).join('')
  + `<p class="small">${T('视频由各频道上传到 YouTube，本页只是嵌入播放；大多是英语，可在播放器里打开自动字幕。在 claude.ai 预览里点视频会改为在新窗口打开 YouTube。', 'Videos are hosted on YouTube by their channels and only embedded here. In the claude.ai preview they open on YouTube instead.')}</p>`;

// ===== 中国与世界 =====
const rChip = r => `<button type="button" class="chip" data-r="${r.i}">${rNM(r)}<span class="small"> ${esc(span(r.s, r.e, r.ap))}</span></button>`;
const pChip = p => `<button type="button" class="chip" data-p="${p.id}" style="border-left:4px solid ${pcol(p)}">${pNM(p)}</button>`;
const eChip = e => `<button type="button" class="chip" data-e="${e.i}">${esc(evYear(e))} ${esc(e.t)}</button>`;
const lChip = x => `<button type="button" class="chip" data-l="${x.i}">${esc(fy(x.y))} ${esc(x.t)}</button>`;
const hChip = h => `<button type="button" class="chip" data-h="${h.i}">${hNM(h)}<span class="small"> ${esc(EN ? C(h.c) : h.c.slice(0, 3))}</span></button>`;
const wChip = w => `<button type="button" class="chip" data-w="${w.i}">${esc(fy(w.s))} ${esc(w.t)}<span class="small"> ${esc(C(w.r))}</span></button>`;
const sChip = s => `<button type="button" class="chip" data-s="${esc(s.id)}">📜 ${esc(N(s.t.zh, s.t.en))}</button>`;
const activeAt = y => POL.filter(p => p.s <= y && (p.e ?? NOW) > y || (p.s === y));
const rulersAt = y => RL.filter(r => r.s != null && r.s <= y && (r.e ?? NOW) >= y && (r.e == null ? true : r.e > y || r.s === y));
const drawYear = () => {
  let y = parseInt($('cy').value, 10); if (!Number.isFinite(y) || y === 0) y = 1; y = Math.max(-15000, Math.min(NOW, y)); $('cy').value = y;
  const ps = activeAt(y), rs = rulersAt(y);
  let h = `<h4>${esc(yearLbl(y))} · ${esc(gN(G[eraOf(y)]))}</h4>`;
  for (const l of LINES) { const lp = ps.filter(p => p.line === l.id); if (!lp.length) continue; const lr = rs.filter(r => P[r.p].line === l.id).slice(0, 6);
    h += `<div class="rowx"><b style="color:${l.c}">${esc(lN(l))}</b><div class="chips">${lp.map(pChip).join('')}${lr.map(rChip).join('')}</div></div>`; }
  const ds = cnDyn(y, y), cr = cnRul(y);
  h += `<div class="rowx"><b style="color:var(--red)">${T('中国', 'China')}</b><div class="chips">${ds.map(d => `<a class="chip" href="${zhw(d.full.replace(/（.*?）/g, ''))}" target="_blank" rel="noopener">${esc(d.n)}</a>`).join('')}${cr.slice(0, 6).map(r => `<a class="chip" href="${zhw(cnShort(r.t))}" target="_blank" rel="noopener">${esc(cnShort(r.t))}<span class="small"> ${esc(span(r.s, r.e))}</span></a>`).join('') || `<span class="small">${T('无确切纪年的君主', 'no dated ruler')}</span>`}</div></div>`;
  const ev = EV.filter(e => Math.abs(e.s - y) <= 5 || (e.e && e.s <= y && e.e >= y)).slice(0, 10), ww = worldNear(y, y, 15).slice(0, 8), ss = ST.filter(s => Math.abs(s.y - y) <= 25);
  if (ev.length) h += `<div class="rowx"><b>${T('南美大事', 'Events')}</b><div class="chips">${ev.map(eChip).join('')}</div></div>`;
  if (ss.length) h += `<div class="rowx"><b>${T('故事', 'Stories')}</b><div class="chips">${ss.map(sChip).join('')}</div></div>`;
  if (ww.length) h += `<div class="rowx"><b>${T('世界', 'World')}</b><div class="chips">${ww.map(wChip).join('')}</div></div>`;
  const mp = nearestMap(y); h += `<div class="rowx"><b>${T('地图', 'Map')}</b><div class="chips"><button type="button" class="chip" data-map="${mp}">${esc(T('看' + mapLabel(mp) + '的南美地图', 'Map of South America, ' + mapLabel(mp)))}</button></div></div>`;
  $('inYear').innerHTML = h;
};
$('cyGo').onclick = drawYear; $('cy').addEventListener('keydown', e => { if (e.key === 'Enter') drawYear(); });
const CENS = []; for (let c = -30; c <= Math.floor((NOW - 1) / 100); c++) if (c !== 0) CENS.push(c);
const ord = n => n + (Math.floor(n / 10) % 10 === 1 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const cenLbl = c => EN ? (c < 0 ? ord(-c) + ' century BC' : ord(c) + ' century') : (c < 0 ? '公元前' + -c + '世纪' : '公元' + c + '世纪');
const drawCenturies = () => {
  $('cenList').innerHTML = CENS.map(c => { const a = c < 0 ? c * 100 : (c - 1) * 100 + 1, b = c < 0 ? c * 100 + 99 : c * 100;
    const ps = POL.filter(p => p.s <= b && (p.e ?? NOW) >= a && !p.period).sort((x, y) => x.line.localeCompare(y.line)), ev = EV.filter(e => e.s >= a && e.s <= b), ds = cnDyn(a, b), ww = WD.filter(w => w.s >= a && w.s <= b);
    if (!ev.length && !ww.length && c < -12) return '';
    return `<div class="cen"><h4>${esc(cenLbl(c))}<span class="small">（${esc(span(a, b))}）</span></h4>
<div class="rowx"><b>${T('南美', 'South America')}</b><div class="chips">${ps.slice(0, 18).map(pChip).join('')}${ps.length > 18 ? `<span class="small">${T('等' + ps.length + '个政权', ps.length + ' states in all')}</span>` : ''}</div></div>
${ev.length ? `<div class="rowx"><b>${T('大事', 'Events')}</b><div class="chips">${ev.slice(0, 8).map(eChip).join('')}${ev.length > 8 ? `<span class="small">${T('另有' + (ev.length - 8) + '件，见“大事”', '+' + (ev.length - 8) + ' more under Events')}</span>` : ''}</div></div>` : ''}
<div class="rowx"><b>${T('中国', 'China')}</b><div class="chips">${ds.map(d => `<a class="chip" href="${zhw(d.full.replace(/（.*?）/g, ''))}" target="_blank" rel="noopener">${esc(d.n)}<span class="small"> ${esc(span(d.s, d.e))}</span></a>`).join('') || '<span class="small">—</span>'}</div></div>
${ww.length ? `<div class="rowx"><b>${T('世界', 'World')}</b><div class="chips">${ww.map(wChip).join('')}</div></div>` : ''}</div>`; }).join('');
};
drawCenturies();

// ===== 图表 =====
const bars = (el, rows, max) => { max = max || Math.max(...rows.map(r => r.v));
  $(el).innerHTML = rows.map(r => `<button type="button" class="brow" style="--c:${r.c}" ${r.a || ''}><span class="lb">${esc(r.l)}</span><span class="tr"><span class="fl" style="display:block;width:${Math.max(1.5, r.v / max * 100).toFixed(1)}%"></span></span><span class="v">${esc(r.t ?? r.v)}</span></button>`).join(''); };
bars('c1', POL.filter(p => !p.period).sort((a, b) => pYears(b) - pYears(a)).slice(0, 25).map(p => ({l: p.n, v: pYears(p), t: (p.ap ? '~' : '') + pYears(p), c: pcol(p), a: `data-p="${p.id}"`})));
const topR = RL.filter(r => reign(r) != null && !r.ap && r.s > -800).sort((a, b) => reign(b) - reign(a)).slice(0, 20);
bars('c2', topR.map(r => ({l: short(r), v: reign(r), c: pcol(P[r.p]), a: `data-r="${r.i}"`})));
bars('c3', LINES.map(l => ({l: lN(l), v: RL.filter(r => P[r.p].line === l.id).length, c: l.c})).sort((a, b) => b.v - a.v));
bars('c5', GROUPS.map(g => ({l: gN(g), v: EV.filter(e => eraOf(e.s) === g.id).length, c: g.c})));
const PAL = ['#1e3a8a', '#b8281f', '#2f6f6a', '#b7791f', '#6b4c9a', '#c2410c', '#0e7490', '#4d7c0f', '#44403c', '#be123c'];
bars('c6', CATS.map((c, i) => ({l: C(c), v: EV.filter(e => e.c === c).length, c: PAL[i]})));
bars('c7', HCATS.map((c, i) => ({l: EN ? C(c) : c.replace('与大臣', '').replace('与改革者', ''), v: PE.filter(h => h.c === c).length, c: PAL[i]})));
const cenRows = []; { const bc = EV.filter(e => e.s < -500).length; cenRows.push({l: T('前6世纪以前', 'Before 6th c. BC'), v: bc, c: G.early.c});
  for (let c = -5; c <= Math.floor((NOW - 1) / 100) + 1; c++) { if (!c) continue; const a = c < 0 ? c * 100 : (c - 1) * 100 + 1, b = c < 0 ? c * 100 + 99 : c * 100; cenRows.push({l: EN ? (c < 0 ? ord(-c) + ' c. BC' : ord(c) + ' c.') : (c < 0 ? '前' + -c + '世纪' : c + '世纪'), v: EV.filter(e => e.s >= a && e.s <= b).length, c: G[eraOf(a)].c}); } }
bars('c8', cenRows);
bars('c9', LCATS.map((c, i) => ({l: C(c), v: LW.filter(x => x.c === c).length, c: PAL[i]})));
$('ptable').tBodies[0].innerHTML = POL.map(p => `<tr><td class="name"><button type="button" data-p="${p.id}">${esc(p.full)}</button></td><td>${esc(lN(LN[p.line]))}</td><td>${esc(span(p.s, p.e, p.ap))}</td><td>${approxN(p.ap, pYears(p))}</td><td>${byPol(p.id).length}</td><td>${esc(p.cap)}</td><td>${esc(p.f)}</td><td>${esc(p.l)}</td></tr>`).join('');

// ===== 资料 =====
const SRC = [
  [T('维基百科：南美洲历史', 'Wikipedia (zh): History of South America'), zhw('南美洲历史')],
  ['Wikipedia: History of South America', 'https://en.wikipedia.org/wiki/History_of_South_America'],
  [T('英文维基：按年份查各国元首', 'Wikipedia: List of state leaders by year'), enw('List of state leaders by year')],
  ['Britannica: South America', 'https://www.britannica.com/place/South-America'],
  ['World History Encyclopedia: Inca', 'https://www.worldhistory.org/Inca_Civilization/'],
  [T('联合国教科文组织世界遗产名录', 'UNESCO World Heritage List'), 'https://whc.unesco.org/en/list/'],
  [T('乔治城大学美洲政治数据库', 'Political Database of the Americas (Georgetown)'), 'https://pdba.georgetown.edu/'],
  [T('历史地图数据 historical-basemaps（André Ourednik，GPL-3.0）', 'Map data: historical-basemaps (André Ourednik, GPL-3.0)'), 'https://github.com/aourednik/historical-basemaps'],
  [T('今日国界：Natural Earth（公共领域）', 'Today\'s borders: Natural Earth (public domain)'), 'https://www.naturalearthdata.com/'],
  [T('维基百科与维基共享资源（页内阅读的文字与图片，CC BY-SA）', 'Wikipedia and Wikimedia Commons (in-page text and pictures, CC BY-SA)'), 'https://www.wikipedia.org/']
];
const srcRows = [
  ['国家、政权与时期', 'States, polities and periods', POL.length, '14条国别线，从最早居民到今天', '14 lines, from the first people to today'],
  ['君主、总督与总统', 'Rulers, governors and presidents', RL.length, '印加君主与独立后的总统大多收录；短暂代理人、总督只收代表人物', 'Most Inca rulers and presidents since independence; short interims and colonial governors are representative only'],
  ['历史名人', 'Famous people', PE.length, '政治、文学、艺术、科学、体育等', 'Politics, letters, art, science, sport and more'],
  ['大事与法律改革', 'Events, laws and reforms', EV.length + LW.length, '', ''],
  ['故事 / 关系图 / 视频', 'Stories / relationship maps / videos', `${ST.length} / ${REL.length} / ${VIDS.length}`, '视频链接与标题来自网页搜索，没有逐个看过', 'Video links and titles come from web search; not watched'],
  ['世界大事 / 古今地名 / 地图', 'World events / places / maps', `${WD.length} / ${PLC.length} / ${MAPS.length}`, '地图从前1000年到2010年', 'Maps from 1000 BC to 2010']];
const srcTable = `<div class="scroll"><table><thead><tr><th>${T('内容', 'Content')}</th><th>${T('数量', 'Count')}</th><th>${T('说明', 'Notes')}</th></tr></thead><tbody>${srcRows.map(r => `<tr><td>${esc(T(r[0], r[1]))}</td><td>${r[2]}</td><td>${esc(T(r[3], r[4]))}</td></tr>`).join('')}</tbody></table></div>`;
const srcList = `<ul class="srcs">${SRC.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul>`;
$('srcBody').innerHTML = EN ? `<h3>What this page covers</h3>${srcTable}
<div class="note"><b>How it was checked:</b> recent events (2025–26) were checked against news reports on 27 December 2026. Older dates, figures, office terms, biographies, stories and place names follow standard accounts and were not each checked against a source. Early dates are approximate.</div>
<h3>Wikipedia, pictures, videos and maps</h3><ul><li>Pictures and article text load live from Wikipedia and Wikimedia Commons and videos come from YouTube. They work on the page's own website, not in the claude.ai preview.</li><li>Historical borders are approximate and are not a position on any territorial dispute. Falklands, Essequibo and other disputed areas are drawn as in the source data.</li></ul>
<h3>Source links</h3>${srcList}` : `<h3>本页收录范围</h3>${srcTable}
<div class="note"><b>核对情况：</b>2025—2026年的时事在2026年12月27日对照过新闻报道。更早的年代、数字、任期、人物简介、故事和地名依据通行历史知识整理，没有逐条与来源核对。上古年代多为约数。</div>
<h3>维基百科、图片、视频与地图</h3><ul><li>弹窗里的图片和“在这里阅读维基百科”实时取自维基百科和维基共享资源；视频来自 YouTube。要在本页自己的网站（GitHub 网页版）上打开才有，claude.ai 的预览会挡住。</li><li>历史疆域只是大致范围，不代表对任何领土争端的立场；福克兰、埃塞奎博等争议地区按数据来源绘制。</li></ul>
<h3>资料链接（点开阅读原文）</h3>${srcList}`;

// ===== 地图 =====
const nearestMap = y => MAPS.reduce((a, b) => Math.abs(b - y) < Math.abs(a - y) ? b : a);
const mapForPol = p => { const e = p.e ?? NOW, inR = MAPS.filter(m => m >= p.s && m <= e); if (!inR.length) return nearestMap((p.s + e) / 2); const mid = (p.s + Math.min(e, NOW)) / 2; return inR.reduce((a, b) => Math.abs(b - mid) < Math.abs(a - mid) ? b : a); };
const MAPPOL = {"Chavin": ["chavin"], "Chinchoros": ["chinch"], "Chorrera": ["valdivia"], "El Paraiso": ["caral"], "Moche": ["moche"], "Nazca": ["nazca"], "Huari Empire": ["wari"], "Tiahuanaco Empire": ["tiwanaku"], "Chimú Empire": ["chimu"], "Chimú": ["chimu"], "Muisca": ["muisca"], "Inca Empire": ["inca"], "Arawaks": ["amazon"], "Amazon hunter-gatherers": ["paleo", "amazon"], "Andean hunter-gatherers": ["paleo"], "Savanna hunter-gatherers": ["paleo"], "Manioc farmers": ["guarani"], "Tupinambá": ["guarani"], "Wallmapu (Mapuche)": ["mapuche"], "Mapuche": ["mapuche"], "Viceroyalty of Peru": ["vperu"], "Viceroyalty of New Granada": ["ngran"], "Viceroyalty of the Río de la Plata": ["rplata"], "Viceroyalty of Brazil": ["brcol"], "Portuguese Brazil": ["brcol"], "Dutch Brazil": ["brcol"], "Surinam": ["dutchg"], "Dutch Guiana": ["dutchg"], "Essequibo": ["britg", "dutchg"], "British Guiana": ["britg"], "French Guiana": ["guiana_f"], "Guiana": ["guiana_f", "britg"], "United Provinces of the Río de la Plata": ["arind"], "Kingdom of Brazil": ["bremp"], "Brazil": ["brrep1", "vargas", "br46", "brmil", "brnew"], "Argentina": ["arind", "arcons", "arrad", "peron", "arinst", "ardem"], "Chile": ["clind", "clcons", "clparl", "clpres", "pinochet", "cldem"], "Peru": ["peind", "perep", "pemil", "pedem", "pe21"], "Bolivia": ["bo19", "bo20", "bonr", "bodem", "mas"], "Ecuador": ["ec19", "eclib", "ec20", "ecdem"], "Colombia": ["grcol", "co19", "coreg", "co20", "cofn", "co91"], "Venezuela": ["ve1", "ve19", "gomez", "ve20", "ve58", "chavez"], "Paraguay": ["francia", "lopez", "py20", "stroessner", "pydem"], "Uruguay": ["artigas", "uy19", "batlle", "uymil", "uydem"], "Guyana": ["britg", "guyana"], "Suriname": ["dutchg", "suriname"]};
const polOf = (en, y) => { const c = MAPPOL[en]; if (!c) return null; const a = c.map(id => P[id]).filter(Boolean);
  return (a.find(p => p.s <= y && (p.e ?? NOW) >= y) || a.reduce((b, p) => Math.min(Math.abs(p.s - y), Math.abs((p.e ?? NOW) - y)) < Math.min(Math.abs(b.s - y), Math.abs((b.e ?? NOW) - y)) ? p : b, a[0]))?.id || null; };
const MPAL = ['#f4c7a1','#b9d7a8','#a9c8e8','#e8b4c8','#f1dd9b','#c7b8e6','#a8dcd1','#f2b8a2','#cfe3a3','#b8c6e8','#e6c39b','#d7b4e0','#9fd3e0','#f0c9d6','#d9d29b'];
const MPALd = ['#8a5a3a','#4f7a45','#3f6488','#874a63','#8a7a3a','#5e5089','#3d7d72','#8a4c3a','#677d3d','#4d5c8a','#856a3f','#76507f','#3a7a88','#8a5a6a','#7a7340'];
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const mapName = en => EN ? (en || 'Unnamed') : BI ? ((MN[en] || en || '未命名区域') + (MN[en] && en ? ' ' + en : '')) : (MN[en] || en || '未命名区域');
const mapLabel = y => y === 2010 ? T('今天（2010年数据）', 'today (2010 data)') : yearLbl(y);
let mYear = 1815, mFocus = null;
const loaded = {};
const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
$('mYears').innerHTML = MAPS.map(y => `<button type="button" class="chip" data-my="${y}">${y === 2010 ? T('今天', 'Today') : esc(fy(y))}</button>`).join('');
const fileOf = y => 'maps/m' + (y < 0 ? 'bc' + -y : y) + '.js';
const loadEcharts = async () => { if (!window.echarts) await loadScript('lib/echarts.min.js'); };
async function initMap() {
  try { await loadEcharts(); if (!window.MODERN_LINES) await loadScript('maps/modern-lines.js'); } catch (e) { $('mapMsg').textContent = T('地图程序载入失败，请刷新页面再试。', 'The map failed to load; please refresh.'); return; }
  if (!chart) { chart = echarts.init($('map'), null, {renderer: 'canvas'}); new ResizeObserver(() => chart && chart.resize()).observe($('map'));
    chart.on('click', ev => { if (ev.componentSubType === 'scatter' && ev.data && ev.data.pl != null) { open('pl', ev.data.pl); return; }
      if (ev.componentType === 'geo' || ev.seriesType === 'map') { const nm = ev.name; const f = (window.EUMAP[mYear]?.features || []).find(x => x.properties.name === nm); if (!f) return; const pid = polOf(f.properties.en, mYear); if (pid) open('p', pid); } }); }
  await setMap(mYear);
}
async function setMap(y) {
  mYear = y; $('mYear').innerHTML = `${esc(mapLabel(y))}<small>${esc(gN(G[eraOf(y === 2010 ? NOW : y)]))}</small>`;
  for (const c of $('mYears').children) { const on = +c.dataset.my === y; c.classList.toggle('sel', on); if (on && $('v-map').classList.contains('on')) c.scrollIntoView({block: 'nearest', inline: 'center'}); }
  const k = MAPS.indexOf(y); $('mPrev').disabled = k <= 0; $('mNext').disabled = k >= MAPS.length - 1;
  if (!window.echarts) return;
  if (!loaded[y]) { $('mapMsg').style.display = 'flex'; $('mapMsg').textContent = T('地图载入中…', 'Loading map…'); try { await loadScript(fileOf(y)); loaded[y] = 1; } catch (e) { $('mapMsg').textContent = T('这一年的地图载入失败。', 'This map failed to load.'); return; } }
  if (mYear !== y) return;
  $('mapMsg').style.display = 'none';
  drawMap(); drawMapInfo();
}
function drawMap() {
  const y = mYear, gj = window.EUMAP && window.EUMAP[y]; if (!gj || !chart) return;
  const dark = document.documentElement.classList.contains('dark'), pal = dark ? MPALd : MPAL, ink = dark ? '#f1ece3' : '#1c1a17';
  echarts.registerMap('eu' + y, gj);
  const fp = mFocus ? P[mFocus] : null;
  const regions = gj.features.map(f => { const pr = f.properties, pid = polOf(pr.en, y), hit = fp && pid === fp.id;
    const col = !pr.en ? (dark ? '#2a2a2a' : '#e6e3dc') : hit ? pcol(fp) : pid ? pal[hash(pid) % pal.length] : pal[hash(pr.sub || pr.en) % pal.length];
    return {name: pr.name, itemStyle: {areaColor: col, opacity: fp && !hit ? .45 : 1}, emphasis: {itemStyle: {areaColor: dark ? '#e0a64a' : '#ffd166'}}}; });
  const labels = $('tLabels').checked ? gj.features.filter(f => f.properties.en && f.properties.ar > 25 && f.properties.lx != null).sort((a, b) => b.properties.ar - a.properties.ar).slice(0, innerWidth < 600 ? 24 : 45).map(f => ({name: EN ? f.properties.en : (MN[f.properties.en] || f.properties.en), value: [f.properties.lx, f.properties.ly], ar: f.properties.ar})) : [];
  const places = $('tPlaces').checked ? PLC.map(p => ({name: EN ? (p.a === p.m ? p.a : p.a + ' (now ' + p.m + ')') : (p.a0 === p.m0 ? p.a0 : p.a0 + '（今' + p.m0 + '）'), value: [p.lon, p.lat], pl: p.i, hit: fp && p.ps.includes(fp.id)})) : [];
  const series = [
    {type: 'map', map: 'eu' + y, geoIndex: 0, data: []},
    {type: 'lines', coordinateSystem: 'geo', polyline: true, silent: true, data: $('tModern').checked ? MODERN_LINES.map(c => ({coords: c})) : [], lineStyle: {color: dark ? '#cbd5e1' : '#334155', width: 1, type: 'dashed', opacity: .7}, z: 3},
    {type: 'scatter', coordinateSystem: 'geo', data: labels, symbolSize: 1, itemStyle: {color: 'transparent'}, labelLayout: {hideOverlap: true}, silent: true, z: 4, label: {show: true, formatter: p => p.name, color: ink, fontSize: 11, fontWeight: 600, textBorderColor: dark ? '#111' : '#fff', textBorderWidth: 3}},
    {type: 'scatter', coordinateSystem: 'geo', data: places, z: 5, symbolSize: 6, itemStyle: {color: p => p.data.hit ? '#b8281f' : (dark ? '#e0e7ff' : '#1e3a8a'), borderColor: dark ? '#111' : '#fff', borderWidth: 1},
      label: {show: false, formatter: p => p.name, position: 'right', fontSize: 10, color: ink, textBorderColor: dark ? '#111' : '#fff', textBorderWidth: 2}, emphasis: {label: {show: true}}}
  ];
  chart.setOption({
    backgroundColor: 'transparent', animation: false,
    tooltip: {trigger: 'item', confine: true, formatter: p => { if (p.seriesType === 'scatter' && p.data && p.data.pl != null) { const x = PLC[p.data.pl]; return `<b>${esc(x.a)}</b> ${esc(x.ao)}<br>${T('今：', 'Now: ')}${esc(x.m)}（${esc(x.c)}）<br><span style="color:#888">${T('点一下看详情', 'Tap for details')}</span>`; }
      const f = gj.features.find(x => x.properties.name === p.name); if (!f) return ''; const pr = f.properties, pid = polOf(pr.en, y);
      return `<b>${esc(mapName(pr.en))}</b>${pr.en && !EN && !BI ? '<br>' + esc(pr.en) : ''}${pr.sub && pr.sub !== pr.en ? '<br>' + T('属：', 'Under: ') + esc(mapName(pr.sub)) : ''}${pid ? '<br><span style="color:#888">' + T('点一下看「' + esc(P[pid].n) + '」', 'Tap for ' + esc(P[pid].n)) + '</span>' : ''}`; }},
    geo: {map: 'eu' + y, roam: true, aspectScale: .95, center: [-58, -21], zoom: 1.08, scaleLimit: {min: .8, max: 12}, regions, label: {show: false}, itemStyle: {borderColor: dark ? '#0b0b0b' : '#ffffff', borderWidth: .6}, emphasis: {label: {show: false}}},
    series
  }, true);
}
function drawMapInfo() {
  const y = mYear, yy = y === 2010 ? NOW : y, gj = window.EUMAP[y];
  const feats = gj.features.filter(f => f.properties.en).sort((a, b) => b.properties.ar - a.properties.ar).slice(0, 30);
  const ps = activeAt(yy).filter(p => !p.period), ra = rulersAt(yy), rs = ra.filter(r => !isMod(r) || !ra.some(x => x.p === r.p && !isMod(x))).slice(0, 24);
  $('mapInfo').innerHTML = `${mFocus ? `<div class="note">${T('正在突出显示：', 'Highlighting: ')}<b>${esc(P[mFocus].n)}</b>（${esc(span(P[mFocus].s, P[mFocus].e, P[mFocus].ap))}）　<button type="button" class="chip" id="mUnfocus">${T('取消突出', 'Clear')}</button></div>` : ''}
<h3>${T('图上的主要国家与地区', 'Main states and regions on the map')}</h3><div class="mlegend">${feats.map(f => { const pid = polOf(f.properties.en, y); return `<button type="button" class="chip" ${pid ? `data-p="${pid}"` : 'disabled'}>${esc(mapName(f.properties.en))}${pid || EN || BI || !MN[f.properties.en] ? '' : `<span class="small"> ${esc(f.properties.en)}</span>`}</button>`; }).join('')}</div>
<h3>${T(mapLabel(y) + '前后的南美政权', 'South American states around ' + mapLabel(y))}</h3><div class="chips">${ps.map(pChip).join('')}</div>
${rs.length ? `<h3>${T('当时在位的君主（部分）', 'Rulers at the time (selection)')}</h3><div class="chips">${rs.map(rChip).join('')}</div>` : ''}
${cnLine(yy, yy)}
<p class="small">${T('地图数据：historical-basemaps（André Ourednik，GPL-3.0），已裁剪简化；古代边界为近似范围。灰色虚线为今天的国界。', 'Map data: historical-basemaps (André Ourednik, GPL-3.0), clipped and simplified; ancient borders are approximate. Grey dashed lines are today\'s borders.')}</p>`;
  const u = $('mUnfocus'); if (u) u.onclick = () => { mFocus = null; drawMap(); drawMapInfo(); };
}
$('mYears').onclick = e => { const b = e.target.closest('[data-my]'); if (b) setMap(+b.dataset.my); };
$('mPrev').onclick = () => { const k = MAPS.indexOf(mYear); if (k > 0) setMap(MAPS[k - 1]); };
$('mNext').onclick = () => { const k = MAPS.indexOf(mYear); if (k < MAPS.length - 1) setMap(MAPS[k + 1]); };
for (const id of ['tModern', 'tPlaces', 'tLabels']) $(id).addEventListener('input', drawMap);
const showMap = (y, focus, place) => { mYear = y; mFocus = focus || null; goTab('map'); setTimeout(async () => { await setMap(y); if (place != null && chart) { const p = PLC[place]; chart.setOption({geo: {center: [p.lon, p.lat], zoom: 5}}); } }, 30); };
setMap(mYear);

// ===== 关系图 =====
let relCur = REL[0]?.id || null;
$('relList').innerHTML = REL.map(g => `<button type="button" class="chip" data-rel="${esc(g.id)}">${NM(g.t.zh, g.t.en)}</button>`).join('');
const nodeTarget = n => { if (n.k === 'r') { const rs = RBYNAME[n.n]; if (rs) return ['r', rs[0].i]; } if (n.k === 'h' && HBYNAME[n.n]) return ['h', HBYNAME[n.n].i]; return ['wk', n]; };
const relDraw = () => { const g = REL.find(x => x.id === relCur); if (!g) return;
  for (const c of $('relList').children) { const on = c.dataset.rel === relCur; c.classList.toggle('sel', on); c.setAttribute('aria-pressed', on); }
  $('relDesc').textContent = TX(g.d?.zh, g.d?.en);
  $('relNodes').innerHTML = `<h3>${T('图中人物', 'People in this map')}</h3><div class="chips">${g.nodes.map(n => { const [t, v] = nodeTarget(n); return t === 'wk' ? `<button type="button" class="chip" data-wk="${EN ? 'en' : 'zh'}" data-wq="${esc(EN ? n.en : n.n)}" data-wq2="${esc(EN ? n.n : n.en)}">${NM(n.n, n.en)}</button>` : `<button type="button" class="chip" data-${t}="${v}">${NM(n.n, n.en)}</button>`; }).join('')}</div>
<h3>${T('关系一览', 'Relationships')}</h3><ul>${g.links.map(l => `<li>${esc(N(g.nodes[l[0]].n, g.nodes[l[0]].en))} → ${esc(N(g.nodes[l[1]].n, g.nodes[l[1]].en))}：${esc(TX(l[2].zh, l[2].en))}</li>`).join('')}</ul>`;
  drawGraph(); };
async function initGraph() { if (!REL.length) { $('graphMsg').textContent = T('暂无关系图。', 'No maps yet.'); return; }
  try { await loadEcharts(); } catch (e) { $('graphMsg').textContent = T('图表程序载入失败。', 'Chart library failed to load.'); return; }
  if (!gchart) { gchart = echarts.init($('graph'), null, {renderer: 'canvas'}); new ResizeObserver(() => gchart && gchart.resize()).observe($('graph'));
    gchart.on('click', ev => { if (ev.dataType !== 'node') return; const g = REL.find(x => x.id === relCur); const n = g.nodes[ev.data.idx]; const [t, v] = nodeTarget(n); if (t === 'wk') openWiki(EN ? 'en' : 'zh', EN ? n.en : n.n, EN ? n.n : n.en); else open(t, v); }); }
  $('graphMsg').style.display = 'none'; relDraw(); }
function drawGraph() { const g = REL.find(x => x.id === relCur); if (!g || !gchart) return;
  const dark = document.documentElement.classList.contains('dark'), ink = dark ? '#f1ece3' : '#1c1a17';
  const cats = [...new Set(g.nodes.map(n => n.g || ''))];
  const PALG = ['#1e3a8a', '#b8281f', '#2f6f6a', '#b7791f', '#6b4c9a', '#c2410c', '#0e7490', '#4d7c0f', '#be123c', '#44403c'];
  const deg = g.nodes.map((_, i) => g.links.filter(l => l[0] === i || l[1] === i).length);
  gchart.setOption({backgroundColor: 'transparent', animationDuration: 600, color: PALG,
    tooltip: {confine: true, formatter: p => p.dataType === 'edge' ? esc(p.data.lbl) : `<b>${esc(p.data.name)}</b>${p.data.cat ? '<br>' + esc(p.data.cat) : ''}`},
    legend: {data: cats.filter(Boolean), bottom: 4, textStyle: {color: ink, fontSize: 11}, type: 'scroll'},
    series: [{type: 'graph', layout: 'force', roam: true, draggable: true, force: {repulsion: 260, edgeLength: [70, 140], gravity: .08},
      categories: cats.map(c => ({name: c})),
      data: g.nodes.map((n, i) => ({name: N(n.n, n.en), idx: i, cat: n.g, category: cats.indexOf(n.g || ''), symbolSize: 18 + Math.min(18, deg[i] * 3), symbol: n.k === 'x' ? 'roundRect' : 'circle'})),
      links: g.links.map(l => ({source: l[0], target: l[1], lbl: TX(l[2].zh, l[2].en), label: {show: g.links.length < 28, formatter: () => TX(l[2].zh, l[2].en), fontSize: 10, color: dark ? '#b3aa9c' : '#5c564e'}})),
      edgeSymbol: ['none', 'arrow'], edgeSymbolSize: 7,
      label: {show: true, position: 'right', color: ink, fontSize: 12, textBorderColor: dark ? '#111' : '#fff', textBorderWidth: 2},
      lineStyle: {color: 'source', opacity: .55, width: 1.4, curveness: .12},
      emphasis: {focus: 'adjacency', lineStyle: {width: 3}}}]}, true); }
$('relList').onclick = e => { const b = e.target.closest('[data-rel]'); if (!b) return; relCur = b.dataset.rel; relDraw(); };

// ===== 弹窗 =====
const hist = [];
const modal = $('modal'), body = $('mbody');
const setHead = (title, c) => { $('mttl').textContent = title; $('shead').style.borderTopColor = c; $('mBack').style.visibility = hist.length < 2 ? 'hidden' : 'visible'; };
const mapBtn = (y, focus, txt) => `<button type="button" class="chip" data-map="${y}" ${focus ? `data-mf="${focus}"` : ''}>🗺 ${esc(txt || T('看' + mapLabel(y) + '的地图', 'Map: ' + mapLabel(y)))}</button>`;
const sect = (t, arr, f, max = 40) => arr.length ? `<h3>${t}（${arr.length}）</h3><div class="chips">${arr.slice(0, max).map(f).join('')}${arr.length > max ? `<span class="small">${T('另有' + (arr.length - max) + '项', '+' + (arr.length - max) + ' more')}</span>` : ''}</div>` : '';
const storiesFor = (pid, extra) => ST.filter(s => (pid && (s.p || []).includes(pid)) || (extra && extra(s)));
const relBtns = rels => rels.length ? `<h3>${T('人物关系图', 'Relationship maps')}</h3><div class="chips">${rels.map(g => `<button type="button" class="chip" data-relgo="${esc(g.id)}">🕸 ${NM(g.t.zh, g.t.en)}</button>`).join('')}</div>` : '';
const render = ([type, id]) => {
  if (type === 'wiki') { renderWiki(id[0], id[1], id[2]); return; }
  if (type === 'p') {
    const p = P[id], rs = byPol(id), es = EV.filter(e => e.p === id), hs = PE.filter(h => h.p === id), ls = LW.filter(x => x.p === id), pls = PLC.filter(x => x.ps.includes(id)), ss = storiesFor(id);
    const sib = POL.filter(x => x.line === p.line), k = sib.indexOf(p), pv = sib[k - 1], nx = sib[k + 1], my = mapForPol(p);
    setHead(p.full, pcol(p));
    body.innerHTML = `<h2>${NM(p.full0 || p.n0, p.ex.full || p.en)}</h2><div class="sub">${esc(lN(LN[p.line]))} · ${esc(span(p.s, p.e, p.ap))}（${approxN(p.ap, pYears(p))}）${!EN && p.en ? ' · ' + esc(p.en) : ''}</div>
${picDiv(p.q || p.n0, p.en)}
<div class="facts"><div class="w"><span>${T('都城 / 中心', 'Capital / centre')}</span>${esc(p.cap)}</div><div><span>${p.period ? T('起点', 'Start') : T('开国 / 首任', 'First ruler')}</span>${esc(p.f)}</div><div><span>${p.e == null ? T('现任', 'Current') : T('末代 / 末任', 'Last ruler')}</span>${esc(p.l)}</div><div class="w"><span>${T('今天大致对应', 'Today roughly')}</span>${esc(p.modern)}</div><div><span>${T('存续', 'Lasted')}</span>${approxN(p.ap, pYears(p))}</div><div><span>${T('历史阶段', 'Period')}</span>${esc(gN(G[polEra(p)]))}</div></div>
<div class="chips">${mapBtn(my, id, T('在' + mapLabel(my) + '地图上看疆域', 'See its territory: ' + mapLabel(my)))}</div>
<p>${esc(p.d)}</p>${p.h ? `<h3>${T('要点', 'Key points')}</h3><ul>${p.h.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
${sect(T('故事', 'Stories'), ss, sChip)}
${sect(rs.length && rs.every(isMod) ? T('领导人', 'Leaders') : rs.some(isMod) ? T('君主与领导人', 'Rulers and leaders') : T('君主', 'Rulers'), rs, rChip, 120)}
${sect(T('名人', 'People'), hs, hChip)}${sect(T('法律与改革', 'Laws and reforms'), ls, lChip)}${sect(T('大事', 'Events'), es, eChip)}
${pls.length ? `<h3>${T('相关地点', 'Places')}（${pls.length}）</h3><div class="chips">${pls.map(x => `<button type="button" class="chip" data-pl="${x.i}">${esc(x.a)}<span class="small"> ${T('今', 'now ')}${esc(x.m)}</span></button>`).join('')}</div>` : ''}
${vidSect(vidsFor(id))}
${cnLine(p.s, p.e ?? NOW)}
${links(p.q || p.n0, p.en)}<div class="nav2"><button type="button" data-p="${pv ? pv.id : ''}" ${pv ? '' : 'disabled'}>‹ ${esc(pv?.n || '')}</button><button type="button" data-p="${nx ? nx.id : ''}" ${nx ? '' : 'disabled'}>${esc(nx?.n || '')} ›</button></div>`;
  } else if (type === 'r') {
    const r = RL[id], p = P[r.p], sib = byPol(r.p), k = sib.indexOf(r), pv = sib[k - 1], nx = sib[k + 1];
    const a = r.s ?? p.s, b = r.e ?? (r.s != null ? NOW : p.e);
    const es = r.s != null ? EV.filter(e => e.s >= a && e.s <= (b ?? NOW) && (e.p === r.p || P[e.p].line === p.line)) : EV.filter(e => e.p === r.p);
    const ls = r.s != null ? LW.filter(x => x.y >= a && x.y <= (b ?? NOW) && (x.p === r.p || P[x.p].line === p.line)) : [];
    const hs = r.s != null ? PE.filter(h => P[h.p].line === p.line && h.b != null && h.b + 20 <= (b ?? NOW) && (h.d ?? NOW) >= a) : [];
    const same = r.s != null ? RL.filter(x => x !== r && x.p !== r.p && x.s != null && !isMod(x) === !isMod(r) && x.s <= a + 3 && (x.e ?? NOW) >= a && P[x.p].line !== p.line).slice(0, 14) : [];
    const ss = storiesFor(null, s => (s.rel?.r || []).includes(r.t0));
    const rels = REL.filter(g => g.nodes.some(n => n.k === 'r' && n.n === r.t0));
    const enq = hasLatin(r.o) ? r.o : r.te;
    setHead(r.t, pcol(p));
    body.innerHTML = `<h2>${rNM(r)}</h2><div class="sub">${esc(r.o)} · <button type="button" class="chip" data-p="${p.id}">${pNM(p)}</button></div>
${picDiv(r.q, r.te || enq)}
<div class="facts"><div><span>${isMod(r) ? T('任期', 'Term') : T('在位', 'Reign')}</span>${esc(span(r.s, r.e, r.ap))}</div><div><span>${T('时长', 'Length')}</span>${esc(reignTxt(r) || T('不详', 'unknown'))}</div><div class="w"><span>${isMod(r) ? T('职务', 'Office') : T('王朝 / 家族', 'Dynasty / house')}</span>${esc(r.h || '—')}</div><div><span>${T('本政权第几位', 'Order')}</span>${EN ? `No. ${k + 1} of ${sib.length}` : `第${k + 1}位（共${sib.length}位）`}</div><div><span>${T('历史阶段', 'Period')}</span>${esc(gN(G[eraOf(a)]))}</div></div>
<p>${esc(r.note)}</p>
${sect(T('故事', 'Stories'), ss, sChip)}${relBtns(rels)}
${sect(T('任内的大事', 'Events in office'), es, eChip, 16)}${sect(T('任内的法律与改革', 'Laws and reforms'), ls, lChip, 12)}${sect(T('同时代的本国名人', 'Contemporaries'), hs, hChip, 16)}${sect(isMod(r) ? T('同时期南美其他国家的领导人', 'Other South American leaders at the time') : T('同时期南美其他地方的统治者', 'Other South American rulers at the time'), same, rChip, 14)}
${r.s != null ? cnLine(r.s, r.e ?? NOW) : ''}
${r.s != null ? `<div class="chips">${mapBtn(nearestMap(r.s), r.p)}</div>` : ''}
${links(r.q, enq)}<div class="nav2"><button type="button" data-r="${pv ? pv.i : ''}" ${pv ? '' : 'disabled'}>‹ ${T('前任', 'Previous')}${pv ? '：' + esc(short(pv)) : ''}</button><button type="button" data-r="${nx ? nx.i : ''}" ${nx ? '' : 'disabled'}>${T('继任', 'Next')}${nx ? '：' + esc(short(nx)) : ''} ›</button></div>`;
  } else if (type === 'h') {
    const h = PE[id], p = P[h.p], a = h.b ?? (h.d != null ? h.d - 60 : p.s), b = h.d ?? (h.b != null ? Math.min(NOW, h.b + 80) : p.e);
    const rs = RL.filter(r => r.p === h.p && r.s != null && r.s <= b && (r.e ?? NOW) >= a + 15);
    const hs = PE.filter(x => x !== h && x.b != null && h.b != null && Math.abs(x.b - h.b) <= 25 && (x.c === h.c || x.p === h.p)).slice(0, 14);
    const ls = LW.filter(x => x.who0 && x.who0.includes(h.n0));
    const ss = storiesFor(null, s => (s.rel?.h || []).includes(h.n0));
    const rels = REL.filter(g => g.nodes.some(n => n.k === 'h' && n.n === h.n0));
    setHead(h.n, pcol(p));
    body.innerHTML = `<h2>${hNM(h)}</h2><div class="sub">${esc(h.o)} · ${esc(C(h.c))} · <button type="button" class="chip" data-p="${p.id}">${pNM(p)}</button></div>
${picDiv(h.q, h.ne)}
<div class="facts"><div><span>${T('生卒', 'Lived')}</span>${esc(life(h))}</div><div><span>${T('享年', 'Age')}</span>${h.b != null && h.d != null ? T(yrs(h.b, h.d) + '岁左右', 'about ' + yrs(h.b, h.d)) : '—'}</div><div><span>${T('类别', 'Category')}</span>${esc(C(h.c))}</div><div><span>${T('历史阶段', 'Period')}</span>${esc(gN(G[eraOf(a + 30)]))}</div></div>
<p>${esc(h.note)}</p>
${sect(T('故事', 'Stories'), ss, sChip)}${relBtns(rels)}
${sect(T('主导的法律与改革', 'Laws and reforms led'), ls, lChip)}${sect(T('在世时本国的君主与领导人', 'Rulers in their lifetime'), rs, rChip, 20)}${sect(T('同时代的人物', 'Contemporaries'), hs, hChip, 14)}
${a != null ? cnLine(a + 20, b) : ''}
${links(h.q, h.ne || (hasLatin(h.o) ? h.o : ''))}`;
  } else if (type === 'l') {
    const x = findL(id), p = P[x.p], k = LW.indexOf(x), pv = LW[k - 1], nx = LW[k + 1];
    const rs = RL.filter(r => r.p === x.p && r.s != null && r.s <= x.y && (r.e ?? NOW) >= x.y);
    const who = x.who0 ? x.who0.split(/[、，,]/).map(s => s.trim()).filter(Boolean) : [];
    const whoH = PE.filter(h => who.some(w => h.n0.includes(w) || w.includes(h.n0))), whoR = RL.filter(r => who.some(w => w.length > 1 && (r.t0.includes(w) || w.includes(r.t0.replace(/（.*?）/g, '')))) && r.s != null && Math.abs(r.s - x.y) < 60);
    const es = EV.filter(e => Math.abs(e.s - x.y) <= 3 && P[e.p].line === p.line).slice(0, 8);
    setHead(x.t, pcol(p));
    body.innerHTML = `<h2>${NM(x.t0, x.te)}</h2><div class="sub">${esc(fy(x.y, x.y < -600))} · ${esc(C(x.c))} · <button type="button" class="chip" data-p="${p.id}">${pNM(p)}</button></div>
${picDiv(x.q, x.te)}
${x.who ? `<div class="facts"><div class="w"><span>${T('主导者', 'Led by')}</span>${esc(x.who)}</div></div>` : ''}<p>${esc(x.d)}</p>
${sect(T('相关人物', 'People involved'), [...whoR.map(r => ['r', r]), ...whoH.map(h => ['h', h])], ([t, o]) => t === 'r' ? rChip(o) : hChip(o))}
${sect(T('当时在位', 'Ruling at the time'), rs, rChip, 10)}${sect(T('前后的大事', 'Events around then'), es, eChip)}${cnLine(x.y, x.y)}
${links(x.q, x.te)}<div class="nav2"><button type="button" data-l="${pv ? pv.i : ''}" ${pv ? '' : 'disabled'}>‹ ${T('上一项', 'Previous')}</button><button type="button" data-l="${nx ? nx.i : ''}" ${nx ? '' : 'disabled'}>${T('下一项', 'Next')} ›</button></div>`;
  } else if (type === 'w') {
    const w = findW(id), es = EV.filter(e => Math.abs(e.s - w.s) <= 20).slice(0, 12);
    setHead(w.t, '#6b7280');
    body.innerHTML = `<h2>${NM(w.t0, w.te)}</h2><div class="sub">${esc(w.e ? span(w.s, w.e) : fy(w.s))} · ${esc(C(w.r))} · ${T('世界同期', 'World at the same time')}</div>${picDiv(w.q, w.te)}<p>${esc(w.d)}</p>
${sect(T('同时期的南美大事', 'South American events at the time'), es, eChip)}${cnLine(w.s, w.e ?? w.s)}${links(w.q, w.te)}`;
  } else if (type === 'pl') {
    const x = PLC[id], ps = x.ps.map(i => P[i]).filter(Boolean), es = EV.filter(e => (e.t0 + e.d0).includes(x.a0) || (x.m0.length > 1 && (e.t0 + e.d0).includes(x.m0.replace(/（.*?）/g, '')))).slice(0, 12);
    setHead(x.a + (x.a === x.m ? '' : ' → ' + x.m), ps[0] ? pcol(ps[0]) : '#1e3a8a');
    body.innerHTML = `<h2>${NM(x.a0, x.ae)}</h2><div class="sub">${esc(x.ao)}</div>
${picDiv(x.m0.replace(/（.*?）/g, ''), x.me)}
<div class="facts"><div><span>${T('今名', 'Today')}</span>${NM(x.m0, x.me)}</div><div><span>${T('今名原文', 'Local name')}</span>${esc(x.mo)}</div><div><span>${T('今属', 'Country')}</span>${esc(x.c)}</div><div><span>${T('坐标', 'Coordinates')}</span>${x.lat.toFixed(2)}°N, ${Math.abs(x.lon).toFixed(2)}°${x.lon < 0 ? 'W' : 'E'}</div></div>
<p>${esc(x.d)}</p>${sect(T('相关政权', 'States'), ps, pChip)}${sect(T('提到这里的大事', 'Events here'), es, eChip)}
<div class="chips">${ps[0] ? `<button type="button" class="chip" data-map="${mapForPol(ps[0])}" data-mf="${ps[0].id}" data-mp="${x.i}">🗺 ${T('在地图上看这里', 'Show on the map')}</button>` : ''}<a class="chip" href="https://www.openstreetmap.org/?mlat=${x.lat}&mlon=${x.lon}#map=8/${x.lat}/${x.lon}" target="_blank" rel="noopener">${T('在 OpenStreetMap 打开', 'Open in OpenStreetMap')}</a></div>
${links(x.m0.replace(/（.*?）/g, ''), x.me || (hasLatin(x.mo) ? x.mo : ''))}`;
  } else if (type === 's') {
    const s = findS(id); if (!s) return; const k = ST.indexOf(s), pv = ST[k - 1], nx = ST[k + 1], p = P[(s.p || [])[0]];
    const rs = (s.rel?.r || []).flatMap(n => (RBYNAME[n] || []).slice(0, 1)), hs = (s.rel?.h || []).map(n => HBYNAME[n]).filter(Boolean), es = (s.rel?.e || []).map(t => EBYT[t]).filter(Boolean);
    const paras = EN ? s.body.en : s.body.zh;
    setHead(N(s.t.zh, s.t.en), p ? pcol(p) : '#1e3a8a');
    body.innerHTML = `<h2>${NM(s.t.zh, s.t.en)}</h2><div class="sub">${esc(s.e ? span(s.y, s.e) : fy(s.y, s.y < -1000))} · ${esc(gN(G[eraOf(s.y)]))} ${(s.p || []).map(i => P[i] ? `<button type="button" class="chip" data-p="${i}">${pNM(P[i])}</button>` : '').join(' ')}</div>
${picDiv(s.q.zh, s.q.en)}
<p class="lead"><b>${esc(TX(s.sum.zh, s.sum.en))}</b></p>
<div class="story">${paras.map(t => `<p>${esc(t)}</p>`).join('')}</div>
${BI && s.body.en ? `<details><summary>${T('英文版', 'English')}</summary><div class="story">${s.body.en.map(t => `<p>${esc(t)}</p>`).join('')}</div></details>` : ''}
${vidSect(vidsFor(null, null, null, s.v))}
${sect(T('相关君主', 'Rulers'), rs, rChip)}${sect(T('相关人物', 'People'), hs, hChip)}${sect(T('相关大事', 'Events'), es, eChip)}
${cnLine(s.y, s.e ?? s.y)}<div class="chips">${mapBtn(nearestMap(s.y), (s.p || [])[0])}</div>
${links(s.q.zh, s.q.en)}<div class="nav2"><button type="button" data-s="${pv ? esc(pv.id) : ''}" ${pv ? '' : 'disabled'}>‹ ${T('上一个故事', 'Previous story')}</button><button type="button" data-s="${nx ? esc(nx.id) : ''}" ${nx ? '' : 'disabled'}>${T('下一个故事', 'Next story')} ›</button></div>`;
  } else if (type === 'g') {
    const g = G[id], ps = eraPols(g), es = EV.filter(e => eraOf(e.s) === id), hs = PE.filter(h => h.b != null && eraOf(h.b + 30) === id), ls = LW.filter(x => eraOf(x.y) === id), ws = WD.filter(w => w.s >= g.s && w.s < (g.e ?? NOW + 1)), ss = ST.filter(s => eraOf(s.y) === id), vs = VIDS.filter(v => v.g === id);
    const k = GROUPS.indexOf(g), pv = GROUPS[k - 1], nx = GROUPS[k + 1], my = nearestMap(((g.s < -2000 ? -1500 : g.s) + (g.e ?? NOW)) / 2);
    setHead(gN(g), g.c);
    body.innerHTML = `<h2>${NM(g.n, g.ne)}</h2><div class="sub">${esc(gSpan(g))}</div><div class="chips">${mapBtn(my)}</div>
${sect(T('故事', 'Stories'), ss, sChip)}${sect(T('这一阶段的政权', 'States'), ps, pChip, 80)}${sect(T('大事', 'Events'), es, eChip, 60)}${sect(T('法律与改革', 'Laws and reforms'), ls, lChip)}${sect(T('名人', 'People'), hs, hChip, 60)}${sect(T('同期世界', 'Rest of the world'), ws, wChip)}
${vidSect(vs)}
${cnLine(Math.max(g.s, -2700), g.e ?? NOW)}
<div class="nav2"><button type="button" data-g="${pv ? pv.id : ''}" ${pv ? '' : 'disabled'}>‹ ${esc(pv ? gN(pv) : '')}</button><button type="button" data-g="${nx ? nx.id : ''}" ${nx ? '' : 'disabled'}>${esc(nx ? gN(nx) : '')} ›</button></div>`;
  } else {
    const e = findE(id), p = P[e.p], k = EV.indexOf(e), pv = EV[k - 1], nx = EV[k + 1], ys = e.s, ye = e.e ?? e.s;
    const who = RL.filter(r => r.s != null && r.s <= ye && (r.e ?? NOW) >= ys && (P[r.p].line === p.line || r.p === e.p)).slice(0, 12);
    const ls = LW.filter(x => Math.abs(x.y - ys) <= 2).slice(0, 6), ws = worldNear(ys, ye, 10).slice(0, 8);
    const ss = storiesFor(null, s => (s.rel?.e || []).includes(e.t0));
    setHead(e.t, pcol(p));
    body.innerHTML = `<h2>${NM(e.t0, e.te)}</h2><div class="sub">${esc(evYear(e))} · ${esc(C(e.c))} · <button type="button" class="chip" data-p="${p.id}">${pNM(p)}</button></div>
${picDiv(e.q, e.te)}
<p>${esc(e.d)}</p>
${sect(T('故事', 'Stories'), ss, sChip)}${sect(T('当时在位', 'Ruling at the time'), who, rChip)}${sect(T('前后的法律与改革', 'Laws and reforms around then'), ls, lChip)}${sect(T('同期世界', 'Rest of the world'), ws, wChip)}${cnLine(ys, ye)}
<div class="chips">${mapBtn(nearestMap(ys), e.p)}</div>
${links(e.q, e.te)}<div class="nav2"><button type="button" data-e="${pv ? pv.i : ''}" ${pv ? '' : 'disabled'}>‹ ${T('上一件', 'Previous')}</button><button type="button" data-e="${nx ? nx.i : ''}" ${nx ? '' : 'disabled'}>${T('下一件', 'Next')} ›</button></div>`;
  }
  body.scrollTop = 0;
  body.querySelectorAll('.pic[data-q]').forEach(loadPic);
};
const open = (type, id) => {
  if (id === '' || id == null) return;
  hist.push([type, id]); render(hist[hist.length - 1]);
  if (!modal.classList.contains('on')) { modal.classList.add('on'); document.body.style.overflow = 'hidden'; $('mClose').focus({preventScroll: true}); }
};
const openWiki = (lang, q, alt) => { if (!q) return; open('wiki', [lang, q, alt || '']); };
function close() { modal.classList.remove('on'); hist.length = 0; document.body.style.overflow = ''; }
$('mClose').onclick = close;
$('mBack').onclick = () => { if (hist.length > 1) { hist.pop(); render(hist[hist.length - 1]); } };
modal.addEventListener('click', e => { if (e.target === modal) close(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('on')) close(); });
const KEYS = [['p', 'p'], ['r', 'r'], ['h', 'h'], ['e', 'e'], ['l', 'l'], ['w', 'w'], ['pl', 'pl'], ['g', 'g'], ['s', 's']];
document.addEventListener('click', e => {
  const y = e.target.closest('[data-yt]'); if (y) { playVid(y); return; }
  const wk = e.target.closest('[data-wk]'); if (wk) { e.preventDefault(); openWiki(wk.dataset.wk, wk.dataset.wq, wk.dataset.wq2); return; }
  const rg = e.target.closest('[data-relgo]'); if (rg) { relCur = rg.dataset.relgo; goTab('relations'); setTimeout(() => { if (gchart) relDraw(); }, 50); return; }
  const m = e.target.closest('[data-map]'); if (m) { showMap(+m.dataset.map, m.dataset.mf, m.dataset.mp != null ? +m.dataset.mp : null); return; }
  const b = e.target.closest('[data-p],[data-r],[data-h],[data-e],[data-l],[data-w],[data-pl],[data-g],[data-s]'); if (!b || b.disabled) return;
  for (const [k, t] of KEYS) if (b.dataset[k] !== undefined) { const v = b.dataset[k]; open(t, v === '' ? '' : (['r', 'h', 'pl'].includes(t) ? +v : v)); return; }
});

setTheme(dark0);
drawYear();
show(location.hash.slice(1));
}
