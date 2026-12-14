/* ---------- compendium: reference data shared by every playthrough ---------- */
const COMP=JSON.parse(document.getElementById("comp").textContent);
const SK=COMP.skills;
const ELN={sla:"Slash",str:"Strike",pie:"Pierce",fir:"Fire",ice:"Ice",ele:"Elec",win:"Wind",lig:"Light",dar:"Dark",alm:"Almighty",ail:"Ailment",rec:"Recovery",sup:"Support",pas:"Passive",spe:"Special"};
const ELS={sla:"Sl",str:"St",pie:"Pi",fir:"Fi",ice:"Ic",ele:"El",win:"Wi",lig:"Li",dar:"Da",alm:"Al"};
const RES={w:["Wk","weak","Weak"],s:["Rs","res","Resist"],n:["Nu","nul","Null"],r:["Rp","rep","Repel"],d:["Dr","drn","Drain"],"-":["","",""]};
const STATS=["St","Ma","En","Ag","Lu"];
const slugOf=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const CP={},BYSLUG={},NORM={};
COMP.personas.forEach(p=>{p.ai=COMP.arcana.indexOf(p.a);p.slug=slugOf(p.n);CP[p.n]=p;BYSLUG[p.slug]=p;
  if(p.k==="n")(NORM[p.a]=NORM[p.a]||[]).push(p)});
for(const a in NORM)NORM[a].sort((x,y)=>x.l-y.l);
const PACK={};for(const k of COMP.packs)PACK[k.id]=k;
const PAIR_SPECIAL=new Map();for(const p of COMP.personas)if(p.rec&&p.rec.length===2)PAIR_SPECIAL.set([...p.rec].sort().join("|"),p);
const PART_OF=new Map();for(const p of COMP.personas)if(p.rec)for(const x of p.rec){if(!PART_OF.has(x))PART_OF.set(x,[]);PART_OF.get(x).push(p)}
const REQ_UNLOCKS=COMP.personas.filter(p=>p.u&&p.u.t==="req").sort((a,b)=>a.u.n-b.u.n);
const estCost=p=>{const s=p.st.reduce((a,b)=>a+b,0);return 2000+s*s};
const yen=n=>"¥"+n.toLocaleString("en-US");
const pn=(n,extra)=>{const p=typeof n==="string"?CP[n]:n;if(!p)return esc(n);return`<a class="pn${extra?" "+extra:""}" href="#p/${p.slug}" style="--c:${ARC[p.a].c}">${esc(p.n)}</a>`};

/* Tartarus guardian items: open at the schedule's first "Reach floor" past that floor */
const floorIts=order.map(it=>{const m=it.t.match(/^Reach floor (\d+)/);return m?{it,f:+m[1]}:null}).filter(Boolean);
for(const p of COMP.personas)if(p.u&&p.u.t==="floor"){const fi=floorIts.find(x=>x.f>p.u.f);
  if(fi){GATES[p.n]={it:fi.it,why:`${p.u.item}, Tartarus ${p.u.f}F guardian (one guide)`};addUnl(fi.it,p.n)}}

/* ---------- playthrough: his copy of the compendium, progress and settings ---------- */
const PTKEY="p3r-pt-v1";
const ptBlank=()=>({v:1,t:0,own:{},req:[],dlc:{},dateK:null,opts:{locked:false,ignore:false},plan:{t:"",s:"",sk:[]},calc:{a:"",b:"",m:""}});
let PT=ptBlank();
const ptLoad=raw=>{const v=JSON.parse(raw);const b=ptBlank();return Object.assign(b,v,{opts:Object.assign(b.opts,v.opts),plan:Object.assign(b.plan,v.plan),calc:Object.assign(b.calc,v.calc)})};
try{const raw=localStorage.getItem(PTKEY);if(raw)PT=ptLoad(raw)}catch(e){}
let ptRef=null,ptTimer=null;
function ptSave(){PT.t=Date.now();try{localStorage.setItem(PTKEY,JSON.stringify(PT))}catch(e){}clearTimeout(ptTimer);if(ptRef)ptTimer=setTimeout(ptPush,800)}
async function ptPush(){if(!ptRef)return;try{await ptRef.set({json:JSON.stringify(PT),t:PT.t})}catch(e){syncEl.textContent="Saved on this device. Account sync failed."}}
function ptSync(d,id){ptRef=d.doc("data/users/"+id+"/p3rpt");
  ptRef.onSnapshot(s=>{if(s.metadata&&s.metadata.fromCache)return;const v=s.exists?s.data():null;
    if(v&&v.t>PT.t){try{PT=ptLoad(v.json);localStorage.setItem(PTKEY,v.json);paint()}catch(e){}}
    else if(PT.t>0&&(!v||v.t<PT.t))ptPush()},()=>{})}
const mine=p=>PT.own[p.n];
function setOwn(n,patch){const o=Object.assign({},PT.own[n]||{},patch);
  if(!o.reg&&!o.held)delete PT.own[n];else PT.own[n]=o;ptSave()}

/* ---------- progress: what he can get at this point of the game ---------- */
const progK=()=>PT.dateK||atK();
let LOCK=new Map(),LOCKV=0;
function lockOf(p){if(typeof p==="string")p=CP[p];if(!p)return null;if(LOCK.has(p.n))return LOCK.get(p.n);
  let r=null;const u=p.u;const g=GATES[p.n];
  if(u&&u.t==="dlc"&&!PT.dlc[u.pack])r={why:`${PACK[u.pack].name} (DLC)`,k:9e9,dlc:u.pack};
  else if(g&&g.it&&!gateOpen(g))r={why:g.why,when:gateMd(g),k:gateK(g),day:g.it.day.k};
  else if(u&&u.t==="req"&&!PT.req.includes(u.n))r={why:`Elizabeth's request #${u.n} (${u.item})`,k:9e9,req:u.n};
  else if(p.rec){for(const x of p.rec){const w=lockOf(x);if(w&&(!r||w.k>r.k))r={...w,why:`${x}: ${w.why}`}}}
  LOCK.set(p.n,r);return r}
function refreshLocks(){LOCK=new Map();LOCKV++}
const available=n=>!lockOf(n);
const lockWhy=n=>lockOf(n);
/* ok: can get now. lvl: above his level. lock: an event, request or DLC first */
/* DLC Personas are summoned, with no level requirement */
function statusOf(p){const lk=lockOf(p);if(lk)return{s:"lock",lk};if(p.k!=="d"&&p.l>curLvl())return{s:"lvl"};return{s:"ok"}}
const lvOk=lv=>PT.opts.ignore||lv<=curLvl();
const shown=p=>PT.opts.ignore||PT.opts.locked||statusOf(p).s==="ok"||!!mine(p);
const usable=p=>PT.opts.ignore||!!mine(p)||statusOf(p).s==="ok";
const whyText=p=>{const st=statusOf(p);return st.s==="lock"?`Locked: ${st.lk.why}${st.lk.when?`, from ${st.lk.when}`:""}`:st.s==="lvl"?`Needs your level ${p.l}`:""};

/* ---------- fusion ---------- */
/* Normal fusion of two Arcana: the chart gives the Arcana; the result is the lowest Persona of it at or above
   floor(average base level)+1. Same Arcana: the highest Persona at or below average+1, never an ingredient.
   Special-fusion and DLC Personas are never normal results; locked ones are skipped until unlocked. */
function fuse(A,B,ign){if(A===B)return null;
  const sp=PAIR_SPECIAL.get([A.n,B.n].sort().join("|"));if(sp)return{p:sp,special:1};
  const ra=COMP.chart[A.ai][B.ai];if(ra<0)return null;
  const list=NORM[COMP.arcana[ra]]||[],s=A.l+B.l;const ok=p=>p!==A&&p!==B&&(ign||!lockOf(p));
  if(A.a!==B.a){const t=Math.floor(s/2)+1;for(const p of list)if(p.l>=t&&ok(p))return{p};return null}
  let r=null,a=null,b=null;
  for(let i=list.length-1;i>=0;i--){const p=list[i];if(!ok(p))continue;if(!r&&2*p.l<=s+2)r=p;if(!a&&2*p.l<s)a=p;if(!b&&p.l<=Math.floor(s/2))b=p}
  return r?{p:r,same:1,differ:a!==r||b!==r}:null}
let TB=null;
function table(){const ign=!!PT.opts.ignore;if(TB&&TB.ign===ign&&TB.v===LOCKV)return TB;
  const fw=new Map(),rv=new Map(),ps=COMP.personas,add=(m,k,e)=>{let l=m.get(k);if(!l)m.set(k,l=[]);l.push(e)};
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const r=fuse(ps[i],ps[j],ign);if(!r)continue;
    const e={a:ps[i],b:ps[j],r:r.p,special:r.special,differ:r.differ};add(fw,ps[i],e);add(fw,ps[j],e);add(rv,r.p,e)}
  return TB={ign,v:LOCKV,fw,rv}}
/* recipes that make T: its special recipe, or every normal pair */
const recipesOf=T=>T.rec?[{ings:T.rec.map(n=>CP[n]),special:1}]:(table().rv.get(T)||[]).map(e=>({ings:[e.a,e.b],differ:e.differ,special:e.special}));
const ingScore=p=>{const o=mine(p);return o&&o.held?0:o&&o.reg?1:usable(p)?2:3};
const sortRecipes=rs=>rs.sort((x,y)=>x.ings.reduce((s,p)=>s+ingScore(p),0)-y.ings.reduce((s,p)=>s+ingScore(p),0)||x.ings.reduce((s,p)=>s+p.l,0)-y.ings.reduce((s,p)=>s+p.l,0));

/* ---------- skills and inheritance ---------- */
function canInherit(T,s){const d=SK[s];if(!d)return{ok:false,why:"not a known skill"};
  if(!d[3])return{ok:false,why:"unique: never passed on"};
  const i=COMP.inheritElems.indexOf(d[0]);if(i<0)return d[0]==="spe"?{ok:false,why:"never passed on"}:{ok:true};
  return COMP.inheritTypes[T.inh][i]==="1"?{ok:true}:{ok:false,why:`${T.n} can't inherit ${ELN[d[0]]} skills`}}
const cantInherit=T=>COMP.inheritElems.filter((e,i)=>COMP.inheritTypes[T.inh][i]==="0").map(e=>ELN[e]);
const learnLv=(X,s)=>{const r=X.sk.find(([n])=>n===s);return r?(r[1]||X.l):null};
function hasNow(X,s){const o=mine(X);if(o&&o.sk&&o.sk.some(Boolean))return o.sk.includes(s);return X.sk.some(([n,l])=>n===s&&l===0)}
function getIng(p){const o=mine(p);if(o&&o.held)return{k:"held",y:0};if(o&&o.reg)return{k:"reg",y:o.cost||estCost(p),est:!o.cost};return{k:"none",y:0}}

/* how ingredient X can bring skill s into the fusion: has it, learns it by levelling, or gets it from its own fusion */
function carry(X,s,memo){const key=X.n+"|"+s;if(memo.has(key))return memo.get(key);let r=null;
  if(hasNow(X,s))r={how:"has",pts:3};
  else{const lv=learnLv(X,s);if(lv&&lvOk(lv))r={how:"level",lv,pts:2};
    else if(canInherit(X,s).ok){let best=null;
      for(const rc of recipesOf(X)){if(!rc.ings.every(usable))continue;const c=rc.ings.find(Y=>hasNow(Y,s))||rc.ings.find(Y=>{const l=learnLv(Y,s);return l&&lvOk(l)});if(!c)continue;
        const sc=rc.ings.reduce((t,p)=>t+ingScore(p),0)+(hasNow(c,s)?0:2);if(!best||sc<best.sc)best={sc,rc,c}}
      if(best)r={how:"fuse",pts:1,via:best.rc.ings,c:best.c,clv:hasNow(best.c,s)?0:learnLv(best.c,s)}}}
  memo.set(key,r);return r}

function buildPlans(T,want,S){const memo=new Map(),L=curLvl(),ign=PT.opts.ignore;
  const nat=[],inh=[],blocked=[];
  for(const s of want){const lv=learnLv(T,s);if(lv!=null)nat.push([s,lv]);else{const c=canInherit(T,s);c.ok?inh.push(s):blocked.push([s,c.why])}}
  const plans=[];let skipped=0;
  for(const rc of recipesOf(T)){const ok=rc.ings.every(usable);if(!ok&&!PT.opts.locked){skipped++;continue}
    const cov=inh.map(s=>{let b=null;for(const X of rc.ings){const c=carry(X,s,memo);if(c&&(!b||c.pts>b.c.pts||(c.pts===b.c.pts&&ingScore(X)<ingScore(b.X))))b={X,c}}return{s,b}});
    const pts=cov.reduce((t,c)=>t+(c.b?c.b.c.pts:0),0),miss=cov.filter(c=>!c.b).length;
    const gets=rc.ings.map(p=>({p,g:getIng(p)}));const cost=gets.reduce((t,x)=>t+x.g.y,0),unreg=gets.filter(x=>x.g.k==="none").length;
    plans.push({rc,ok,cov,pts,miss,cost,unreg,gets,start:S&&rc.ings.includes(S)?1:0})}
  plans.sort((x,y)=>(y.ok-x.ok)||(x.miss-y.miss)||(y.start-x.start)||(y.pts-x.pts)||(x.unreg-y.unreg)||(x.cost-y.cost)||(x.rc.ings.reduce((s,p)=>s+p.l,0)-y.rc.ings.reduce((s,p)=>s+p.l,0)));
  return{nat,inh,blocked,plans,skipped,tooHigh:!ign&&T.l>L}}

/* ---------- views ---------- */
const PANEL_IDS=["personas","persona","fuse"];
let listQ="",listA="",listMine=false;
const affCells=r=>COMP.elems.map((e,i)=>{const c=RES[r[i]]||RES["-"];return`<span class="af ${c[1]}" title="${ELN[e]}${c[2]?": "+c[2]:""}"><b>${ELS[e]}</b>${c[0]||"·"}</span>`}).join("");
const statusChip=p=>{const st=statusOf(p),o=mine(p);let h="";
  if(o)h+=`<span class="st mine">${o.held?"Carrying":"Registered"}${o.lvl?` · Lv ${o.lvl}`:""}</span>`;
  if(st.s==="lock")h+=`<span class="st lock">${esc(st.lk.when?`From ${st.lk.when}`:st.lk.dlc?"DLC":st.lk.req?`Request #${st.lk.req}`:"Locked")}</span>`;
  else if(st.s==="lvl")h+=`<span class="st lvl">Lv ${p.l} needed</span>`;
  return h};
const kindTag=p=>p.k==="s"?`<span class="kt">Special</span>`:p.k==="d"?`<span class="kt dlc">DLC</span>`:"";

function settingsHtml(){const from=atK();
  return `<div class="ptbar"><label class="sw"><input type="checkbox" data-opt="locked" ${PT.opts.locked?"checked":""}><span>Show locked</span></label>
<label class="sw"><input type="checkbox" data-opt="ignore" ${PT.opts.ignore?"checked":""}><span>Ignore game state</span></label>
<span class="ptnow">${PT.opts.ignore?"Planning past your progress: every Persona and level counts.":`At ${PT.dateK?`${Math.floor(PT.dateK/100)%100}/${PT.dateK%100} (set)`:from<99999999?`${Math.floor(from/100)%100}/${from%100} (from your ticks)`:"the end"}, Lv ${curLvl()}`}</span></div>`}
function setupHtml(){const dk=PT.dateK;const iso=k=>k?`${Math.floor(k/10000)}-${String(Math.floor(k/100)%100).padStart(2,"0")}-${String(k%100).padStart(2,"0")}`:"";
  return `<details class="ptset"><summary>Playthrough setup</summary><div class="ptgrid">
<div><h4>Game date</h4><p class="lead">Starts from your ticks. Set it to plan as if you were on another day.</p>
<label class="fld"><span>Date</span><input type="date" data-pt="date" min="2009-04-07" max="2010-03-05" value="${iso(dk)}"></label>${dk?` <button type="button" data-pt="dateclear">Use my ticks</button>`:""}</div>
<div><h4>DLC owned</h4>${COMP.packs.map(k=>`<label class="ck"><input type="checkbox" data-pack="${k.id}" ${PT.dlc[k.id]?"checked":""}><span>${esc(k.name)} <small>${k.personas.length} Personas</small></span></label>`).join("")}</div>
<div><h4>Elizabeth's requests done</h4><p class="lead">Only the ones whose reward unlocks a Persona.</p>${REQ_UNLOCKS.map(p=>`<label class="ck"><input type="checkbox" data-req="${p.u.n}" ${PT.req.includes(p.u.n)?"checked":""}><span>#${p.u.n} ${esc(p.u.item)} <small>unlocks ${esc(p.n)}</small></span></label>`).join("")}</div>
</div></details>`}

function renderPersonas(){const el=document.getElementById("personas");
  if(!el.dataset.built){el.dataset.built=1;
    el.innerHTML=`<h2>Personas</h2><div id="pset"></div><div id="psetup"></div>
<div class="filt"><input type="search" id="pq" placeholder="Search Persona or skill" aria-label="Search"><select id="pa" aria-label="Arcana"><option value="">All Arcana</option>${ARC_ORDER.map(a=>`<option>${a}</option>`).join("")}</select>
<label class="sw"><input type="checkbox" id="pm"><span>Mine only</span></label></div>
<div class="tw"><table class="plist"><thead><tr><th>Persona</th><th class="n">Lv</th><th class="afh">Affinities</th><th>Status</th></tr></thead><tbody id="prows"></tbody></table></div><p class="lead" id="phid"></p>`;
    el.querySelector("#pq").addEventListener("input",e=>{listQ=e.target.value.trim().toLowerCase();renderRows()});
    el.querySelector("#pa").addEventListener("change",e=>{listA=e.target.value;renderRows()});
    el.querySelector("#pm").addEventListener("change",e=>{listMine=e.target.checked;renderRows()})}
  document.getElementById("pset").innerHTML=settingsHtml();document.getElementById("psetup").innerHTML=setupHtml();renderRows()}
function renderRows(){let hid=0;
  const rows=COMP.personas.filter(p=>{if(listA&&p.a!==listA)return false;if(listMine&&!mine(p))return false;
    if(listQ&&!p.n.toLowerCase().includes(listQ)&&!p.sk.some(([s])=>s.toLowerCase().includes(listQ)))return false;
    if(!shown(p)){hid++;return false}return true});
  document.getElementById("prows").innerHTML=rows.map(p=>{const dim=!usable(p);
    return`<tr class="${dim?"dim":""}" style="--c:${ARC[p.a].c}"><td><span class="pill">${p.a}</span>${pn(p)}${kindTag(p)}</td><td class="n">${p.l}</td><td class="afc"><span class="afs">${affCells(p.r)}</span></td><td>${statusChip(p)}</td></tr>`}).join("")||`<tr><td colspan="4">Nothing matches.</td></tr>`;
  document.getElementById("phid").textContent=hid?`${hid} more you can't get yet are hidden. Turn on "Show locked" to see them.`:""}

function recipeRows(T,rs,limit){const out=[];let hidden=0;
  for(const rc of rs){const ok=rc.ings.every(usable);if(!ok&&!PT.opts.locked){hidden++;continue}out.push({rc,ok})}
  const n=out.length,cut=limit&&n>limit?out.slice(0,limit):out;
  return{html:cut.map(({rc,ok})=>`<li class="${ok?"":"dim"}">${rc.ings.map(p=>pn(p,usable(p)?(mine(p)?"own":""):"lk")).join(" + ")}${rc.differ?` <span class="flag" title="Guides give different rules for same-Arcana fusion. Check in game.">sources differ</span>`:""}${ok?"":` <small>${esc(rc.ings.filter(p=>!usable(p)).map(whyText).join("; "))}</small>`}</li>`).join(""),n,hidden,more:n-cut.length}}

function renderPersona(slug){const el=document.getElementById("persona");const p=BYSLUG[slug];
  if(!p){el.innerHTML=`<p class="lead">No Persona by that name. <a href="#personas">All Personas</a></p>`;return}
  const A=ARC[p.a],st=statusOf(p),o=mine(p)||{},L=curLvl();
  const statMax=99;
  const skillRows=p.sk.map(([s,l])=>{const d=SK[s]||[];return`<tr><td class="n">${l?l:"Base"}</td><td>${esc(s)}${d[3]?"":` <span class="flag">unique</span>`}</td><td>${ELN[d[0]]||""}</td><td class="n">${esc(d[1]||"")}</td><td>${esc(d[2]||"Effect not found")}</td></tr>`}).join("")+
    (p.th||[]).map(s=>{const d=SK[s]||[];return`<tr class="th"><td class="n">Theurgy</td><td>${esc(s)}</td><td>${ELN[d[0]]||""}</td><td class="n">${esc(d[1]||"")}</td><td>${esc(d[2]||"")}</td></tr>`}).join("");
  const no=cantInherit(p);
  const rs=sortRecipes(recipesOf(p));const R=recipeRows(p,rs,12);
  // what it can become
  const fw=(table().fw.get(p)||[]).filter(e=>!e.special||e.r.rec.length===2);
  const groups=new Map();let fwHidden=0;
  for(const e of fw){const partner=e.a===p?e.b:e.a;const vis=(usable(partner)&&usable(e.r))||PT.opts.locked;if(!vis){fwHidden++;continue}
    if(!groups.has(e.r))groups.set(e.r,[]);groups.get(e.r).push({partner,e})}
  const gl=[...groups].sort((x,y)=>x[0].l-y[0].l);
  const becomes=gl.map(([r,ps])=>`<li class="${usable(r)?"":"dim"}"><span class="res">${pn(r)} <small>${r.a} · Lv ${r.l}${ps[0].e.special?" · special":""}</small></span><span class="with">with ${ps.sort((a,b)=>ingScore(a.partner)-ingScore(b.partner)||a.partner.l-b.partner.l).map(x=>pn(x.partner,usable(x.partner)?(mine(x.partner)?"own":""):"lk")+(x.e.differ?`<sup class="flag" title="Guides differ on same-Arcana results">?</sup>`:"")).join(", ")}</span></li>`).join("");
  const partOf=(PART_OF.get(p.n)||[]).filter(r=>r.rec.length>2).map(r=>`<li><span class="res">${pn(r)} <small>${r.a} · Lv ${r.l} · special</small></span><span class="with">with ${r.rec.filter(x=>x!==p.n).map(x=>pn(x,usable(CP[x])?(mine(CP[x])?"own":""):"lk")).join(" + ")}</span></li>`).join("");
  const skOpts=(o.sk&&o.sk.length?o.sk:p.sk.filter(([s,l])=>!l).map(([s])=>s));
  el.innerHTML=`<div class="ph" style="--c:${A.c}"><a href="#personas" class="back">All Personas</a>
<div class="phh"><span class="pill">${p.a}</span><h2>${esc(p.n)}</h2><span class="lvb">LV ${p.l}</span>${kindTag(p)}${statusChip(p)}</div>
${st.s!=="ok"?`<p class="why">${esc(whyText(p))}${st.s==="lock"&&st.lk.day?` · <a href="#day-${st.lk.day}">see the day</a>`:""}</p>`:""}
${p.u&&p.u.t==="dlc"?`<p class="lead">From the ${esc(PACK[p.u.pack].name)}: summon it from the compendium once installed. <span class="unsure">Whether DLC Personas work as fusion ingredients is confirmed only for Satanael.</span></p>`:""}
${(p.x||[]).map(x=>`<p class="unsure">${esc(x)}</p>`).join("")}</div>
<div class="pgrid" style="--c:${A.c}">
<section class="card"><h3>Stats</h3><div class="stats">${p.st.map((v,i)=>`<span class="sn">${STATS[i]}</span><span class="sb"><i style="width:${Math.min(100,v/statMax*100)}%"></i></span><span class="sv">${v}</span>`).join("")}</div>
<h3>Affinities</h3><div class="afs big">${affCells(p.r)}</div></section>
<section class="card wide"><h3>Skills</h3><div class="tw"><table class="sk"><thead><tr><th class="n">Lv</th><th>Skill</th><th>Type</th><th class="n">Cost</th><th>Effect</th></tr></thead><tbody>${skillRows}</tbody></table></div>
<p class="lead">Inherits: ${no.length?`can't take ${no.join(", ")} skills.`:"any element."}${p.h?` Heart item: ${esc(p.h[0])}${p.h[1]?`, at Lv ${p.h[1]} <span class="unsure">(level from one data set)</span>`:""}.`:" No heart item."}</p></section>
<section class="card"><h3>In my playthrough</h3>
<div class="own" data-n="${esc(p.n)}"><label class="ck"><input type="checkbox" data-own="reg" ${o.reg?"checked":""}><span>Registered in my compendium</span></label>
<label class="ck"><input type="checkbox" data-own="held" ${o.held?"checked":""}><span>Carrying it now</span></label>
<div class="ofl"><label class="fld"><span>Level</span><input type="number" inputmode="numeric" min="1" max="99" data-own="lvl" value="${o.lvl||""}" placeholder="${p.l}"></label>
<label class="fld"><span>Summon cost</span><input type="number" inputmode="numeric" min="0" data-own="cost" value="${o.cost||""}" placeholder="${estCost(p)}"></label></div>
<p class="lead">Leave cost empty to use the estimate, ${yen(estCost(p))} at base stats. <span class="unsure">Formula from a fan tool; it matches the prices guides quote.</span></p>
<h4>Its skills</h4><div class="osk">${Array.from({length:8},(_,i)=>`<input list="sknames" data-sk="${i}" value="${esc((o.sk||[])[i]||"")}" placeholder="${esc(i<skOpts.length?skOpts[i]:"empty")}" aria-label="Skill ${i+1}">`).join("")}</div>
<p class="lead">Empty means its base skills. The builder uses these as what it can pass on.</p></div>
<p><a class="btn" href="#fuse" data-plan="${esc(p.n)}">Plan a build to ${esc(p.n)}</a></p></section>
<section class="card"><h3>How to make it</h3>${p.rec?`<p class="lead">Special fusion only.</p>`:""}<ul class="rl">${R.html||"<li>No recipe you can use yet.</li>"}</ul>
${R.more?`<p class="lead">${R.more} more. <a href="#fuse" data-make="${esc(p.n)}">See them all</a></p>`:""}${R.hidden?`<p class="lead">${R.hidden} more need Personas you can't get yet.</p>`:""}</section>
<section class="card wide"><h3>What it can become</h3><ul class="bl">${becomes||"<li>Nothing you can make yet.</li>"}${partOf}</ul>${fwHidden?`<p class="lead">${fwHidden} more need a partner or result you can't get yet.</p>`:""}</section>
</div>`}

function planHtml(T,pl,i){const rc=pl.rc;const steps=[];const shop=[];const missing=[];
  for(const {p,g} of pl.gets){if(g.k==="held")steps.push(`Use the ${pn(p)} you're carrying.`);
    else if(g.k==="reg"){steps.push(`Summon ${pn(p)} from the compendium.`);shop.push([p,g])}
    else missing.push(p)}
  for(const c of pl.cov){if(!c.b)continue;const {X,c:w}=c.b;
    if(w.how==="level")steps.push(`Level ${pn(X)} to ${w.lv} so it learns ${esc(c.s)}.`);
    else if(w.how==="fuse")steps.push(`Make ${pn(X)} from ${w.via.map(v=>pn(v)).join(" + ")} and pass ${esc(c.s)} on from ${pn(w.c)}${w.clv?` (level it to ${w.clv} first)`:""}.`)}
  const pick=pl.cov.filter(c=>c.b).map(c=>c.s);
  steps.push(`Fuse ${rc.ings.map(p=>pn(p)).join(" + ")} into ${pn(T)}${pick.length?` and pick ${pick.map(esc).join(", ")}`:""}.`);
  const total=shop.reduce((t,[,g])=>t+g.y,0);
  return`<li class="plan${pl.ok?"":" dim"}"><div class="plh"><b>${i+1}</b>${rc.ings.map(p=>pn(p,mine(p)?"own":usable(p)?"":"lk")).join(" + ")}${rc.special?` <span class="kt">Special</span>`:""}${rc.differ?` <span class="flag">sources differ</span>`:""}
<span class="cov">${pl.cov.length?`${pl.cov.length-pl.miss}/${pl.cov.length} skills`:""}</span></div>
${pl.ok?"":`<p class="why">${esc(rc.ings.filter(p=>!usable(p)).map(p=>`${p.n}: ${whyText(p)}`).join("; "))}</p>`}
<ol>${steps.map(s=>`<li>${s}</li>`).join("")}</ol>
${pl.miss?`<p class="unsure">No ingredient here can bring ${pl.cov.filter(c=>!c.b).map(c=>esc(c.s)).join(", ")}. A skill card would.</p>`:""}
<table class="shop"><tbody>${shop.map(([p,g])=>`<tr><td>Summon ${esc(p.n)}</td><td class="n">${yen(g.y)}${g.est?" est.":""}</td></tr>`).join("")}
${missing.map(p=>`<tr class="miss"><td>Not registered: ${pn(p)} <small>${p.rec?"special fusion":"fuse it or get its card"}</small></td><td class="n">?</td></tr>`).join("")}
<tr class="tot"><td>Total yen${missing.length?" (plus what's missing)":""}</td><td class="n">${yen(total)}</td></tr></tbody></table></li>`}

function renderFuse(){const el=document.getElementById("fuse");
  if(!el.dataset.built){el.dataset.built=1;
    el.innerHTML=`<h2>Fuse</h2><div id="fset"></div>
<section class="card"><h3>Builder</h3><p class="lead">Pick a target, the skills you want on it, and a Persona to start from if you have one. Plans use what you carry and have registered first.</p>
<div class="bform"><label class="fld"><span>Target</span><input list="pnames" id="bt" placeholder="Any Persona"></label>
<label class="fld"><span>Start from</span><input list="pnames" id="bs" placeholder="Optional"></label>
<label class="fld"><span>Add a skill</span><input list="sknames" id="bk" placeholder="Skill name"></label></div>
<div class="bsk" id="bsk"></div><div id="bout"></div></section>
<section class="card"><h3>Calculator</h3><div class="bform"><label class="fld"><span>Persona A</span><input list="pnames" id="ca"></label><label class="fld"><span>Persona B</span><input list="pnames" id="cb"></label></div><div id="cout"></div>
<div class="bform"><label class="fld"><span>Make</span><input list="pnames" id="cm" placeholder="Recipes for a Persona"></label></div><div id="mout"></div></section>`;
    const val=id=>{const v=el.querySelector(id).value.trim();return CP[v]?v:""};
    el.querySelector("#bt").addEventListener("change",()=>{PT.plan.t=val("#bt");ptSave();renderBuild()});
    el.querySelector("#bs").addEventListener("change",()=>{PT.plan.s=val("#bs");ptSave();renderBuild()});
    el.querySelector("#bk").addEventListener("change",e=>{const v=e.target.value.trim();if(SK[v]&&!PT.plan.sk.includes(v)&&PT.plan.sk.length<8){PT.plan.sk.push(v);ptSave()}e.target.value="";renderBuild()});
    el.querySelector("#bsk").addEventListener("click",e=>{const b=e.target.closest("[data-rm]");if(!b)return;PT.plan.sk=PT.plan.sk.filter(s=>s!==b.dataset.rm);ptSave();renderBuild()});
    for(const id of ["#ca","#cb"])el.querySelector(id).addEventListener("change",()=>{PT.calc.a=val("#ca");PT.calc.b=val("#cb");ptSave();renderCalc()});
    el.querySelector("#cm").addEventListener("change",()=>{PT.calc.m=val("#cm");ptSave();renderCalc()});
    el.addEventListener("click",e=>{const b=e.target.closest("[data-settarget]");if(!b)return;PT.plan.t=b.dataset.settarget;ptSave();renderFuse()})}
  document.getElementById("fset").innerHTML=settingsHtml();
  el.querySelector("#bt").value=PT.plan.t;el.querySelector("#bs").value=PT.plan.s;
  el.querySelector("#ca").value=PT.calc.a;el.querySelector("#cb").value=PT.calc.b;el.querySelector("#cm").value=PT.calc.m;
  renderBuild();renderCalc()}

function renderCalc(){const el=document.getElementById("fuse");const A=CP[PT.calc.a],B=CP[PT.calc.b];let h="";
  if(A&&B){const r=fuse(A,B,!!PT.opts.ignore);
    h=r?`<p class="calc">${pn(A)} + ${pn(B)} = ${pn(r.p)} <small>${r.p.a} · Lv ${r.p.l}${r.special?" · special":""}</small>${r.differ?` <span class="flag">sources differ</span>`:""}</p>${!usable(r.p)?`<p class="why">${esc(whyText(r.p))}</p>`:""}${[A,B].filter(p=>!usable(p)).map(p=>`<p class="why">${esc(p.n)}: ${esc(whyText(p))}</p>`).join("")}`
      :`<p class="lead">These two don't fuse into anything${PT.opts.ignore?"":" you can get yet"}.</p>`;
    if(r&&r.differ)h+=`<p class="unsure">Same-Arcana fusion: guides give different rules, so check this one in game.</p>`}
  el.querySelector("#cout").innerHTML=h;
  const M=CP[PT.calc.m];
  if(M){const R=recipeRows(M,sortRecipes(recipesOf(M)),0);el.querySelector("#mout").innerHTML=`<ul class="rl">${R.html||"<li>No recipe you can use yet.</li>"}</ul>${R.hidden?`<p class="lead">${R.hidden} more need Personas you can't get yet.</p>`:""}`}
  else el.querySelector("#mout").innerHTML=""}

function renderBuild(){const el=document.getElementById("fuse");const T=CP[PT.plan.t],S=CP[PT.plan.s],want=PT.plan.sk;
  el.querySelector("#bsk").innerHTML=want.map(s=>`<button type="button" class="skc" data-rm="${esc(s)}" title="Remove">${esc(s)} <small>${ELN[(SK[s]||[])[0]]||""}</small> ×</button>`).join("");
  const out=el.querySelector("#bout");
  if(!T&&!want.length){out.innerHTML=S?`<p class="lead">See what ${pn(S)} can become on its page, or add a target or skills.</p>`:"";return}
  if(!T){/* skills only: who learns them, and which targets can hold them all */
    const learners=want.map(s=>{const ls=COMP.personas.filter(p=>learnLv(p,s)!=null&&shown(p)).sort((a,b)=>learnLv(a,s)-learnLv(b,s));
      return`<li><b>${esc(s)}</b> <small>${ELN[(SK[s]||[])[0]]||""}${SK[s]&&!SK[s][3]?" · unique":""}</small>: ${ls.slice(0,10).map(p=>`${pn(p,usable(p)?(mine(p)?"own":""):"lk")} <small>${learnLv(p,s)}</small>`).join(", ")||"nobody you can get yet"}${ls.length>10?` <small>+${ls.length-10}</small>`:""}</li>`}).join("");
    const fits=COMP.personas.filter(p=>shown(p)&&want.every(s=>learnLv(p,s)!=null||canInherit(p,s).ok)).map(p=>({p,n:want.filter(s=>learnLv(p,s)!=null).length}))
      .sort((a,b)=>usable(b.p)-usable(a.p)||b.n-a.n||b.p.l-a.p.l).slice(0,12);
    out.innerHTML=`<h4>Who learns them</h4><ul class="bl">${learners}</ul><h4>Targets that can hold all of them</h4><ul class="rl">${fits.map(({p,n})=>`<li class="${usable(p)?"":"dim"}">${pn(p)} <small>${p.a} · Lv ${p.l}${n?` · learns ${n} itself`:""}</small> <button type="button" class="sm" data-settarget="${esc(p.n)}">Plan</button></li>`).join("")||"<li>None you can get yet.</li>"}</ul>`;return}
  const B=buildPlans(T,want,S);let h="";
  if(B.tooHigh)h+=`<p class="why">You need level ${T.l} to fuse ${esc(T.n)}. Turn on "Ignore game state" to plan past it.</p>`;
  if(!usable(T)&&statusOf(T).s==="lock")h+=`<p class="why">${esc(whyText(T))}. Turn on "Ignore game state" to plan past it.</p>`;
  if(B.nat.length)h+=`<p>${esc(T.n)} learns ${B.nat.map(([s,l])=>`${esc(s)} ${l===T.l?"at base":`at Lv ${l}`}`).join(", ")} itself.</p>`;
  if(B.blocked.length)h+=`<p class="why">${B.blocked.map(([s,w])=>`${esc(s)}: ${esc(w)}`).join(". ")}. Only a skill card can add ${B.blocked.length>1?"these":"it"}.</p>`;
  const innate=T.sk.filter(([s,l])=>!l).length;
  if(B.inh.length){h+=`<p class="lead">To pass on: ${B.inh.map(esc).join(", ")}. ${esc(T.n)} starts with ${innate} skill${innate===1?"":"s"}; 8 is the most. <span class="unsure">How many skills a fusion passes on is not confirmed: one guide says it grows with ingredient level, another says up to 4.</span></p>`}
  if(S&&!B.plans.some(p=>p.start))h+=`<p class="lead">No direct recipe for ${esc(T.n)} uses ${esc(S.n)}. Its page shows what it can become.</p>`;
  const top=B.plans.slice(0,6);
  h+=top.length?`<ol class="plans">${top.map((pl,i)=>planHtml(T,pl,i)).join("")}</ol>`:`<p class="why">No recipe you can use yet${B.skipped?`: ${B.skipped} need Personas you can't get. Turn on "Show locked" to see them`:""}.</p>`;
  if(B.plans.length>top.length)h+=`<p class="lead">${B.plans.length-top.length} more recipes rank lower. Every recipe is on <a href="#p/${T.slug}">${esc(T.n)}'s page</a>.</p>`;
  out.innerHTML=h}

/* the views repaint after ticks, level or playthrough changes */
function paintComp(){refreshLocks();const h=decodeURIComponent(location.hash.slice(1));
  if(!document.getElementById("personas").hidden)renderPersonas();
  if(!document.getElementById("persona").hidden&&h.startsWith("p/"))renderPersona(h.slice(2));
  if(!document.getElementById("fuse").hidden)renderFuse()}
function compEvents(){
  document.getElementById("pnames").innerHTML=COMP.personas.map(p=>`<option value="${esc(p.n)}">`).join("");
  document.getElementById("sknames").innerHTML=Object.keys(SK).sort().map(s=>`<option value="${esc(s)}">`).join("");
  const m=document.querySelector("main");
  m.addEventListener("change",e=>{const t=e.target;
    if(t.dataset.opt){PT.opts[t.dataset.opt]=t.checked;ptSave();paint();return}
    if(t.dataset.pack){PT.dlc[t.dataset.pack]=t.checked;ptSave();paint();return}
    if(t.dataset.req){const n=+t.dataset.req;PT.req=PT.req.filter(x=>x!==n);if(t.checked)PT.req.push(n);ptSave();paint();return}
    if(t.dataset.pt==="date"){const v=t.value;PT.dateK=v?+v.replace(/-/g,""):null;ptSave();paint();return}
    const own=t.closest(".own");if(own){const n=own.dataset.n;
      if(t.dataset.own==="reg"||t.dataset.own==="held")setOwn(n,{[t.dataset.own]:t.checked});
      else if(t.dataset.own){const o=PT.own[n]||{};const v=Math.round(+t.value);setOwn(n,{[t.dataset.own]:v>0?v:null,reg:o.reg||!o.held})}
      else if(t.dataset.sk){const o=PT.own[n]||{};const sk=(o.sk||[]).slice();while(sk.length<8)sk.push("");const v=t.value.trim();sk[+t.dataset.sk]=SK[v]?v:"";
        if(v&&!SK[v])t.value="";setOwn(n,{sk:sk.some(Boolean)?sk:[],reg:o.reg||!o.held,held:o.held})}
      paint()}});
  m.addEventListener("click",e=>{const t=e.target.closest("[data-pt=dateclear],[data-plan],[data-make]");if(!t)return;
    if(t.dataset.pt==="dateclear"){PT.dateK=null;ptSave();paint()}
    else if(t.dataset.plan){PT.plan.t=t.dataset.plan;ptSave()}
    else if(t.dataset.make){PT.calc.m=t.dataset.make;ptSave()}})}
