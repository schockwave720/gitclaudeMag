/* GEOLLIM MAGAZINE — 리더 엔진 (빌드 없음, 정적 배포용)
   - content/issues.json 의 호수 목록 → content/<id>/meta.json 로 한 호를 그린다
   - ?issue=issue_001 로 호수 지정, ?draft=1 은 편집국(picbook 잡지책 모드)이 브라우저에 저장한 가제본
   - 표지에만 잡지 이름. 내지(.pg)에는 GEOLLIM/걸림을 절대 찍지 않는다 */
(()=>{
'use strict';
const CFG=Object.assign({api:'',gaechuThreshold:30,shuffleNicks:true},window.GEOLLIM||{});
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function h(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function toast(t){let e=$('.toast');if(!e){e=h('div','toast');document.body.appendChild(e);}e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200);}

/* ── 작은 마크다운: #, >, -, 1., ---, **굵게**, *기울임*, ((츳코미)) ── */
function inline(s){
  return esc(s)
    .replace(/\(\(([\s\S]+?)\)\)/g,'<span class="tk">($1)</span>')
    .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
}
function md(src){
  const L=String(src||'').replace(/\r/g,'').split('\n');let out='',para=[],list=null;
  const flush=()=>{if(para.length){out+='<p>'+inline(para.join(' '))+'</p>';para=[];}if(list){out+=`<${list.t}>`+list.items.map(i=>'<li>'+inline(i)+'</li>').join('')+`</${list.t}>`;list=null;}};
  for(const raw of L){const l=raw.trimEnd();
    if(!l.trim()){flush();continue;}
    let m;
    if((m=/^(#{1,3})\s+(.*)/.exec(l))){flush();out+=`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`;continue;}
    if(/^---+$/.test(l.trim())){flush();out+='<hr>';continue;}
    if((m=/^>\s?(.*)/.exec(l))){flush();out+='<blockquote>'+inline(m[1])+'</blockquote>';continue;}
    if((m=/^\s*[-*]\s+(.*)/.exec(l))){if(para.length){const p=para;para=[];out+='<p>'+inline(p.join(' '))+'</p>';}if(!list||list.t!=='ul'){flush();list={t:'ul',items:[]};}list.items.push(m[1]);continue;}
    if((m=/^\s*\d+[.)]\s+(.*)/.exec(l))){if(para.length){const p=para;para=[];out+='<p>'+inline(p.join(' '))+'</p>';}if(!list||list.t!=='ol'){flush();list={t:'ol',items:[]};}list.items.push(m[1]);continue;}
    if(list)flush();para.push(l.trim());
  }
  flush();return out;
}
// 마크다운 안의 "## 제목" 기준 Q&A 쪼개기 (인터뷰 md용): **Q.** / **A.** 줄
function mdQA(src){const qa=[];let cur=null;for(const l of String(src||'').split('\n')){let m;if((m=/^\s*(?:\*\*)?Q[.:]\s*(?:\*\*)?\s*(.*)/.exec(l))){cur={q:m[1].replace(/\*\*/g,''),a:''};qa.push(cur);}else if((m=/^\s*(?:\*\*)?A[.:]\s*(?:\*\*)?\s*(.*)/.exec(l))&&cur){cur.a+=m[1];}else if(cur&&l.trim())cur.a+=' '+l.trim();}return qa;}

/* ── 저장소: 기본 localStorage, window.GEOLLIM.api 가 있으면 Cloudflare Worker ── */
const LS={get(k,d){try{return JSON.parse(localStorage.getItem('gm_'+k))??d;}catch(e){return d;}},set(k,v){localStorage.setItem('gm_'+k,JSON.stringify(v));}};
const Store={
  async count(key){if(CFG.api){try{const r=await fetch(CFG.api+'/count?k='+encodeURIComponent(key));if(r.ok)return (await r.json()).n|0;}catch(e){}}return LS.get('cnt_'+key,0);},
  async bump(key){if(CFG.api){try{const r=await fetch(CFG.api+'/count?k='+encodeURIComponent(key),{method:'POST'});if(r.ok)return (await r.json()).n|0;}catch(e){}}const n=LS.get('cnt_'+key,0)+1;LS.set('cnt_'+key,n);return n;},
  async list(key){if(CFG.api){try{const r=await fetch(CFG.api+'/list?k='+encodeURIComponent(key));if(r.ok)return (await r.json()).items||[];}catch(e){}}return LS.get('lst_'+key,[]);},
  async push(key,item){if(CFG.api){try{const r=await fetch(CFG.api+'/list?k='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(item)});if(r.ok)return;}catch(e){}}const a=LS.get('lst_'+key,[]);a.push(item);LS.set('lst_'+key,a.slice(-200));}
};

/* ── 연령 확인 게이트 ── */
function ageGate(){
  if(LS.get('age_ok',0)>Date.now()-1000*60*60*24*30)return Promise.resolve();
  return new Promise(res=>{
    const g=h('div','gate',`<div class="gate-box"><div class="m">GEOLLIM</div><div class="r">21+ ONLY</div>
      <p><b style="color:var(--text)">만 21세 이상 성인만 입장할 수 있습니다.</b></p>
      <p>이 잡지의 모든 인물·모델·작가·브랜드·광고는 <b style="color:var(--gold)">100% 가상 창작물</b>이며, 등장인물은 전원 21세 이상 성인 설정입니다. 정가 표기는 연출일 뿐 <b style="color:var(--gold)">비매품</b>이고, 실제 판매·결제 기능은 없습니다.</p>
      <p style="font-size:11px">((옷은 다 입고 있습니다. 걸리는 건 선입니다.))</p>
      <div class="row"><button class="btn gold" id="ageYes">21세 이상입니다 · 입장</button><button class="btn" id="ageNo">나가기</button></div></div>`);
    document.body.appendChild(g);
    $('#ageYes',g).onclick=()=>{LS.set('age_ok',Date.now());g.remove();res();};
    $('#ageNo',g).onclick=()=>{location.href='about:blank';};
  });
}

/* ── 라이트박스 ── */
function lightbox(src,cap){
  if(!src)return;const b=h('div','lb');const img=h('img');img.src=src;img.alt=cap||'';
  const c=h('div','cap',esc(cap||''));const t=h('div','tools');
  const sv=h('button','btn gold','💾 저장');sv.onclick=e=>{e.stopPropagation();const a=document.createElement('a');a.href=src;a.download=(cap||'geollim').replace(/[\\/:*?"<>|\s]+/g,'_').slice(0,60)+'.'+((/image\/(\w+)/.exec(src)||[])[1]||(src.split('.').pop().split('?')[0])||'png');document.body.appendChild(a);a.click();a.remove();};
  const x=h('button','btn','✕ 닫기');t.append(sv,x);b.append(img,c,t);
  img.onclick=e=>{e.stopPropagation();b.classList.toggle('zoom');};img.title='누르면 원본 크기';
  const close=()=>{b.remove();document.removeEventListener('keydown',k);};const k=e=>{if(e.key==='Escape')close();};
  b.onclick=e=>{if(e.target===b||e.target===x)close();};document.addEventListener('keydown',k);document.body.appendChild(b);
}

/* ── 가제본(편집국 초안) 읽기: IndexedDB geollim/drafts ── */
function idb(){return new Promise((res,rej)=>{const r=indexedDB.open('geollim',1);r.onupgradeneeded=()=>r.result.createObjectStore('drafts');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
async function loadDraft(){const db=await idb();return new Promise((res,rej)=>{const t=db.transaction('drafts').objectStore('drafts').get('current');t.onsuccess=()=>res(t.result);t.onerror=()=>rej(t.error);});}

/* ── 데이터 ── */
let ISSUES=[],META=null,BASE='',IMGS={};
const PH='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600"><rect width="400" height="600" fill="#1c1418"/><text x="200" y="300" fill="#E8C98A" fill-opacity=".5" font-family="serif" font-size="18" text-anchor="middle">PHOTO PENDING</text></svg>');
function img(ref){if(!ref)return PH;if(/^idb:/.test(ref))return IMGS[ref.slice(4)]||PH;if(/^(https?:|data:|blob:)/.test(ref))return ref;return BASE+ref;}
async function getText(sec){if(sec.body)return sec.body;if(sec.md){try{const r=await fetch(BASE+sec.md);if(r.ok)return await r.text();}catch(e){}}return '';}

async function loadIssue(){
  const q=new URLSearchParams(location.search);
  if(q.get('draft')){
    const d=await loadDraft().catch(()=>null);
    if(!d){toast('가제본이 없다 — 편집국에서 먼저 뽑아라');}
    else{META=d.meta;BASE='';for(const[k,v] of Object.entries(d.images||{}))IMGS[k]=v instanceof Blob?URL.createObjectURL(v):v;document.body.appendChild(h('div','draft-ribbon','DRAFT · 편집국 가제본 (이 브라우저에만 있음)'));return;}
  }
  try{ISSUES=await (await fetch('content/issues.json',{cache:'no-cache'})).json();}catch(e){ISSUES=[];}
  if(!Array.isArray(ISSUES))ISSUES=ISSUES.issues||[];
  const id=q.get('issue')||(ISSUES[0]&&ISSUES[0].id)||'issue_001';
  BASE=`content/${id}/`;
  META=await (await fetch(BASE+'meta.json',{cache:'no-cache'})).json();
  META._id=id;
}

/* ── 표지 ── */
let coverIdx=0;
function renderCover(){
  const cv=META.covers||[];if(!cv.length)return;
  const c=cv[coverIdx%cv.length];
  const box=$('#cover');
  const lines=(c.lines||[]).map(l=>{const [a,...b]=String(l).split('|');return `<div>${b.length?`<b>${esc(a)}</b>${esc(b.join('|'))}`:esc(a)}</div>`;}).join('');
  box.innerHTML=`<img class="bg" src="${esc(img(c.img))}" alt="${esc(c.edition||'')}">
    <div class="shade"></div>
    <div class="issue">${esc(META.issue||'')}</div><div class="date">${esc(META.date||'')}</div>
    <div class="mast">GEOLLIM</div><div class="mast-k">걸 림 잡 지</div>
    <div class="ed">${esc(c.label||c.edition||'')}</div>
    <div class="lines">${lines}</div>
    <div class="head">${inline(c.headline||'').replace(/\{(.+?)\}/g,'<em>$1</em>')}</div>
    <div class="model">${esc(c.model?('COVER MODEL · '+c.model):'')}</div>
    <div class="bars"></div>
    <div class="badge">${esc(META.rating||'21+')} | ${esc(META.price||'₩19,900')}</div>`;
  $('img.bg',box).onerror=function(){this.style.opacity=0;};
  box.onclick=()=>lightbox(img(c.img),`${META.issue} ${c.edition} 표지`);
  $$('#coverTabs button').forEach((b,i)=>b.classList.toggle('on',i===coverIdx));
  $('#edDesc').innerHTML=`<b>${esc(c.edition||'')}</b> — ${inline(c.desc||'')}`;
}
function setupCovers(){
  const tabs=$('#coverTabs');tabs.innerHTML='';
  (META.covers||[]).forEach((c,i)=>{const b=h('button','',esc(c.edition||('커버 '+(i+1))));b.onclick=()=>{coverIdx=i;renderCover();};tabs.appendChild(b);});
  let x0=null;const w=$('#coverWrap');
  w.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;},{passive:true});
  w.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)<40)return;const n=(META.covers||[]).length;coverIdx=(coverIdx+(dx<0?1:n-1))%n;renderCover();},{passive:true});
  renderCover();
}

/* ── 내지 페이지 빌더 ── */
let PAGES=[],TOC=[];
function page(kind,kicker,dark){const p=h('article','pg '+kind+(dark?' dark':''));const inn=h('div','pg-in');p.appendChild(inn);p._kicker=kicker;PAGES.push(p);return inn;}
function tocAdd(title,kicker,desc){TOC.push({title,kicker,desc,page:PAGES.length-1});}
function head(inn,kicker,title,lead){inn.insertAdjacentHTML('beforeend',`<div class="kicker">${esc(kicker||'')}</div><h3 class="t">${inline(title||'')}</h3>${lead?`<div class="lead">${inline(lead)}</div>`:''}`);}
function photoFit(inn){const im=inn.querySelector('img.ph'),pg=inn.parentElement,cap=inn.querySelector('.cap');if(!im)return;
  let box=null;if(cap){box=h('div','zbox');inn.insertBefore(box,cap);box.appendChild(cap);}
  const fit=()=>{const r=im.naturalWidth/im.naturalHeight,R=pg.clientWidth/Math.max(1,pg.clientHeight);pg.classList.toggle('fill',r>0&&R>0&&Math.abs(r-R)/R<.28);if(r)pg.style.setProperty('--ar',r);
    if(box&&r){const W=im.clientWidth,H=im.clientHeight;if(!W||!H)return;const cover=getComputedStyle(im).objectFit==='cover';let w=W,hh=H;if(!cover){if(W/H>r){w=H*r;}else{hh=W/r;}}
      box.style.cssText=`position:absolute;left:${im.offsetLeft+(W-w)/2}px;top:${im.offsetTop+(H-hh)/2}px;width:${w}px;height:${hh}px;pointer-events:none`;
      if(!cap.classList.contains('zoned')&&typeof gmApplyZone==='function')gmApplyZone(cap,im);}};im.complete?fit():im.addEventListener('load',fit);addEventListener('resize',fit);if(window.ResizeObserver)new ResizeObserver(()=>fit()).observe(im);}
function zoomables(root){$$('img[data-z]',root).forEach(i=>{i.onclick=()=>lightbox(i.src,i.dataset.z);i.onerror=function(){this.style.background='#2a2328';this.removeAttribute('src');};});}

function gaechu(key,seed,thr){
  const w=h('div','gaechu');const b=h('button');const badge=h('span','badge hide','★ 개념글');w.append(b,badge);
  const mine=LS.get('gc_'+key,0);const T=thr||CFG.gaechuThreshold;
  const paint=n=>{b.textContent=`개추 ${n}`;b.classList.toggle('done',!!LS.get('gc_'+key,0));badge.classList.toggle('hide',n<T);};
  Store.count('gc:'+key).then(n=>paint((seed|0)+n));
  b.onclick=async()=>{if(LS.get('gc_'+key,0)){toast('개추는 1인 1회다, 이 양반아');return;}LS.set('gc_'+key,1);const n=await Store.bump('gc:'+key);paint((seed|0)+n);if((seed|0)+n===T)toast('★ 개념글 등극');};
  return w;
}
function fakeIp(){return `${[118,211,223,175,106,39,110,121][Math.random()*8|0]}.${Math.random()*255|0}`;}
function board(key,seed){
  const w=h('div','cmt');const list=h('div');w.appendChild(list);
  const paint=async()=>{
    const mine=await Store.list('cm:'+key);
    const all=[...(seed||[]).map((c,i)=>({...c,_s:i})),...mine];
    const top=all.filter(c=>c.up).sort((a,b)=>b.up-a.up)[0];
    list.innerHTML='';
    all.forEach(c=>{const r=h('div','c');const isBest=top&&c===top&&(c.up|0)>=5;
      r.innerHTML=`<span class="nick">${esc(c.nick||'ㅇㅇ')}<i>(${esc(c.ip||fakeIp())})</i></span><span>${isBest?'<span class="best">BEST</span>':''}${inline(c.text||'')}</span><button class="up">▲${c.up|0}</button>`;
      list.appendChild(r);});
  };
  const f=h('form');f.innerHTML=`<input maxlength="140" placeholder="ㅇㅇ — 한 줄 남기기 (이 브라우저에 저장)"><button>등록</button>`;
  f.onsubmit=async e=>{e.preventDefault();const t=$('input',f).value.trim();if(!t)return;
    let ip=LS.get('myip','');if(!ip){ip=fakeIp();LS.set('myip',ip);}
    await Store.push('cm:'+key,{nick:'ㅇㅇ',ip,text:t,up:0,t:Date.now()});$('input',f).value='';paint();};
  w.appendChild(f);paint();return w;
}

async function build(){
  PAGES=[];TOC=[];
  const secs=META.sections||[];const iid=META._id||META.id||'draft';
  for(const [si,s] of secs.entries()){
    const key=`${iid}:${s.id||si}`;
    switch(s.type){
    case 'letter':{const inn=page('letter',s.kicker||"EDITOR'S LETTER");head(inn,s.kicker||"EDITOR'S LETTER",s.title,s.lead);
      inn.appendChild(h('div','md dropcap',md(await getText(s))));if(s.sign)inn.appendChild(h('div','sign',esc(s.sign)));tocAdd(s.title,s.kicker||"EDITOR'S LETTER",s.desc);break;}
    case 'masthead':{const inn=page('masthead',s.kicker||'MASTHEAD & COLOPHON');head(inn,s.kicker||'MASTHEAD & COLOPHON',s.title||'만든 사람들 (전원 가명)');
      inn.insertAdjacentHTML('beforeend',`<dl class="staff">${(s.staff||[]).map(x=>`<dt>${esc(x.role)}</dt><dd>${inline(x.name)}</dd>`).join('')}</dl>`);
      if(s.advisors)inn.insertAdjacentHTML('beforeend',`<div class="kicker" style="margin-top:14px">ADVISORY BOARD</div><div class="advisors">${s.advisors.map(a=>`<div><b>${esc(a.name)}</b>${inline(a.bio||'')}</div>`).join('')}</div>`);
      inn.insertAdjacentHTML('beforeend',`<div class="colophon">${inline(s.colophon||'')}</div>`);tocAdd(s.title||'판권',s.kicker||'MASTHEAD',s.desc);break;}
    case 'interview':{
      if(s.cover_img){const inn=page('photo',s.kicker||'COVER STORY');inn.innerHTML=`<div class="ph-bg" style="background-image:url('${esc(img(s.cover_img))}')"></div><img class="ph" data-z="${esc(s.cover_caption||s.title)}" src="${esc(img(s.cover_img))}"><div class="cap"><h4>${inline(s.cover_caption||s.title)}</h4>${s.quote?`<q>${inline(s.quote)}</q>`:''}</div>`;zoomables(inn);tocAdd(s.title,s.kicker||'COVER STORY',s.desc);}
      const inn=page('interview',s.kicker||'INTERVIEW');head(inn,s.kicker||'INTERVIEW',s.title,s.lead);if(!s.cover_img)tocAdd(s.title,s.kicker||'INTERVIEW',s.desc);
      if(s.img)inn.insertAdjacentHTML('beforeend',`<img class="iv-portrait" data-z="${esc(s.img_caption||s.title)}" src="${esc(img(s.img))}">`);
      const qa=s.qa||mdQA(await getText(s));
      inn.appendChild(h('div','qa md',qa.map(x=>`<div class="q">${inline(x.q)}</div><div class="a">${inline(x.a)}</div>`).join('')));zoomables(inn);break;}
    case 'keywords':{const inn=page('keywords',s.kicker||'TREND KEYWORDS',true);head(inn,s.kicker||'TREND KEYWORDS',s.title,s.lead);
      inn.insertAdjacentHTML('beforeend',`<div class="kw-grid">${(s.items||[]).map((k,i)=>`<div class="kw"><div class="n">0${i+1}</div><div class="h">${esc(k.tag)}</div><div class="r">${'♥'.repeat(Math.max(1,Math.min(5,k.heat|0||3)))} 꼴림지수</div><p>${inline(k.desc)}</p></div>`).join('')}</div>`);tocAdd(s.title,s.kicker||'TREND KEYWORDS',s.desc);break;}
    case 'lookbook':{const inn=page('lookbook',s.kicker||'LOOKBOOK');head(inn,s.kicker||'LOOKBOOK',s.title,s.lead);
      const sl=h('div','slider');const tr=h('div','slides');const dots=h('div','sl-dots');
      (s.looks||[]).forEach((l,i)=>{tr.insertAdjacentHTML('beforeend',`<div class="slide"><img data-z="${esc(l.name)}" src="${esc(img(l.img))}"><div><div class="kicker">LOOK ${String(i+1).padStart(2,'0')}</div><div class="nm">${inline(l.name)}</div><ul class="spec">${(l.spec||[]).map(x=>{const[a,...b]=String(x).split(':');return `<li><b>${esc(b.length?a:'SPEC')}</b><span>${inline(b.length?b.join(':'):a)}</span></li>`;}).join('')}</ul><div class="capn">${inline(l.caption||'')}</div></div></div>`);
        const d=h('button');d.onclick=()=>tr.scrollTo({left:tr.clientWidth*i,behavior:'smooth'});dots.appendChild(d);});
      tr.addEventListener('scroll',()=>{const i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));$$('button',dots).forEach((d,j)=>d.classList.toggle('on',i===j));},{passive:true});
      sl.append(tr,dots);inn.appendChild(sl);setTimeout(()=>dots.firstChild&&dots.firstChild.classList.add('on'));zoomables(inn);tocAdd(s.title,s.kicker||'LOOKBOOK',s.desc);break;}
    case 'column':case 'story':{const dark=s.type==='story';const inn=page(s.type,s.kicker||(dark?'SERIAL':'COLUMN'),dark);head(inn,s.kicker||(dark?'SERIAL':'COLUMN'),s.title,s.lead);
      if(s.byline)inn.insertAdjacentHTML('beforeend',`<div style="font-size:11px;letter-spacing:.15em;margin:-6px 0 14px;opacity:.7">${esc(s.byline)}</div>`);
      inn.appendChild(h('div','md'+(s.type==='column'?' cols2 dropcap':''),md(await getText(s))));
      if(s.next)inn.insertAdjacentHTML('beforeend',`<div class="sign">${inline(s.next)}</div>`);
      if(s.comments||s.type==='column')inn.appendChild(board(key,s.comments));tocAdd(s.title,s.kicker||(dark?'SERIAL':'COLUMN'),s.desc);break;}
    case 'critique':{const inn=page('critique',s.kicker||'CRITIQUE');head(inn,s.kicker||'CRITIQUE',s.title,s.lead);
      (s.items||[]).forEach(c=>inn.insertAdjacentHTML('beforeend',`<div class="crit"><span class="sc">${esc(c.score||'')}</span><div class="w">${inline(c.work)}</div><div class="m">${esc(c.kind||'')}</div>${c.axes?`<div class="axes">${c.axes.map(a=>`<span>${esc(a)}</span>`).join('')}</div>`:''}<div class="md">${md(c.body)}</div></div>`));
      if(s.rookie)inn.insertAdjacentHTML('beforeend',`<div class="rookie"><div class="kicker">NEW FACE · 신인 발굴</div><div style="font-family:var(--serif);font-weight:900;font-size:17px;margin:4px 0">${inline(s.rookie.name)}</div><div class="md">${md(s.rookie.body)}</div></div>`);
      tocAdd(s.title,s.kicker||'CRITIQUE',s.desc);break;}
    case 'parody':{let first=true;
      for(const [ci,cat] of (s.categories||[]).entries()){const dark=ci%2===1;const inn=page('parody',s.kicker||'PARODY AWARDS',dark);head(inn,s.kicker||'PARODY AWARDS',first?s.title:cat.name,first?s.lead:cat.lead);
        if(first&&cat.name)inn.insertAdjacentHTML('beforeend',`<h3 style="font-family:var(--serif);font-size:19px;margin:6px 0">${esc(cat.name)}</h3>`);
        if(cat.md)inn.appendChild(h('div','md',md(await getText({md:cat.md}))));
        (cat.entries||[]).forEach((en,ei)=>{const a=h('div','award');const r1=/대상|大賞|1/.test(en.rank||'')?' r1':'';
          a.innerHTML=`<span class="rank${r1}">${esc(en.rank||'')}</span><div class="ttl">${inline(en.title||'')}</div><div class="by">${esc(en.author||'')}</div>${en.text?`<pre>${esc(en.text)}</pre>`:''}${en.gloss?`<div class="gloss">${inline(en.gloss)}</div>`:''}${en.judges?`<div class="judges">${en.judges.map(j=>`<div class="judge"><b>${esc(j.judge)}</b>${inline(j.say)}</div>`).join('')}</div>`:''}`;
          const k=`${key}:${ci}:${ei}`;a.appendChild(gaechu(k,en.likes,s.threshold));if(en.comments)a.appendChild(board(k,en.comments));inn.appendChild(a);});
        if(first)tocAdd(s.title,s.kicker||'PARODY AWARDS',s.desc);first=false;}
      break;}
    case 'reader':{const inn=page('reader',s.kicker||"READERS' CORNER");head(inn,s.kicker||"READERS' CORNER",s.title,s.lead);
      if(s.poll){const p=h('div','poll');p.innerHTML=`<h3 style="font-family:var(--serif);font-size:18px;margin:6px 0 4px">${inline(s.poll.q)}</h3><div style="font-size:11px;color:#7a6d70">1인 1표 · ${CFG.api?'실시간 집계':'이 브라우저 데모 집계'}</div>`;
        const cs=s.poll.candidates||[];const rows=cs.map(c=>{const r=h('div','cand');r.innerHTML=`<img data-z="${esc(c.name)}" src="${esc(img(c.img))}"><div><span class="pct">0%</span><div class="nm">${esc(c.name)}</div><div style="font-size:12px;color:#6b5f62">${inline(c.desc||'')}</div><div class="bar"><i style="width:0"></i></div></div>`;p.appendChild(r);return r;});
        const pk=`${iid}:poll`;
        const paint=async()=>{const ns=await Promise.all(cs.map((c,i)=>Store.count(`pl:${pk}:${c.id||i}`).then(n=>n+(c.votes|0))));const tot=ns.reduce((a,b)=>a+b,0)||1;const mine=LS.get('pl_'+pk,null);
          rows.forEach((r,i)=>{const pct=Math.round(ns[i]*100/tot);$('.pct',r).textContent=pct+'% · '+ns[i]+'표';$('i',r).style.width=pct+'%';r.classList.toggle('me',mine===(cs[i].id||i));});};
        rows.forEach((r,i)=>{r.onclick=async e=>{if(e.target.tagName==='IMG')return;if(LS.get('pl_'+pk,null)!=null){toast('이미 찍었다. 지조를 지켜라');return;}LS.set('pl_'+pk,cs[i].id||i);await Store.bump(`pl:${pk}:${cs[i].id||i}`);paint();toast('🗳 투표 완료');};});
        paint();inn.appendChild(p);zoomables(p);}
      if(s.contest)inn.insertAdjacentHTML('beforeend',`<div class="rookie" style="margin-top:22px"><div class="kicker">CONTEST</div><div style="font-family:var(--serif);font-weight:900;font-size:17px;margin:4px 0">${inline(s.contest.title)}</div><div class="md">${md(s.contest.body)}</div></div>`);
      if(s.board)inn.appendChild(board(`${iid}:readers`,s.board));
      tocAdd(s.title,s.kicker||"READERS' CORNER",s.desc);
      if(s.ads&&s.ads.length){const ai=page('ads','ADVERTORIAL',true);ai.insertAdjacentHTML('beforeend',s.ads.map(a=>`<div class="ad">${a.img?`<img data-z="${esc(a.brand)}" src="${esc(img(a.img))}" style="width:100%;max-height:340px;object-fit:cover;margin-bottom:12px">`:''}<div class="brand">${esc(a.brand)}</div><div class="copy">${inline(a.copy)}</div><div class="sub">${inline(a.sub||'')}</div></div>`).join(''));zoomables(ai);}
      break;}
    case 'feature':{const ph=page('photo feature'+(s.comic?' comic':''),s.kicker||'PICTORIAL');
      ph.innerHTML=`<div class="ph-bg" style="background-image:url('${esc(img(s.img))}')"></div><img class="ph" data-z="${esc(s.headline||'')}" src="${esc(img(s.img))}" alt=""><div class="cap"><div class="kk">${esc(s.kicker||'')}</div><h4>${inline(s.headline||'')}</h4>${s.body?`<p>${inline(String(s.body).replace(/\n+/g,' '))}</p>`:''}${s.quote?`<q>${inline(s.quote)}</q>`:''}${(s.comments||[]).length?`<div class="fc">${s.comments.slice(0,2).map(c=>`<span>${esc(c.nick||'ㅇㅇ')}(${esc(c.ip||'')}) ${inline(c.text)} <b>▲${c.up|0}</b></span>`).join('')}</div>`:''}</div>`;
      photoFit(ph);
      zoomables(ph);tocAdd(s.headline||'피처',s.kicker||'FEATURE',s.desc);break;}
    case 'photo':default:{const inn=page('photo',s.kicker||'PICTORIAL');
      inn.innerHTML=`<div class="ph-bg" style="background-image:url('${esc(img(s.img))}')"></div><img class="ph" data-z="${esc(s.headline||'')}" src="${esc(img(s.img))}" alt=""><div class="cap">${s.kicker?`<div class="kk">${esc(s.kicker)}</div>`:''}<h4>${inline(s.headline||'')}</h4>${s.comment?`<p>${inline(s.comment)}</p>`:''}${s.quote?`<q>${inline(s.quote)}</q>`:''}</div>`;
      zoomables(inn);photoFit(inn);if(s.toc!==false)tocAdd(s.headline||s.title||'화보',s.kicker||'PICTORIAL',s.desc);}
    }
  }
  // 쪽번호 — 표지 다음 장이 2쪽
  PAGES.forEach((p,i)=>{const f=h('div','pg-foot');f.innerHTML=`<span>${esc(p._kicker||'')}</span><span class="n">${i+2}</span>`;p.appendChild(f);});
  const book=$('#book');book.innerHTML='';PAGES.forEach(p=>book.appendChild(p));
  renderTOC();
}

function renderTOC(){
  const g=$('#tocGrid');g.innerHTML='';const j=$('#jump');j.innerHTML='';
  TOC.forEach((t,i)=>{const it=h('div','toc-item',`<div class="no">${String(t.page+2).padStart(2,'0')}</div><div><div class="k">${esc(t.kicker||'')}</div><div class="t">${inline(t.title||'')}</div>${t.desc?`<div class="d">${inline(t.desc)}</div>`:''}</div>`);
    it.onclick=()=>goPage(t.page,true);g.appendChild(it);
    const a=h('a','',`<span>${t.page+2}</span>${esc(String(t.title||'').replace(/\*|\{|\}/g,''))}`);a.href='#';a.onclick=e=>{e.preventDefault();j.classList.add('hide');goPage(t.page,true);};j.appendChild(a);});
}

/* ── 펼침/스크롤 모드 ── */
let cur=0,spread=false;
const isDesk=()=>matchMedia('(min-width:901px)').matches;
const step=()=>matchMedia('(min-width:1100px)').matches?2:1;
function showSpread(){const b=$('#book');const s=step();b.classList.toggle('single',s===1);
  cur=Math.max(0,Math.min(cur-(cur%s),PAGES.length-1));
  PAGES.forEach((p,i)=>{const v=i>=cur&&i<cur+s;p.classList.toggle('vis',v);p.classList.toggle('l',v&&s===2&&i===cur);p.classList.toggle('r',v&&s===2&&i===cur+1);});
  $('#pn').textContent=`${cur+2}${s===2&&cur+1<PAGES.length?'–'+(cur+3):''} / ${PAGES.length+1}쪽`;}
function setMode(sp){spread=sp&&isDesk();const b=$('#book');b.classList.toggle('spread',spread);$('#modeBtn').textContent=spread?'↕ 스크롤로 읽기':'📖 펼침으로 읽기';arrows();
  if(spread)showSpread();else{PAGES.forEach(p=>p.classList.remove('vis','l','r'));$('#pn').textContent=`${PAGES.length+1}쪽`;}LS.set('spread',spread);}
let inView=false;function arrows(){$$('.nav-arrow').forEach(a=>a.classList.toggle('hide',!(spread&&inView)));}
function goPage(i,scroll){cur=i;if(spread){showSpread();$('#reader').scrollIntoView({behavior:'smooth'});}else if(PAGES[i])PAGES[i].scrollIntoView({behavior:scroll?'smooth':'auto',block:'start'});}
function flip(d){if(!spread)return;cur=Math.max(0,Math.min(PAGES.length-1,cur+d*step()));showSpread();}

/* ── 부팅 ── */
async function boot(){
  await ageGate();
  try{await loadIssue();}catch(e){$('#heroTitle').textContent='호수를 못 불러왔다';console.error(e);return;}
  document.title=`${META.issue||''} ${META.title||''} | GEOLLIM`;
  const sel=$('#issueSel');sel.innerHTML='';
  (ISSUES.length?ISSUES:[{id:META._id||'draft',issue:META.issue||'DRAFT',title:META.title}]).forEach(x=>{const o=h('option','',esc(`${x.issue} · ${String(x.title||'').replace(/\*\*/g,'')}`));o.value=x.id;if(x.id===META._id)o.selected=true;sel.appendChild(o);});
  sel.onchange=()=>{location.search='?issue='+encodeURIComponent(sel.value);};
  $('#heroKick').textContent=`${META.issue||''} · ${META.date||''}`;
  $('#heroTitle').innerHTML=inline(META.title||'');
  $('#heroTag').innerHTML=inline(META.tagline||'');
  $('#heroTheme').innerHTML=inline(META.theme||'');
  $('#price').innerHTML=`정가 ${esc(META.price||'₩19,900')} <span style="opacity:.6">((가상 연출 · 비매품 · 결제 기능 없음))</span>`.replace(/\(\((.+?)\)\)/,'($1)');
  setupCovers();
  await build();
  $('#modeBtn').onclick=()=>setMode(!spread);
  $('#readBtn').onclick=()=>goPage(0,true);
  $$('.nav-arrow').forEach(a=>a.onclick=()=>flip(a.classList.contains('l')?-1:1));
  document.addEventListener('keydown',e=>{if($('.lb')||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if(e.key==='ArrowRight')flip(1);if(e.key==='ArrowLeft')flip(-1);});
  addEventListener('resize',()=>{if(spread&&!isDesk())setMode(false);else if(spread)showSpread();});
  $('#fab').onclick=()=>$('#jump').classList.toggle('hide');
  new IntersectionObserver(es=>{inView=es[0].isIntersecting;arrows();},{threshold:.35}).observe($('#book'));
  setMode(LS.get('spread',true));
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot):boot();
window.GeollimMD=md;
})();
