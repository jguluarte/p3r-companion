/* ---------- compendium: reference data shared by every playthrough ---------- */
const COMP=JSON.parse(document.getElementById("comp").textContent);
const SK=Object.assign(Object.create(null),COMP.skills);
const ELN={sla:"Slash",str:"Strike",pie:"Pierce",fir:"Fire",ice:"Ice",ele:"Elec",win:"Wind",lig:"Light",dar:"Dark",alm:"Almighty",ail:"Ailment",rec:"Recovery",sup:"Support",pas:"Passive",spe:"Special"};
const ELS={sla:"Sl",str:"Stk",pie:"Pi",fir:"Fi",ice:"Ic",ele:"El",win:"Wi",lig:"Li",dar:"Da",alm:"Al"};
const RES={w:["Wk","weak","Weak"],s:["Rs","res","Resist"],n:["Nu","nul","Null"],r:["Rp","rep","Repel"],d:["Dr","drn","Drain"],"-":["","",""]};
const STATS=["St","Ma","En","Ag","Lu"];
const slugOf=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const CP=Object.create(null),BYSLUG=Object.create(null),NORM=Object.create(null),CPL=Object.create(null),SKL=Object.create(null);
/* normal fusion results: regular Personas, and DLC Personas without a special recipe once their pack is installed */
COMP.personas.forEach(p=>{p.ai=COMP.arcana.indexOf(p.a);p.slug=slugOf(p.n);CP[p.n]=p;BYSLUG[p.slug]=p;CPL[p.n.toLowerCase()]=p;
  if(p.k==="n"||(p.k==="d"&&!p.rec))(NORM[p.a]=NORM[p.a]||[]).push(p)});
for(const a in NORM)NORM[a].sort((x,y)=>x.l-y.l);
for(const s in SK)SKL[s.toLowerCase()]=s;
const findP=v=>{v=String(v||"").trim();return CP[v]||CPL[v.toLowerCase()]||null};
const findS=v=>{v=String(v||"").trim();return SK[v]?v:SKL[v.toLowerCase()]||null};
const PACK=Object.create(null);for(const k of COMP.packs)PACK[k.id]=k;
const PAIR_SPECIAL=new Map();for(const p of COMP.personas)if(p.rec&&p.rec.length===2)PAIR_SPECIAL.set([...p.rec].sort().join("|"),p);
const PART_OF=new Map();for(const p of COMP.personas)if(p.rec)for(const x of p.rec){if(!PART_OF.has(x))PART_OF.set(x,[]);PART_OF.get(x).push(p)}
const REQ_UNLOCKS=COMP.personas.filter(p=>p.u&&p.u.t==="req").sort((a,b)=>a.u.n-b.u.n);
const estCost=p=>{const s=p.st.reduce((a,b)=>a+b,0);return 2000+s*s};
const yen=n=>"¥"+n.toLocaleString("en-US");
const more=(n,one,many)=>`${n} ${n===1?one:many}`;
const pn=(n,extra)=>{const p=typeof n==="string"?CP[n]:n;if(!p)return esc(n);return`<a class="pn${extra?" "+extra:""}" href="#p/${p.slug}" style="--c:${ARC[p.a].c}">${esc(p.n)}</a>`};
const lsum=ps=>ps.reduce((s,p)=>s+p.l,0);

/* Tartarus guardian items: open at the schedule's first "Reach floor" past that floor */
const floorIts=order.map(it=>{const m=it.t.match(/^Reach floor (\d+)/);return m?{it,f:+m[1]}:null}).filter(Boolean);
for(const p of COMP.personas)if(p.u&&p.u.t==="floor"){const fi=floorIts.find(x=>x.f>p.u.f);
  if(fi){GATES[p.n]={it:fi.it,why:`${p.u.item}, Tartarus ${p.u.f}F guardian (Game Rant, fan data)`};addUnl(fi.it,p.n)}}

/* ---------- playthrough: his copy of the compendium, progress and settings ---------- */
const PTKEY="p3r-pt-v1";
const START="Orpheus";/* the protagonist's first Persona: counts as carried until he says otherwise */
const ptBlank=()=>({v:1,t:0,own:{},req:[],dlc:{},dateK:null,opts:{locked:false,ignore:false},plan:{t:"",s:"",sk:[]},calc:{a:"",b:"",m:""}});
/* reads saved data field by field, so a damaged save falls back to blanks instead of breaking the page */
function ptLoad(raw){const v=JSON.parse(raw),b=ptBlank();
  const obj=x=>!!x&&typeof x==="object"&&!Array.isArray(x),num=x=>{x=Math.round(+x);return x>0&&x<1e7?x:null},name=x=>typeof x==="string"&&CP[x]?x:"";
  if(!obj(v))throw new Error("not a playthrough");
  b.t=Math.min(+v.t||0,Date.now()+864e5);
  if(obj(v.own))for(const n of Object.keys(v.own)){const o=v.own[n];if(!CP[n]||!obj(o))continue;
    const c=Math.round(+o.cost);b.own[n]={reg:!!o.reg,held:!!o.held,lvl:num(o.lvl)&&num(o.lvl)<100?num(o.lvl):null,cost:o.cost!==null&&o.cost!==""&&c>=0&&c<1e7?c:null,sk:Array.isArray(o.sk)?o.sk.slice(0,8).map(s=>SK[s]?s:""):[]}}
  if(Array.isArray(v.req))b.req=v.req.map(Number).filter(n=>REQ_UNLOCKS.some(p=>p.u.n===n));
  if(obj(v.dlc))for(const k of Object.keys(v.dlc))if(PACK[k])b.dlc[k]=!!v.dlc[k];
  const dk=Math.round(+v.dateK);b.dateK=dk>=20090407&&dk<=20100305?dk:null;
  if(obj(v.opts)){b.opts.locked=!!v.opts.locked;b.opts.ignore=!!v.opts.ignore}
  if(obj(v.plan)){b.plan.t=name(v.plan.t);b.plan.s=name(v.plan.s);b.plan.sk=Array.isArray(v.plan.sk)?v.plan.sk.filter(s=>SK[s]).slice(0,8):[]}
  if(obj(v.calc)){b.calc.a=name(v.calc.a);b.calc.b=name(v.calc.b);b.calc.m=name(v.calc.m)}
  return b}
let PT=ptBlank();
try{const raw=localStorage.getItem(PTKEY);if(raw)PT=ptLoad(raw)}catch(e){}
let ptRef=null,ptTimer=null;
function ptSave(){PT.t=Date.now();try{localStorage.setItem(PTKEY,JSON.stringify(PT))}catch(e){}clearTimeout(ptTimer);if(ptRef)ptTimer=setTimeout(ptPush,800)}
async function ptPush(){if(!ptRef)return;try{await ptRef.set({json:JSON.stringify(PT),t:PT.t})}catch(e){syncEl.textContent="Saved on this device. Account sync failed."}}
function ptSync(d,id){ptRef=d.doc("data/users/"+id+"/p3rpt");
  ptRef.onSnapshot(s=>{if(s.metadata&&s.metadata.fromCache)return;const v=s.exists?s.data():null;
    if(v&&v.t>PT.t){let n=null;try{n=ptLoad(v.json)}catch(e){}
      if(!n){if(PT.t>0)ptPush();return}
      n.t=Math.min(+v.t||0,Date.now()+864e5);PT=n;try{localStorage.setItem(PTKEY,JSON.stringify(PT))}catch(e){}
      refreshLocks();paint()}
    else if(PT.t>0&&(!v||v.t<PT.t))ptPush()},()=>{})}
/* his entry for a Persona: registered or carried. Orpheus counts as carried until he changes it */
function mine(p){const o=PT.own[p.n];if(o)return o.reg||o.held?o:null;return p.n===START?{held:true,def:true}:null}
function setOwn(n,patch){const o=Object.assign({},mine(CP[n])||{},patch);delete o.def;
  if(!o.reg&&!o.held&&n!==START)delete PT.own[n];else PT.own[n]=o;refreshLocks();ptSave()}

/* ---------- progress: what he can get at this point of the game ---------- */
const progK=()=>PT.dateK||atK();
let LOCK=new Map(),LOCKV=0;
/* a DLC pack he hasn't marked as owned: never usable, even when planning past his progress */
const dlcOff=p=>p.k==="d"&&!!p.u&&p.u.t==="dlc"&&!PT.dlc[p.u.pack]&&!mine(p);
function lockOf(p){if(typeof p==="string")p=CP[p];if(!p)return null;if(LOCK.has(p.n))return LOCK.get(p.n);
  let r=null;const u=p.u;const g=GATES[p.n];
  if(mine(p))r=null;/* registered or carried proves it's unlocked */
  else if(u&&u.t==="dlc")r=PT.dlc[u.pack]?null:{why:`${PACK[u.pack].name} (DLC, not marked as owned)`,k:9e9,dlc:u.pack};
  else if(g&&g.it&&!gateOpen(g))r={why:g.why,when:gateMd(g),k:gateK(g),day:g.it.day.k};
  else if(u&&u.t==="req"&&!PT.req.includes(u.n))r={why:`Elizabeth's request #${u.n} (${u.item})`,k:9e9,req:u.n};
  else if(p.rec){for(const x of p.rec){const w=lockOf(x);if(w&&(!r||w.k>r.k))r={...w,why:`${x}, which needs ${w.why}`}}}
  LOCK.set(p.n,r);return r}
function refreshLocks(){LOCK=new Map();LOCKV++}
const available=n=>!lockOf(n);
const lockWhy=n=>lockOf(n);
/* ok: can get now. lvl: above his level. lock: an event, request or DLC first.
   DLC Personas are summoned, with no level requirement */
function statusOf(p){const lk=lockOf(p);if(lk)return{s:"lock",lk};if(p.k!=="d"&&p.l>curLvl()&&!mine(p))return{s:"lvl"};return{s:"ok"}}
const lvOk=lv=>PT.opts.ignore||lv<=curLvl();
const shown=p=>PT.opts.ignore||PT.opts.locked||statusOf(p).s==="ok"||!!mine(p);
const usable=p=>!dlcOff(p)&&(PT.opts.ignore||!!mine(p)||statusOf(p).s==="ok");
const whyText=p=>{const st=statusOf(p);return st.s==="lock"?`Locked: ${st.lk.why}${st.lk.when?`, from ${st.lk.when}`:""}${p.k!=="d"&&p.l>curLvl()?`; you also need to be Lv ${p.l}`:""}`:st.s==="lvl"?`Needs your level ${p.l}`:""};
/* lowercase a leading "Needs …" only; names (Personas, Arcana, people) keep their capital */
const lowFirst=t=>/^Needs /.test(t)?"n"+t.slice(1):t;
/* one sentence: "X is locked: ..." or "X needs your level N" */
const whySentence=p=>{const st=statusOf(p);return st.s==="lock"?`${p.n} is locked: ${whyText(p).replace(/^Locked: /,"")}`:st.s==="lvl"?`${p.n} needs your level ${p.l}`:""};
const whyFor=ps=>ps.filter(p=>!usable(p)).map(p=>`${p.n}: ${lowFirst(whyText(p).replace(/^Locked: /,""))}`).join("; ");

/* ---------- fusion ---------- */
/* Two Arcana: the chart gives the Arcana; the result is the lowest Persona of it at or above
   floor(average base level)+1. Past the highest one, the fan data gives the highest (not confirmed by a guide).
   Same Arcana: the highest Persona at or below average+1, never an ingredient.
   Special-fusion Personas are never normal results; locked ones are skipped until unlocked. */
function fuse(A,B,ign){if(A===B)return null;
  const sp=PAIR_SPECIAL.get([A.n,B.n].sort().join("|"));if(sp)return{p:sp,special:1};
  const ra=COMP.chart[A.ai][B.ai];if(ra<0)return null;
  const list=NORM[COMP.arcana[ra]]||[],s=A.l+B.l;const ok=p=>p!==A&&p!==B&&!dlcOff(p)&&(ign||!lockOf(p));
  const tag=r=>{if(r&&r.p.k==="d")r.dlcr=1;return r};
  if(A.a!==B.a){const t=Math.floor(s/2)+1;let top=null;for(const p of list){if(!ok(p))continue;if(p.l>=t)return tag({p});top=p}return tag(top?{p:top,cap:1}:null)}
  let r=null,a=null,b=null;
  for(let i=list.length-1;i>=0;i--){const p=list[i];if(!ok(p))continue;if(!r&&2*p.l<=s+2)r=p;if(!a&&2*p.l<s)a=p;if(!b&&p.l<=Math.floor(s/2))b=p}
  return tag(r?{p:r,same:1,differ:a!==r||b!==r}:null)}
const TBS={};
function table(ign){ign=ign===undefined?!!PT.opts.ignore:!!ign;const c=TBS[ign];if(c&&c.v===LOCKV)return c;
  const fw=new Map(),rv=new Map(),ps=COMP.personas,add=(m,k,e)=>{let l=m.get(k);if(!l)m.set(k,l=[]);l.push(e)};
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const r=fuse(ps[i],ps[j],ign);if(!r)continue;
    const e={a:ps[i],b:ps[j],r:r.p,special:r.special,differ:r.differ,cap:r.cap,dlcr:r.dlcr};add(fw,ps[i],e);add(fw,ps[j],e);add(rv,r.p,e)}
  return TBS[ign]={v:LOCKV,fw,rv}}
/* recipes that make T: its special recipe, or every normal pair */
const recipesOf=(T,ign)=>T.rec?[{ings:T.rec.map(n=>CP[n]),special:1}]:(table(ign).rv.get(T)||[]).map(e=>({ings:[e.a,e.b],differ:e.differ,special:e.special,cap:e.cap,dlcr:e.dlcr}));
const ingScore=p=>{const o=mine(p);return o&&o.held?0:o&&o.reg?1:usable(p)?2:3};
const sortRecipes=rs=>rs.sort((x,y)=>x.ings.reduce((s,p)=>s+ingScore(p),0)-y.ings.reduce((s,p)=>s+ingScore(p),0)||lsum(x.ings)-lsum(y.ings));
/* a locked Persona has no recipes while locks count; with "show locked" on, list the ones that open later */
const recipesFor=T=>{const lockedT=!PT.opts.ignore&&!T.rec&&statusOf(T).s==="lock";return{rs:sortRecipes(recipesOf(T,lockedT&&PT.opts.locked?true:undefined)),lockedT}};

/* ---------- skills and inheritance ---------- */
function canInherit(T,s){const d=SK[s];if(!d)return{ok:false,why:"not a known skill"};
  if(!d[3])return{ok:false,why:"never passed on by fusion"};
  const i=COMP.inheritElems.indexOf(d[0]);if(i<0)return d[0]==="spe"?{ok:false,why:"no fusion passes it on"}:{ok:true};
  return COMP.inheritTypes[T.inh][i]==="1"?{ok:true}:{ok:false,why:`${T.n} can't inherit ${ELN[d[0]]} skills`}}
const cantInherit=T=>COMP.inheritElems.filter((e,i)=>COMP.inheritTypes[T.inh][i]==="0").map(e=>ELN[e]);
const learnLv=(X,s)=>{const r=X.sk.find(([n])=>n===s);return r?(r[1]||X.l):null};
/* skills X has now: the ones he entered; else its base skills plus what it learned by the level he entered */
function hasNow(X,s){const o=mine(X);if(o&&o.sk&&o.sk.some(Boolean))return o.sk.includes(s);
  const at=(o&&o.lvl)||0;return X.sk.some(([n,l])=>n===s&&(l===0||l<=at))}
/* how he gets X: carrying it (or starting the build from it), registered (summon for yen),
   a DLC Persona from a pack he owns (summon), or not at all */
const dlcOwned=p=>p.k==="d"&&!!p.u&&p.u.t==="dlc"&&!!PT.dlc[p.u.pack];
function getIng(p,S){const o=mine(p),start=S&&p===S?1:0;
  if(o&&o.held)return{k:"held",y:0,reg:!!o.reg,start};
  if(o&&o.reg)return{k:"reg",y:o.cost||estCost(p),est:!o.cost,hi:!o.cost&&!!o.lvl&&o.lvl>p.l,start};
  if(dlcOwned(p))return{k:"reg",y:estCost(p),est:1,dlc:1,start};
  if(start)return{k:"held",y:0,start};
  return{k:"none",y:0}}
/* what X brings to a fusion without help: a skill his copy has, or one it learns at a level he can reach */
function direct(X,s){if(hasNow(X,s))return{how:"has"};const lv=learnLv(X,s);if(!lv||!lvOk(lv))return null;
  /* with its skills entered, a skill learned at or below its level was dropped: levelling won't bring it back */
  const o=mine(X);if(o&&o.sk&&o.sk.some(Boolean)&&lv<=(o.lvl||X.l))return null;return{how:"level",lv}}
/* the same for a fresh copy, fused or summoned at base: its base skills, and what it learns by levelling */
function baseDirect(X,s){const lv=learnLv(X,s);if(lv==null)return null;return lv<=X.l?{how:"has"}:lvOk(lv)?{how:"level",lv}:null}
const supplies=(Y,g,s)=>g.k==="none"||g.dlc?baseDirect(Y,s):direct(Y,s);
const okIng=(p,S)=>p===S||usable(p);
const HOWRANK={has:0,level:1,via:2};
const betterHow=(d,b)=>!b||HOWRANK[d.how]<HOWRANK[b.how]||(d.how==="level"&&b.how==="level"&&d.lv<b.lv);

/* every way to supply ingredient X: use or summon it, mark it missing, or fuse it first from a recipe that passes on
   wanted skills. Worked out once per X; each recipe then drops the ways that use its own ingredients or the target */
function optsAll(X,W,S,memo){if(memo.has(X))return memo.get(X);
  const g=getIng(X,S),out=[],dcov=new Map();
  for(const s of W){const d=supplies(X,g,s);if(d)dcov.set(s,{X,...d})}
  if(g.k!=="none")out.push({X,mode:g.k,g,cov:dcov,cost:g.y,summons:g.k==="reg"?[[X,g]]:[],held:g.k==="held"?[[X,g]]:[],miss:[],rc:null});
  else out.push({X,mode:"none",cov:dcov,cost:0,summons:[],held:[],miss:[X],rc:null});
  /* the Persona he starts from is used as it is; one he carries isn't fused again while he holds it */
  if(g.start||g.k==="held"){memo.set(X,out);return out}
  const can=W.filter(s=>!dcov.has(s)&&canInherit(X,s).ok);
  if(g.k==="none"||can.length){const cands=[];
    for(const rc of recipesOf(X)){if(rc.ings.some(Y=>Y===X)||!rc.ings.every(Y=>okIng(Y,S)))continue;
      const gs=rc.ings.map(Y=>[Y,getIng(Y,S)]),cov=new Map();
      for(const s of W){const d=baseDirect(X,s);if(d)cov.set(s,{X,...d})}
      for(const s of W){if(cov.has(s)||!canInherit(X,s).ok)continue;let b=null,by=null;
        for(const [Y,h] of gs){const d=supplies(Y,h,s);if(d&&betterHow(d,b)){b=d;by=Y}}
        if(b)cov.set(s,{X,how:"via",by,lv:b.how==="level"?b.lv:0})}
      if(g.k!=="none"&&![...cov.keys()].some(s=>!dcov.has(s)))continue;
      cands.push({X,mode:"make",rc,cov,cost:gs.reduce((t,[,h])=>t+h.y,0),summons:gs.filter(([,h])=>h.k==="reg"),held:gs.filter(([,h])=>h.k==="held"),miss:gs.filter(([,h])=>h.k==="none").map(([Y])=>Y)})}
    cands.sort((a,b)=>b.cov.size-a.cov.size||a.miss.length-b.miss.length||a.cost-b.cost||lsum(a.rc.ings)-lsum(b.rc.ings));
    out.push(...cands)}
  memo.set(X,out);return out}
function optsFor(X,W,S,EX,memo){const out=[];let mk=0;
  for(const o of optsAll(X,W,S,memo)){if(o.mode==="make"){if(o.rc.ings.some(Y=>EX.includes(Y))||mk>=6)continue;mk++}out.push(o)}return out}
/* a missing Persona costs more to plan around when it's a special fusion, and much more when it's locked */
const missWeight=p=>(p.rec?p.rec.length:1)+(usable(p)?0:10);
function scoreSel(sel,W,S){const cov=new Map();
  for(const o of sel)for(const [s,c] of o.cov){const b=cov.get(s);if(!b||HOWRANK[c.how]<HOWRANK[b.how])cov.set(s,c)}
  /* each copy he owns goes into one fusion. A registered one can be summoned again; one he only carries can't */
  const uses=new Map(),add=(p,g)=>{const e=uses.get(p);if(e)e.n++;else uses.set(p,{g,n:1})};
  for(const o of sel){if(o.mode==="held"||o.mode==="reg")add(o.X,o.g);else if(o.mode==="make")for(const [Y,g] of [...o.held,...o.summons])add(Y,g)}
  let clash=0,extra=0;
  /* a reg use already counts its summon in its option's cost; a held copy that's also registered costs a summon for each extra use */
  for(const [p,{g,n}] of uses)if(n>1){if(g.k==="reg"){}else if(g.reg)extra+=(n-1)*(PT.own[p.n].cost||estCost(p));else clash+=n-1}
  const miss=sel.flatMap(o=>o.miss),leaves=sel.flatMap(o=>o.mode==="make"?o.rc.ings:[o.X]);
  return{sel,cov,uses,got:W.filter(s=>cov.has(s)).length,clash,miss:miss.length,missW:miss.reduce((t,p)=>t+missWeight(p),0),
    start:S&&uses.has(S)?1:0,makes:sel.filter(o=>o.mode==="make").length,cost:sel.reduce((t,o)=>t+o.cost,0)+extra,lsum:lsum(leaves)}}
const cmpSel=(x,y)=>(y.got-x.got)||(x.clash-y.clash)||(x.missW-y.missW)||(y.start-x.start)||(x.makes-y.makes)||(x.cost-y.cost)||(x.lsum-y.lsum);
/* pick one way to supply each ingredient: every combination for small recipes, else one ingredient at a time */
function combine(rc,T,W,S,memo){const I=rc.ings,os=I.map(X=>optsFor(X,W,S,[T,...I.filter(Y=>Y!==X)],memo));
  let best=null;const better=sc=>!best||cmpSel(sc,best)<0;
  if(os.reduce((t,o)=>t*o.length,1)<=400){const walk=(i,sel)=>{if(i===os.length){const sc=scoreSel(sel,W,S);if(better(sc))best=sc;return}for(const o of os[i])walk(i+1,[...sel,o])};walk(0,[])}
  else{let sel=os.map(o=>o[0]);for(let pass=0;pass<2;pass++)for(let i=0;i<os.length;i++){let b=scoreSel(sel,W,S);
      for(const o of os[i]){const t=sel.slice();t[i]=o;const sc=scoreSel(t,W,S);if(cmpSel(sc,b)<0){b=sc;sel=t}}}best=scoreSel(sel,W,S)}
  return best}

function buildPlans(T,want,S){const memo=new Map(),ign=PT.opts.ignore;
  const nat=[],inh=[],blocked=[];
  for(const s of want){const lv=learnLv(T,s);if(lv!=null)nat.push([s,lv]);else{const c=canInherit(T,s);c.ok?inh.push(s):blocked.push([s,c.why])}}
  const plans=[];let skipped=0;const rf=recipesFor(T),rs=rf.rs,lockedT=rf.lockedT||dlcOff(T);
  const tooHigh=!ign&&T.k!=="d"&&T.l>curLvl()&&!mine(T);
  for(const rc of rs){const ok=!lockedT&&rc.ings.every(p=>okIng(p,S));if(!ok&&!PT.opts.locked){skipped++;continue}
    const b=combine(rc,T,inh,S,memo);
    /* passing on more than one skill in one fusion isn't confirmed for every level, so such a plan isn't called ready */
    const multi=b.cov.size>1||b.sel.some(o=>o.mode==="make"&&[...b.cov.values()].filter(c=>c.how==="via"&&c.X===o.X).length>1);
    plans.push({rc,ok:ok?1:0,...b,multi,complete:ok&&b.got===inh.length&&!b.miss&&!b.clash&&!tooHigh&&!multi?1:0})}
  plans.sort((x,y)=>(y.ok-x.ok)||(y.complete-x.complete)||cmpSel(x,y));
  return{nat,inh,blocked,plans,skipped,lockedT,tooHigh}}

/* ---------- views ---------- */
let listQ="",listA="",listMine=false,setupOpen=false;
const affCells=r=>COMP.elems.map((e,i)=>{const c=RES[r[i]]||RES["-"];return`<span class="af ${c[1]}" title="${ELN[e]}${c[2]?": "+c[2]:""}"><b>${ELS[e]}</b>${c[0]||"·"}</span>`}).join("");
const statusChip=p=>{const st=statusOf(p),o=mine(p);let h="";
  if(o)h+=`<span class="st mine">${o.held?"Carrying":"Registered"}${o.lvl?` · Lv ${o.lvl}`:""}</span>`;
  if(st.s==="lock")h+=`<span class="st lock">${esc(st.lk.when?`From ${st.lk.when}`:st.lk.dlc?"Not owned":st.lk.req?`Request #${st.lk.req}`:"Locked")}</span>`;
  else if(st.s==="lvl")h+=`<span class="st lvl">Lv ${p.l} needed</span>`;
  return h};
const kindTag=p=>p.k==="s"?`<span class="kt">Special</span>`:p.k==="d"?`<span class="kt dlc">DLC</span>`:"";
const ownCls=p=>usable(p)?(mine(p)?"own":""):"lk";
const DIFFER=`<span class="flag" title="Guides give different rules for same-Arcana fusion. Check in game.">sources differ</span>`;
const CAPPED=`<span class="flag" title="These two add up past the highest Persona of the result's Arcana. The fan data (aqiu384) gives the highest one; no guide confirms it.">unconfirmed</span>`;
const DLCR=`<span class="flag" title="A DLC Persona as a normal fusion result: only the fan data (aqiu384) says so.">fan data only</span>`;
const flags=rc=>(rc.differ?" "+DIFFER:"")+(rc.cap?" "+CAPPED:"")+(rc.dlcr?" "+DLCR:"");

function settingsHtml(){const from=atK();
  return `<div class="ptbar"><label class="sw"><input type="checkbox" data-opt="locked" ${PT.opts.locked?"checked":""}><span>Show what I can't get yet</span></label>
<label class="sw"><input type="checkbox" data-opt="ignore" ${PT.opts.ignore?"checked":""}><span>Plan past my progress</span></label>
<span class="ptnow">${PT.opts.ignore?"Planning past your progress: every Persona and level counts, except DLC you don't own.":`At ${PT.dateK?`${Math.floor(PT.dateK/100)%100}/${PT.dateK%100} (set)`:from<99999999?`${Math.floor(from/100)%100}/${from%100} (from what you've checked off)`:"the end"}, Lv ${curLvl()}`}</span></div>`}
function setupHtml(){const dk=PT.dateK;const iso=k=>k?`${Math.floor(k/10000)}-${String(Math.floor(k/100)%100).padStart(2,"0")}-${String(k%100).padStart(2,"0")}`:"";
  return `<details class="ptset"${setupOpen?" open":""}><summary>Playthrough setup</summary><div class="ptgrid">
<div><h3>Game date</h3><p class="lead">Starts from what you've checked off. Set it to plan as if you were on another day.</p>
<label class="fld"><span>Date</span><input type="date" data-pt="date" min="2009-04-07" max="2010-03-05" value="${iso(dk)}"></label>${dk?` <button type="button" data-pt="dateclear">Use what I've checked off</button>`:""}</div>
<div><h3>DLC owned</h3><p class="lead">Owned packs add their Personas to the compendium. <span class="unsure">Going by the fan data, they also become normal fusion results; no guide confirms it.</span></p>${COMP.packs.map(k=>`<label class="ck"><input type="checkbox" data-pack="${k.id}" ${PT.dlc[k.id]?"checked":""}><span>${esc(k.name)} <small>${k.personas.length} Personas</small></span></label>`).join("")}</div>
<div><h3>Elizabeth's requests done</h3><p class="lead">Only the ones whose reward unlocks a Persona.</p>${REQ_UNLOCKS.map(p=>`<label class="ck"><input type="checkbox" data-req="${p.u.n}" ${PT.req.includes(p.u.n)?"checked":""}><span>#${p.u.n} ${esc(p.u.item)} <small>unlocks ${esc(p.n)}</small></span></label>`).join("")}</div>
</div></details>`}

function renderPersonas(){const el=document.getElementById("personas");
  if(!el.dataset.built){el.dataset.built=1;
    el.innerHTML=`<h2>Personas</h2><div id="pset"></div><div id="psetup"></div>
<div class="filt"><input type="search" id="pq" placeholder="Search Persona or skill" aria-label="Search Personas or skills"><select id="pa" aria-label="Arcana"><option value="">All Arcana</option>${ARC_ORDER.map(a=>`<option>${a}</option>`).join("")}</select>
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
  document.getElementById("phid").textContent=hid?`${more(hid,"Persona","Personas")} you can't get yet ${hid===1?"is":"are"} hidden. Turn on "Show what I can't get yet" to see ${hid===1?"it":"them"}.`:""}

function recipeRows(T,rs,limit,lockedT,mark){const out=[];let hidden=0;
  for(const rc of rs){const ok=!lockedT&&rc.ings.every(usable);if(!ok&&!PT.opts.locked&&!rc.special){hidden++;continue}out.push({rc,ok})}
  const n=out.length,cut=limit&&n>limit?out.slice(0,limit):out;
  return{html:cut.map(({rc,ok})=>{const w=whyFor(rc.ings);return`<li class="${ok?"":"dim"}">${rc.ings.map(p=>pn(p,ownCls(p))).join(" + ")}${mark?mark(rc):""}${flags(rc)}${w?` <small>${esc(w)}</small>`:""}</li>`}).join(""),n,hidden,more:n-cut.length}}
const needLine=(n,listed)=>n?`<p class="lead">${listed?more(n,"more recipe needs","more recipes need"):more(n,"recipe needs","recipes need")} Personas you can't get yet.</p>`:"";

function renderPersona(slug){const el=document.getElementById("persona");const p=BYSLUG[slug];
  if(!p){el.innerHTML=`<p class="lead">No Persona by that name. <a href="#personas">All Personas</a></p>`;return}
  const A=ARC[p.a],st=statusOf(p),o=mine(p)||{};
  const skillRows=p.sk.map(([s,l])=>{const d=SK[s]||[];return`<tr><td class="n">${l?l:"Base"}</td><td>${esc(s)}${d[3]?"":` <span class="flag">not passed on</span>`}</td><td>${ELN[d[0]]||""}</td><td class="n">${esc(d[1]||"")}</td><td>${esc(d[2]||"Effect unknown")}</td></tr>`}).join("")+
    (p.th||[]).map(s=>{const d=SK[s]||[];return`<tr class="th"><td class="n">Theurgy</td><td>${esc(s)}</td><td>${ELN[d[0]]||""}</td><td class="n">${esc(d[1]||"")}</td><td>${esc(d[2]||"")}</td></tr>`}).join("");
  const no=cantInherit(p);
  const {rs:rs0,lockedT}=recipesFor(p);const sr=typeof SCHED_REC==="function"?SCHED_REC(p):null;
  const isSr=rc=>sr&&rc.ings.length===2&&sr.rec.every(n=>rc.ings.some(x=>x.n===n));
  const rs=sr?[...rs0.filter(isSr),...rs0.filter(rc=>!isSr(rc))]:rs0;
  const R=recipeRows(p,rs,12,lockedT,rc=>isSr(rc)?` <span class="kt">Schedule, ${sr.day.m}/${sr.day.d}</span>`:"");
  const fw=(table().fw.get(p)||[]).filter(e=>!e.special||e.r.rec.length===2);
  const groups=new Map();let fwHidden=0;
  for(const e of fw){const partner=e.a===p?e.b:e.a;const vis=(usable(partner)&&usable(e.r))||PT.opts.locked;if(!vis){fwHidden++;continue}
    if(!groups.has(e.r))groups.set(e.r,[]);groups.get(e.r).push({partner,e})}
  const gl=[...groups].sort((x,y)=>x[0].l-y[0].l);
  const becomes=gl.map(([r,ps])=>`<li class="${usable(r)?"":"dim"}"><span class="res">${pn(r)} <small>${r.a} · Lv ${r.l}${ps[0].e.special?" · special":""}</small></span><span class="with">with ${ps.sort((a,b)=>ingScore(a.partner)-ingScore(b.partner)||a.partner.l-b.partner.l).map(x=>pn(x.partner,ownCls(x.partner))+(x.e.differ||x.e.cap||x.e.dlcr?`<sup class="flag" title="${x.e.differ?"Guides differ on same-Arcana results":x.e.cap?"Level rule past the top of an Arcana is unconfirmed":"Only the fan data makes DLC Personas normal results"}">?</sup>`:"")).join(", ")}</span></li>`).join("");
  const partOf=(PART_OF.get(p.n)||[]).filter(r=>r.rec.length>2).map(r=>`<li class="${usable(r)?"":"dim"}"><span class="res">${pn(r)} <small>${r.a} · Lv ${r.l} · special</small></span><span class="with">with ${r.rec.filter(x=>x!==p.n).map(x=>pn(x,ownCls(CP[x]))).join(" + ")}</span></li>`).join("");
  const skOpts=(o.sk&&o.sk.some(Boolean)?o.sk:p.sk.filter(([s,l])=>!l).map(([s])=>s));
  const nerd=p.n==="Arsene";
  const dlc=p.u&&p.u.t==="dlc"?`<p class="lead">From the ${esc(PACK[p.u.pack].name)}. Summon it from the compendium once the pack is installed, for about ${yen(estCost(p))} est. <span class="unsure">One guide (Siliconera) says the first summon is free.</span>${p.rec?(nerd?" The fan data (aqiu384) also lists a special recipe for it, and The Nerd Stash confirms it.":` <span class="unsure">The fan data (aqiu384) also lists a special recipe for it; no guide confirms one.</span>`):` <span class="unsure">The fan data (aqiu384) also lets it come out of normal fusions once installed; no guide confirms it.</span>`}</p>`:"";
  const lockedN=lockedT&&!PT.opts.locked?recipesOf(p,true).length:0;
  const makeHead=p.rec?(p.k==="d"?`<p class="lead">${nerd?"Special recipe from the fan data and The Nerd Stash.":"Special recipe from the fan data only."}</p>`:`<p class="lead">Special fusion only.</p>`):lockedT&&PT.opts.locked?`<p class="lead">These open once ${esc(p.n)} is unlocked.</p>`:lockedN?`<p class="lead">${more(lockedN,"recipe opens","recipes open")} once ${esc(p.n)} is unlocked. Turn on "Show what I can't get yet" to see ${lockedN===1?"it":"them"}.</p>`:"";
  el.innerHTML=`<div class="ph" style="--c:${A.c}"><a href="#personas" class="back">All Personas</a>
<div class="phh"><a class="pill" href="#arc-${A.slug}">${p.a}</a><h2>${esc(p.n)}</h2><span class="lvb">Lv ${p.l}</span>${kindTag(p)}${st.s==="ok"?statusChip(p):statusChip(p).replace(/<span class="st (lvl|lock)">.*?<\/span>/,"")}</div>
${st.s!=="ok"?`<p class="why">${esc(whyText(p))}${st.s==="lock"&&st.lk.day?` · <a href="#day-${st.lk.day}">see the day</a>`:""}</p>`:""}
${dlc}${(p.x||[]).map(x=>`<p class="unsure">${esc(x)}</p>`).join("")}${settingsHtml()}</div>
<div class="pgrid" style="--c:${A.c}">
<section class="card"><h3>Stats</h3><div class="stats">${p.st.map((v,i)=>`<span class="sn">${STATS[i]}</span><span class="sb"><i style="width:${Math.round(v/Math.max(...p.st)*100)}%"></i></span><span class="sv">${v}</span>`).join("")}</div>
<h3>Affinities</h3><div class="afs big">${affCells(p.r)}</div></section>
<section class="card wide"><h3>Skills</h3><div class="tw"><table class="sk"><thead><tr><th class="n">Lv</th><th>Skill</th><th>Type</th><th class="n">Cost</th><th>Effect</th></tr></thead><tbody>${skillRows}</tbody></table></div>
<p class="lead">Inherits: ${no.length?`can't take ${no.join(", ")} skills.`:"any element."}${p.h?` Heart item: ${esc(p.h[0])}${p.h[1]?`, at Lv ${p.h[1]} <span class="unsure">(level from one data set)</span>`:""}.`:" No heart item."}</p></section>
<section class="card"><h3>How to make it</h3>${makeHead}${R.html||!lockedN?`<ul class="rl">${R.html||`<li>${p.k==="d"&&!p.rec&&dlcOff(p)?"Mark its pack as owned to see recipes.":"No recipe you can use yet."}</li>`}</ul>`:""}
${R.more?`<p class="lead">${R.more} more. <a href="#fuse" data-make="${esc(p.n)}">See them all</a></p>`:""}${needLine(R.hidden,!!R.html)}</section>
<section class="card"><h3>In my playthrough</h3>
<div class="own" data-n="${esc(p.n)}"><label class="ck"><input type="checkbox" data-own="reg" ${o.reg?"checked":""}><span>Registered in my compendium</span></label>
<label class="ck"><input type="checkbox" data-own="held" ${o.held?"checked":""}><span>Carrying it now</span></label>
${o.def?`<p class="lead">Your first Persona, so it counts as carried. Uncheck it if you've fused it away.</p>`:""}
${o.reg||o.held?`<div class="ofl"><label class="fld"><span>Level</span><input type="number" inputmode="numeric" min="1" max="99" data-own="lvl" value="${o.lvl||""}" placeholder="${p.l}"></label>
<label class="fld"><span>Summon cost</span><input type="number" inputmode="numeric" min="0" data-own="cost" value="${o.cost!=null?o.cost:""}" placeholder="${estCost(p)}"></label></div>
<p class="why" data-ownmsg hidden></p><p class="lead">Leave cost empty to use the estimate, ${yen(estCost(p))} at base stats. <span class="unsure">Estimate from the fan data's formula; it matches the prices Samurai Gamers lists, such as Pixie ¥2,169 and Thor ¥46,521.</span></p>
<h4>${esc(p.n)}'s skills now</h4><div class="osk">${Array.from({length:8},(_,i)=>`<input list="sknames" data-sk="${i}" value="${esc((o.sk||[])[i]||"")}" placeholder="${esc(i<skOpts.length?skOpts[i]:"empty")}" aria-label="Skill ${i+1}">`).join("")}</div>
<p class="lead">Leave every slot empty to use its base skills, plus what it learns by the level above. Fill any slot and only the filled skills count. The builder plans from these.</p>`:`<p class="lead">Check one of these to enter its level, summon cost and skills.</p>`}</div>
<p><a class="btn" href="#fuse" data-plan="${esc(p.n)}">Plan a build to ${esc(p.n)}</a></p></section>
<section class="card"><h3>What it can become</h3><ul class="bl">${becomes||"<li>Nothing you can make yet.</li>"}${partOf}</ul>${/class="flag"/.test(becomes)?`<p class="lead"><sup class="flag">?</sup> marks a result the guides disagree on or don't confirm. Check it in game.</p>`:""}${fwHidden?`<p class="lead">${more(fwHidden,"more needs","more need")} a partner or result you can't get yet.</p>`:""}</section>
</div>`}

/* one plan as steps in play order: summon, level the parents, fuse the parts, level, then the final fusion */
function planHtml(T,pl,i,S){const rc=pl.rc,steps=[],shop=[],missing=[],used=new Map();
  /* how to get a Persona the plan lacks, without using the target, the start or anything else in this plan */
  const inPlan=new Set([T,S,...rc.ings,...pl.sel.flatMap(o=>o.rc?o.rc.ings:[])].filter(Boolean));
  const missHow=p=>{if(dlcOff(p))return`needs the ${esc(PACK[p.u.pack].name)}`;if(!usable(p))return esc(lowFirst(whySentence(p)));
    if(p.rec)return`special fusion: ${p.rec.map(esc).join(" + ")}`;
    const r=sortRecipes(recipesOf(p).filter(x=>x.ings.every(y=>usable(y)&&!inPlan.has(y))))[0];
    if(r)return`fuse ${r.ings.map(x=>esc(x.n)).join(" + ")}`;
    return recipesOf(p).some(x=>x.ings.every(usable))?"its recipes use Personas this plan already uses":"no fusion makes it from what you can get now"};
  const getFirst=ps=>{for(const Y of ps)if(!used.has(Y)){used.set(Y,0);steps.push(`Get ${pn(Y)} first: ${missHow(Y)}.`)}};
  const MULTI=` <span class="unsure">Passing on more than one skill at once isn't confirmed for every level; check in game.</span>`;
  /* the first use of a copy he carries is free; a registered one is summoned for each use; a second use of one he only carries clashes */
  const use=(p,g)=>{const n=used.get(p)||0;used.set(p,n+1);
    if(n===0&&g.k==="held"){steps.push(g.start?`Start from ${pn(p)}.`:`Use the ${pn(p)} you're carrying.`);return}
    if(g.k==="reg"||g.reg){const y=g.k==="reg"?g.y:(PT.own[p.n].cost||estCost(p)),est=g.k==="reg"?g.est:!PT.own[p.n].cost;
      steps.push(`Summon ${pn(p)}${n?" again":""} from the compendium.`);shop.push([p,{y,est,dlc:g.dlc,hi:g.hi}]);return}
    steps.push(`<span class="why">This plan needs a second ${pn(p)}, and you only carry one. Register it first, or pick another plan.</span>`)};
  const lvLine=(X,n,ss)=>{const o=mine(X);return o&&!o.def&&!o.lvl?`Make sure ${pn(X)} is at least Lv ${n}, so it knows ${ss.map(esc).join(" and ")}.`:`Level ${pn(X)} to ${n} so it learns ${ss.map(esc).join(" and ")}.`};
  const lvSteps=list=>{const m=new Map();for(const [X,n,s] of list){if(!m.has(X))m.set(X,{n:0,s:[]});const e=m.get(X);e.n=Math.max(e.n,n);e.s.push(s)}
    for(const [X,e] of m)steps.push(lvLine(X,e.n,e.s))};
  /* each part fused first, in order: its ingredients, their levels, the fusion */
  for(const o of pl.sel)if(o.mode==="make"){getFirst(o.miss);for(const [Y,g] of [...o.held,...o.summons])use(Y,g);missing.push(...o.miss);
    lvSteps([...pl.cov].filter(([,c])=>c.how==="via"&&c.X===o.X&&c.lv).map(([s,c])=>[c.by,c.lv,s]));
    const picks=[...pl.cov].filter(([,c])=>c.how==="via"&&c.X===o.X).map(([s])=>s);
    steps.push(`Fuse ${o.rc.ings.map(p=>pn(p)).join(" + ")} into ${pn(o.X)}${picks.length?` and pass on ${picks.map(esc).join(", ")}`:""}.${o.rc.differ||o.rc.cap||o.rc.dlcr?" "+flags(o.rc):""}${picks.length>1?MULTI:""}`)}
  for(const o of pl.sel){if(o.mode==="held"||o.mode==="reg")use(o.X,o.g);else if(o.mode==="none"){getFirst(o.miss);missing.push(...o.miss)}}
  lvSteps([...pl.cov].filter(([,c])=>c.how==="level").map(([s,c])=>[c.X,c.lv,s]));
  const pick=[...pl.cov.keys()];
  steps.push(`Fuse ${rc.ings.map(p=>pn(p)).join(" + ")} into ${pn(T)}${pick.length?` and pass on ${pick.map(esc).join(", ")}`:""}.${pick.length>1?MULTI:""}`);
  const total=shop.reduce((t,[,g])=>t+g.y,0),uniq=[...new Set(missing)];
  const learners=s=>COMP.personas.filter(p=>learnLv(p,s)!=null&&usable(p)).sort((a,b)=>lvOk(learnLv(b,s))-lvOk(learnLv(a,s))||learnLv(a,s)-learnLv(b,s)).slice(0,3).map(p=>{const l=learnLv(p,s);return`${esc(p.n)} at ${l===p.l?"base":"Lv "+l}${lvOk(l)?"":", above yours"}`});
  const lost=(pl.lost||[]).map(s=>{const l=learners(s);return`${esc(s)}${l.length?` (learned by ${l.join(", ")})`:""}`});
  return`<li class="plan${pl.ok?"":" dim"}"><div class="plh"><b>${i+1}</b>${rc.ings.map(p=>pn(p,ownCls(p))).join(" + ")}${rc.special?` <span class="kt">Special</span>`:""}${flags(rc)}
<span class="cov">${[pl.want?`${pl.got}/${pl.want} skills`:"",pl.complete?"ready":""].filter(Boolean).join(" · ")}</span></div>
${pl.ok?"":`<p class="why">${esc(whyFor(rc.ings)||(pl.lockedT?whySentence(T):""))}</p>`}
<ol>${steps.map(s=>`<li>${s}</li>`).join("")}</ol>
${lost.length?`<p class="unsure">Nothing in this plan passes on ${lost.join("; ")}.</p>`:""}
${shop.length||uniq.length?`<table class="shop"><tbody>${shop.map(([p,g])=>`<tr><td>Summon ${esc(p.n)}${g.dlc?` <small>DLC, may be free the first time (one guide)</small>`:g.hi?` <small>costs more at its registered level</small>`:""}</td><td class="n">${g.hi?"from ":""}${yen(g.y)}${g.est?" est.":""}</td></tr>`).join("")}
${uniq.map(p=>`<tr class="miss"><td>Not registered: ${pn(p)} <small>${missHow(p)}. Have one already? Mark it registered on its page.</small></td><td class="n">?</td></tr>`).join("")}
${total?`<tr class="tot"><td>Total yen${uniq.length?" (plus what's missing)":""}</td><td class="n">${total&&shop.some(([,g])=>g.hi)?"from ":""}${yen(total)}</td></tr>`:""}</tbody></table>`:""}</li>`}

function renderFuse(){const el=document.getElementById("fuse");
  if(!el.dataset.built){el.dataset.built=1;
    el.innerHTML=`<h2>Fuse</h2><div id="fset"></div>
<section class="card"><h3>Builder</h3><p class="lead">Pick a target, the skills you want on it, and a Persona to start from if you have one. Plans prefer what you carry and have registered, and can fuse an ingredient first to pass a skill on.</p>
<div class="bform"><label class="fld"><span>Target</span><input list="pnames" id="bt" placeholder="Any Persona" autocomplete="off"></label>
<label class="fld"><span>Start from</span><input list="pnames" id="bs" placeholder="Optional" autocomplete="off"></label>
<label class="fld"><span>Add a skill</span><input list="sknames" id="bk" placeholder="Skill name" autocomplete="off"></label></div>
<p class="why" id="bmsg" hidden></p><div class="bsk" id="bsk"></div><div id="bout"></div></section>
<section class="card"><h3>Calculator</h3><div class="bform"><label class="fld"><span>Persona A</span><input list="pnames" id="ca" autocomplete="off"></label><label class="fld"><span>Persona B</span><input list="pnames" id="cb" autocomplete="off"></label></div><p class="why" id="abmsg" hidden></p><div id="cout"></div>
<div class="bform"><label class="fld"><span>Recipes for</span><input list="pnames" id="cm" placeholder="Persona name" autocomplete="off"></label></div><p class="why" id="cmsg" hidden></p><div id="mout"></div></section>`;
    const say=(id,t)=>{const m=el.querySelector(id);m.textContent=t;m.hidden=!t};
    /* names match without caring about case; an unknown name says so instead of vanishing */
    const look=id=>{const inp=el.querySelector(id),v=inp.value.trim(),p=v?findP(v):null;if(p)inp.value=p.n;return{n:p?p.n:"",m:v&&!p?`No Persona named "${v}".`:""}};
    const pick=(id,msg)=>{const r=look(id);say(msg,r.m);return r.n};
    el.querySelector("#bt").addEventListener("change",()=>{PT.plan.t=pick("#bt","#bmsg");ptSave();renderBuild()});
    el.querySelector("#bs").addEventListener("change",()=>{PT.plan.s=pick("#bs","#bmsg");ptSave();renderBuild()});
    el.querySelector("#bk").addEventListener("change",e=>{const v=e.target.value.trim(),s=findS(v);
      if(s&&!PT.plan.sk.includes(s)&&PT.plan.sk.length<8){PT.plan.sk.push(s);ptSave()}
      say("#bmsg",v&&!s?`No skill named "${v}".`:s&&PT.plan.sk.length>=8&&!PT.plan.sk.includes(s)?"One source says 8 skills is the most a Persona holds.":"");e.target.value="";renderBuild()});
    el.querySelector("#bsk").addEventListener("click",e=>{const b=e.target.closest("[data-rm]");if(!b)return;PT.plan.sk=PT.plan.sk.filter(s=>s!==b.dataset.rm);ptSave();renderBuild()});
    for(const id of ["#ca","#cb"])el.querySelector(id).addEventListener("change",()=>{const a=look("#ca"),b=look("#cb");PT.calc.a=a.n;PT.calc.b=b.n;say("#abmsg",[a.m,b.m].filter(Boolean).join(" "));ptSave();renderCalc()});
    el.querySelector("#cm").addEventListener("change",()=>{PT.calc.m=pick("#cm","#cmsg");ptSave();renderCalc()});
    el.addEventListener("click",e=>{const b=e.target.closest("[data-settarget]");if(!b)return;PT.plan.t=b.dataset.settarget;ptSave();renderFuse()})}
  document.getElementById("fset").innerHTML=settingsHtml();
  el.querySelector("#bt").value=PT.plan.t;el.querySelector("#bs").value=PT.plan.s;
  el.querySelector("#ca").value=PT.calc.a;el.querySelector("#cb").value=PT.calc.b;el.querySelector("#cm").value=PT.calc.m;
  renderBuild();renderCalc()}

function renderCalc(){const el=document.getElementById("fuse");const A=CP[PT.calc.a],B=CP[PT.calc.b];let h="";
  if(A&&B){const r=fuse(A,B,!!PT.opts.ignore);
    h=r?`<p class="calc">${pn(A)} + ${pn(B)} = ${pn(r.p)} <small>${r.p.a} · Lv ${r.p.l}${r.special?" · special":""}</small>${flags(r)}</p>${[r.p,A,B].filter(p=>!usable(p)&&!dlcOff(p)||dlcOff(p)).map(p=>`<p class="why">${esc(whySentence(p))}.</p>`).join("")}`
      :`<p class="lead">These two don't fuse into anything${PT.opts.ignore?"":" you can get yet"}.</p>`;
    if(r&&r.differ)h+=`<p class="unsure">Same-Arcana fusion: guides give different rules, so check this one in game.</p>`;
    if(r&&r.cap)h+=`<p class="unsure">These two add up past the highest ${esc(r.p.a)} Persona. The fan data gives the highest one; no guide confirms it, so check in game.</p>`}
  el.querySelector("#cout").innerHTML=h;
  const M=CP[PT.calc.m];
  if(M){const {rs,lockedT}=recipesFor(M);const R=recipeRows(M,rs,0,lockedT);const n=lockedT&&!PT.opts.locked?recipesOf(M,true).length:0;
    const why=!usable(M)?`<p class="why">${esc(whySentence(M))}.${n?` ${more(n,"recipe opens","recipes open")} once it's unlocked. Turn on "Show what I can't get yet" to see ${n===1?"it":"them"}.`:""}</p>`:"";
    el.querySelector("#mout").innerHTML=`${why}${R.html||!n?`<ul class="rl">${R.html||"<li>No recipe you can use yet.</li>"}</ul>`:""}${needLine(R.hidden,!!R.html)}`}
  else el.querySelector("#mout").innerHTML=""}

function renderBuild(){const el=document.getElementById("fuse");const T=CP[PT.plan.t],S=CP[PT.plan.s],want=PT.plan.sk;
  el.querySelector("#bsk").innerHTML=want.map(s=>`<button type="button" class="skc" data-rm="${esc(s)}" aria-label="Remove ${esc(s)}">${esc(s)} <small>${ELN[(SK[s]||[])[0]]||""}</small> ×</button>`).join("");
  const out=el.querySelector("#bout");
  if(!T&&!want.length){out.innerHTML=S?`<p class="lead">See what ${pn(S)} can become on its page, or add a target or skills.</p>`:"";return}
  if(!T){/* skills only: who learns them, and which targets can hold them all */
    const learners=want.map(s=>{const ls=COMP.personas.filter(p=>learnLv(p,s)!=null&&shown(p)).sort((a,b)=>learnLv(a,s)-learnLv(b,s));
      return`<li><span class="res"><b>${esc(s)}</b> <small>${ELN[(SK[s]||[])[0]]||""}${SK[s]&&!SK[s][3]?" · not passed on":""}</small></span><span class="with">${ls.slice(0,10).map(p=>`${pn(p,ownCls(p))} <small>${learnLv(p,s)===p.l?"at base":"Lv "+learnLv(p,s)}</small>`).join(", ")||"Nobody you can get yet."}${ls.length>10?` <small>and ${ls.length-10} more</small>`:""}</span></li>`}).join("");
    const fits=COMP.personas.filter(p=>shown(p)&&want.every(s=>learnLv(p,s)!=null||canInherit(p,s).ok)).map(p=>({p,n:want.filter(s=>learnLv(p,s)!=null).length}))
      .sort((a,b)=>usable(b.p)-usable(a.p)||b.n-a.n||b.p.l-a.p.l).slice(0,12);
    out.innerHTML=`<h4>Who learns them</h4><ul class="bl">${learners}</ul><h4>Targets that can hold all of them</h4><ul class="rl">${fits.map(({p,n})=>`<li class="${usable(p)?"":"dim"}">${pn(p)} <small>${p.a} · Lv ${p.l}${n?` · learns ${n} itself`:""}</small> <button type="button" class="sm" data-settarget="${esc(p.n)}" aria-label="Plan ${esc(p.n)}">Plan</button></li>`).join("")||"<li>None you can get yet.</li>"}</ul>`;return}
  const B=buildPlans(T,want,S);let h="";
  if(B.tooHigh&&statusOf(T).s!=="lock")h+=`<p class="why">You need level ${T.l} to fuse ${esc(T.n)}. Turn on "Plan past my progress" to plan anyway.</p>`;
  if(!usable(T)&&statusOf(T).s==="lock")h+=`<p class="why">${esc(whySentence(T))}.${dlcOff(T)?" Mark the pack as owned in Playthrough setup.":` Turn on "Plan past my progress" to plan anyway.`}</p>`;
  if(T.k==="d")h+=`<p class="lead">${esc(T.n)} can also be summoned from the compendium, with no level needed${dlcOwned(T)&&!mine(T)?`, for about ${yen(estCost(T))} est. <span class="unsure">One guide (Siliconera) says the first summon is free.</span>`:"."}</p>`;
  {const base=B.nat.filter(([,l])=>l===T.l),lat=B.nat.filter(([,l])=>l!==T.l);
    if(base.length)h+=`<p>${esc(T.n)} has ${base.map(([s])=>esc(s)).join(", ")} from the start.</p>`;
    if(lat.length)h+=`<p>${esc(T.n)} learns ${lat.map(([s,l])=>`${esc(s)} at Lv ${l}`).join(", ")} itself.</p>`}
  if((mine(T)||{}).held)h+=`<p class="unsure">You carry ${esc(T.n)} now. In the series you can't hold two of the same Persona, so you'd fuse it away first; no P3R guide here confirms it.</p>`;
  if(B.blocked.length)h+=`<p class="why">${B.blocked.map(([s,w])=>`${esc(s)}: ${esc(w)}`).join(". ")}.</p>`;
  const innate=T.sk.filter(([s,l])=>!l).length;
  if(B.inh.length){h+=`<p class="lead">To pass on: ${B.inh.map(esc).join(", ")}. ${esc(T.n)} starts with ${more(innate,"skill","skills")}. <span class="unsure">One source says 8 is the most. How many skills a fusion passes on: Samurai Gamers says it starts at one and grows with the ingredients' levels. The Steam guide says a normal fusion passes on up to 4, a special fusion about 5 (Orpheus Telos 8). Not confirmed.</span></p>`}
  if(S&&!B.plans.some(p=>p.start))h+=`<p class="lead">No recipe for ${esc(T.n)} uses ${esc(S.n)}, directly or one fusion back. <a href="#p/${S.slug}">${esc(S.n)}'s page</a> shows what it can become.</p>`;
  const top=B.plans.slice(0,6);
  for(const pl of top){pl.want=B.inh.length;pl.lockedT=B.lockedT;pl.lost=B.inh.filter(s=>!pl.cov.has(s))}
  h+=top.length?`<ol class="plans">${top.map((pl,i)=>planHtml(T,pl,i,S)).join("")}</ol>`:`<p class="why">No recipe you can use yet${B.skipped?`: ${more(B.skipped,"recipe needs","recipes need")} Personas you can't get. Turn on "Show what I can't get yet" to see ${B.skipped===1?"it":"them"}`:""}.</p>`;
  const rest=B.plans.length-top.length;
  if(rest>0)h+=`<p class="lead">${more(rest,"more recipe ranks","more recipes rank")} lower. Every recipe is on <a href="#p/${T.slug}">${esc(T.n)}'s page</a>.</p>`;
  out.innerHTML=h}

/* the views repaint after ticks, level or playthrough changes; paint() refreshes locks first */
function paintComp(){const h=decodeURIComponent(location.hash.slice(1));
  /* a repaint replaces the controls; put focus back on the one he was using */
  const a=document.activeElement;let sel=null;
  if(a&&a!==document.body){if(a.id)sel="#"+CSS.escape(a.id);else for(const k of ["data-opt","data-own","data-sk","data-pack","data-req","data-pt"])if(a.hasAttribute(k)){sel=`[${k}="${CSS.escape(a.getAttribute(k))}"]`;break}}
  if(!document.getElementById("personas").hidden)renderPersonas();
  if(!document.getElementById("persona").hidden&&h.startsWith("p/"))renderPersona(h.slice(2));
  if(!document.getElementById("fuse").hidden)renderFuse();
  if(sel&&!document.contains(a)){const v=document.querySelector(`main section:not([hidden]) ${sel}`);if(v)v.focus({preventScroll:true})}}
function compEvents(){
  document.getElementById("pnames").innerHTML=COMP.personas.map(p=>`<option value="${esc(p.n)}">`).join("");
  document.getElementById("sknames").innerHTML=Object.keys(SK).sort().map(s=>`<option value="${esc(s)}">`).join("");
  const m=document.querySelector("main");
  m.addEventListener("toggle",e=>{if(e.target.classList&&e.target.classList.contains("ptset"))setupOpen=e.target.open},true);
  m.addEventListener("change",e=>{const t=e.target;
    if(t.dataset.opt){PT.opts[t.dataset.opt]=t.checked;ptSave();paint();return}
    if(t.dataset.pack){PT.dlc[t.dataset.pack]=t.checked;ptSave();paint();return}
    if(t.dataset.req){const n=+t.dataset.req;PT.req=PT.req.filter(x=>x!==n);if(t.checked)PT.req.push(n);ptSave();paint();return}
    if(t.dataset.pt==="date"){const v=t.value,k=v?+v.replace(/-/g,""):null;if(k&&!(k>=20090407&&k<=20100305)){paint();return}PT.dateK=k;ptSave();paint();return}
    const own=t.closest(".own");if(!own)return;const n=own.dataset.n;
    if(t.dataset.own==="reg"||t.dataset.own==="held"){setOwn(n,{[t.dataset.own]:t.checked});paint();return}
    /* level, cost and skill fields save without redrawing, so typing moves on to the next field */
    const o=mine(CP[n])||{},msg=own.querySelector("[data-ownmsg]"),say=x=>{if(msg){msg.textContent=x;msg.hidden=!x}};
    /* a value it can't use is cleared and says why; only a usable one registers the Persona */
    if(t.dataset.own){const raw=t.value.trim(),v=Math.round(+raw),lv=t.dataset.own==="lvl",bad=!!(t.validity&&t.validity.badInput),k=t.dataset.own;
      const good=!bad&&raw!==""&&(lv?v>=1&&v<=99:v>=0&&v<1e7);
      if(good)setOwn(n,{[k]:v,reg:o.reg||!o.held,held:!!o.held});
      else if(raw===""&&!bad){if(PT.own[n])setOwn(n,{[k]:null})}
      else t.value=o[k]!=null?o[k]:"";
      say(bad||(raw!==""&&!good)?(lv?"Level runs from 1 to 99.":"Cost has to be a whole number of yen, under 10,000,000."):"")}
    else if(t.dataset.sk){const sk=(o.sk||[]).slice();while(sk.length<8)sk.push("");const v=t.value.trim(),sn=findS(v);
      if(v&&!sn){t.value=(o.sk||[])[+t.dataset.sk]||"";say(`No skill named "${v}".`);return}
      say("");sk[+t.dataset.sk]=sn||"";t.value=sn||"";
      if(sn||PT.own[n])setOwn(n,{sk:sk.some(Boolean)?sk:[],reg:o.reg||!o.held,held:!!o.held})}
    const chk=own.querySelector('[data-own="reg"]');if(chk)chk.checked=!!(mine(CP[n])||{}).reg});
  m.addEventListener("click",e=>{const t=e.target.closest("[data-pt=dateclear],[data-plan],[data-make]");if(!t)return;
    if(t.dataset.pt==="dateclear"){PT.dateK=null;ptSave();paint()}
    else if(t.dataset.plan){PT.plan.t=t.dataset.plan;ptSave()}
    else if(t.dataset.make){PT.calc.m=t.dataset.make;ptSave()}})}
