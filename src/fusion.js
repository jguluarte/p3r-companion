/* ---------- compendium: reference data shared by every playthrough ---------- */
const COMP = JSON.parse(document.getElementById("comp").textContent);
const SK = Object.assign(Object.create(null), COMP.skills);
const ELN = {
  sla: "Slash",
  str: "Strike",
  pie: "Pierce",
  fir: "Fire",
  ice: "Ice",
  ele: "Elec",
  win: "Wind",
  lig: "Light",
  dar: "Dark",
  alm: "Almighty",
  ail: "Ailment",
  rec: "Recovery",
  sup: "Support",
  pas: "Passive",
  spe: "Special",
};
const ELS = {
  sla: "Sl",
  str: "Stk",
  pie: "Pi",
  fir: "Fi",
  ice: "Ic",
  ele: "El",
  win: "Wi",
  lig: "Li",
  dar: "Da",
  alm: "Al",
};
const RES = {
  w: ["Wk", "weak", "Weak"],
  s: ["Rs", "res", "Resist"],
  n: ["Nu", "nul", "Null"],
  r: ["Rp", "rep", "Repel"],
  d: ["Dr", "drn", "Drain"],
  "-": ["", "", ""],
};
const STATS = ["St", "Ma", "En", "Ag", "Lu"];
const slugOf = (n) =>
  n
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const CP = Object.create(null),
  BYSLUG = Object.create(null),
  NORM = Object.create(null),
  CPL = Object.create(null),
  SKL = Object.create(null);
/* normal fusion results: regular Personas, and DLC Personas without a special recipe once their pack is installed */
COMP.personas.forEach((p) => {
  p.ai = COMP.arcana.indexOf(p.a);
  p.slug = slugOf(p.n);
  CP[p.n] = p;
  BYSLUG[p.slug] = p;
  CPL[p.n.toLowerCase()] = p;
  if (p.k === "n" || (p.k === "d" && !p.rec))
    (NORM[p.a] = NORM[p.a] || []).push(p);
});
for (const a in NORM) NORM[a].sort((x, y) => x.l - y.l);
for (const s in SK) SKL[s.toLowerCase()] = s;
const findP = (v) => {
  v = String(v || "").trim();
  return CP[v] || CPL[v.toLowerCase()] || null;
};
const findS = (v) => {
  v = String(v || "").trim();
  return SK[v] ? v : SKL[v.toLowerCase()] || null;
};
const PACK = Object.create(null);
for (const k of COMP.packs) PACK[k.id] = k;
const PAIR_SPECIAL = new Map();
for (const p of COMP.personas)
  if (p.rec && p.rec.length === 2)
    PAIR_SPECIAL.set([...p.rec].sort().join("|"), p);
const PART_OF = new Map();
for (const p of COMP.personas)
  if (p.rec)
    for (const x of p.rec) {
      if (!PART_OF.has(x)) PART_OF.set(x, []);
      PART_OF.get(x).push(p);
    }
const REQ_UNLOCKS = COMP.personas
  .filter((p) => p.u && p.u.t === "req")
  .sort((a, b) => a.u.n - b.u.n);
const estCost = (p) => {
  const s = p.st.reduce((a, b) => a + b, 0);
  return 2000 + s * s;
};
const yen = (n) => "¥" + n.toLocaleString("en-US");
const more = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const pn = (n, extra) => {
  const p = typeof n === "string" ? CP[n] : n;
  if (!p) return esc(n);
  if (extra === undefined) extra = ownCls(p);
  return `<a class="pn${extra ? " " + extra : ""}" href="#p/${p.slug}" style="--c:${ARC[p.a].c}">${esc(p.n)}</a>`;
};
const lsum = (ps) => ps.reduce((s, p) => s + p.l, 0);

/* Tartarus guardian items: open at the schedule's first "Reach floor" past that floor */
const floorIts = order
  .map((it) => {
    const m = it.t.match(/^Reach floor (\d+)/);
    return m ? { it, f: +m[1] } : null;
  })
  .filter(Boolean);
for (const p of COMP.personas)
  if (p.u && p.u.t === "floor") {
    const fi = floorIts.find((x) => x.f > p.u.f);
    if (fi) {
      GATES[p.n] = {
        it: fi.it,
        why: `${p.u.item}, Tartarus ${p.u.f}F guardian (Game Rant, fan data)`,
      };
      addUnl(fi.it, p.n);
    }
  }

/* ---------- playthrough: his copy of the compendium, progress and settings ---------- */
const PTKEY = "p3r-pt-v1";
const START =
  "Orpheus"; /* the protagonist's first Persona: counts as registered and carried until he says otherwise */
const ptBlank = () => ({
  v: 1,
  t: 0,
  own: {},
  req: [],
  dlc: {},
  dateK: null,
  opts: { locked: false, ignore: false, showAboveLevel: false },
  plan: { t: "", s: "", sk: [] },
  calc: { a: "", b: "", m: "" },
  tr: {},
  cl: {},
});
/* reads saved data field by field, so a damaged save falls back to blanks instead of breaking the page */
function ptLoad(raw) {
  const v = JSON.parse(raw),
    b = ptBlank();
  const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x),
    num = (x) => {
      x = Math.round(+x);
      return x > 0 && x < 1e7 ? x : null;
    },
    name = (x) => (typeof x === "string" && CP[x] ? x : "");
  if (!obj(v)) throw new Error("not a playthrough");
  b.t = +v.t || 0;
  if (obj(v.own))
    for (const n of Object.keys(v.own)) {
      const o = v.own[n];
      if (!CP[n] || !obj(o)) continue;
      const c = Math.round(+o.cost);
      b.own[n] = {
        ...("reg" in o ? { reg: !!o.reg } : {}),
        ...("held" in o ? { held: !!o.held } : {}),
        lvl: num(o.lvl) && num(o.lvl) < 100 ? num(o.lvl) : null,
        cost: o.cost !== null && o.cost !== "" && c >= 0 && c < 1e7 ? c : null,
        sk: Array.isArray(o.sk)
          ? o.sk.slice(0, 8).map((s) => (SK[s] ? s : ""))
          : [],
      };
    }
  if (Array.isArray(v.req))
    b.req = v.req
      .map(Number)
      .filter((n) => REQ_UNLOCKS.some((p) => p.u.n === n));
  if (obj(v.dlc))
    for (const k of Object.keys(v.dlc)) if (PACK[k]) b.dlc[k] = !!v.dlc[k];
  const dk = Math.round(+v.dateK);
  b.dateK = dk >= 20090407 && dk <= 20100305 ? dk : null;
  if (obj(v.opts)) {
    b.opts.locked = !!v.opts.locked;
    b.opts.ignore = !!v.opts.ignore;
    b.opts.showAboveLevel = !!v.opts.showAboveLevel;
  }
  if (obj(v.plan)) {
    b.plan.t = name(v.plan.t);
    b.plan.s = name(v.plan.s);
    b.plan.sk = Array.isArray(v.plan.sk)
      ? v.plan.sk.filter((s) => SK[s]).slice(0, 8)
      : [];
  }
  /* carried marks set aside while the schedule gave the same, and ones a fusion
     line used up, so unchecking gives them back */
  if (obj(v.tr))
    for (const n of Object.keys(v.tr)) if (CP[n]) b.tr[n] = !!v.tr[n];
  if (obj(v.cl))
    for (const k of Object.keys(v.cl))
      if (Array.isArray(v.cl[k]))
        b.cl[k] = v.cl[k].filter((n) => typeof n === "string" && CP[n]);
  if (obj(v.calc)) {
    b.calc.a = name(v.calc.a);
    b.calc.b = name(v.calc.b);
    b.calc.m = name(v.calc.m);
  }
  return b;
}
let PT = ptBlank();
try {
  const raw = localStorage.getItem(PTKEY);
  if (raw) PT = ptLoad(raw);
} catch (e) {}
var OWN_DIRTY = false;
/* writes this device only, with no new stamp */
function ptStore() {
  try {
    localStorage.setItem(PTKEY, JSON.stringify(PT));
  } catch (e) {}
}
/* a change: saved here now, and to his account by the page's save code */
/* his own tap repaints the Persona page at once: leave the text box he was in first, so what he typed saves */
function leaveBox(t) {
  const x = document.activeElement;
  if (
    x &&
    x !== t &&
    /^(INPUT|TEXTAREA)$/.test(x.tagName) &&
    !/^(checkbox|radio|button)$/.test(x.type)
  )
    x.blur();
}
function ptSave() {
  PT.t = Date.now();
  ptStore();
  if (typeof queueSave === "function") queueSave("p");
}
/* his entry for a Persona: registered or carried. The schedule lines he has checked off give a starting point
   (ROUTE_OWN), and Orpheus counts as carried; his own marks on the Persona page override both */
function baseOwn(n) {
  const r = typeof ROUTE_OWN === "function" ? ROUTE_OWN(n) : null;
  if (r) return r;
  return n === START ? { reg: true, held: true, def: true } : null;
}
function mine(p) {
  const b = baseOwn(p.n),
    o = PT.own[p.n];
  if (!o) return b; /* base is only ever reg or held */
  const e = Object.assign({}, b || {}, o);
  if ("reg" in o || "held" in o) {
    delete e.def;
    delete e.route;
  }
  return e.reg || e.held ? e : null;
}
/* keeps only what differs from the starting point, so checking or unchecking schedule lines still moves the rest */
function setOwn(n, patch) {
  const o = Object.assign({}, PT.own[n] || {}, patch),
    b = baseOwn(n);
  for (const k in o) if (o[k] == null) delete o[k];
  for (const k of ["reg", "held"])
    if (k in o && !!o[k] === !!(b && b[k]) && !(k === "reg" && o.reg))
      delete o[k];
  const e = Object.assign({}, b || {}, o);
  const typed = o.lvl != null || o.cost != null || (o.sk && o.sk.some(Boolean));
  if (!Object.keys(o).length || (!e.reg && !e.held && !b && !typed))
    delete PT.own[n];
  else PT.own[n] = o;
  refreshLocks();
  ptSave();
}

/* ---------- progress: what he can get at this point of the game ---------- */
const progK = () => PT.dateK || atK();
let LOCK = new Map(),
  LOCKV = 0;
/* a DLC pack he hasn't marked as owned: never usable, even when planning past his progress */
const dlcOff = (p) =>
  p.k === "d" && !!p.u && p.u.t === "dlc" && !PT.dlc[p.u.pack] && !mine(p);
function lockOf(p) {
  if (typeof p === "string") p = CP[p];
  if (!p) return null;
  if (LOCK.has(p.n)) return LOCK.get(p.n);
  let r = null;
  const u = p.u;
  const g = GATES[p.n];
  if (mine(p)) r = null; /* registered or carried proves it's unlocked */
  else if (u && u.t === "dlc")
    r = PT.dlc[u.pack]
      ? null
      : {
          why: `${PACK[u.pack].name} (DLC, not marked as owned)`,
          k: 9e9,
          dlc: u.pack,
        };
  else if (g && g.it && !gateOpen(g))
    r = { why: g.why, when: gateMd(g), k: gateK(g), day: g.it.day.k };
  else if (u && u.t === "req" && !PT.req.includes(u.n)) {
    const o = reqOpen(u.n);
    r = {
      why: `Elizabeth's request #${u.n}${o ? `, from ${o}` : ""}, ${u.ask || ""} (reward: ${u.item})`.replace(
        ", (",
        " (",
      ),
      k: 9e9,
      req: u.n,
    };
  } else if (p.rec) {
    for (const x of p.rec) {
      const w = lockOf(x);
      if (w && (!r || w.k > r.k))
        r = { ...w, why: `its recipe needs ${x}, which needs ${w.why}` };
    }
  }
  LOCK.set(p.n, r);
  return r;
}
function refreshLocks() {
  LOCK = new Map();
  LOCKV++;
}
const available = (n) => !lockOf(n);
const lockWhy = (n) => lockOf(n);
/* DLC Personas are summoned, with no level requirement */
const aboveLevel = (p) => p.k !== "d" && p.l > curLvl() && !mine(p);
/* ok: can get now. lvl: above his level. lock: an event, request or DLC first */
function statusOf(p) {
  const lk = lockOf(p);
  if (lk) return { s: "lock", lk };
  if (aboveLevel(p)) return { s: "lvl" };
  return { s: "ok" };
}
const lvOk = (lv) => PT.opts.ignore || lv <= curLvl();
const shown = (p) =>
  PT.opts.ignore || PT.opts.locked || statusOf(p).s === "ok" || !!mine(p);
const usable = (p) =>
  !dlcOff(p) && (PT.opts.ignore || !!mine(p) || statusOf(p).s === "ok");
/* the Persona browser's shown and usable: story locks only, never his level */
const listed = (p) => PT.opts.ignore || PT.opts.locked || available(p);
/* only a level he typed hides Personas, never the page's own estimate */
const hiddenByLevel = (p) =>
  !PT.opts.showAboveLevel && !!state.lvl && aboveLevel(p);
const obtainable = (p) => !dlcOff(p) && (PT.opts.ignore || available(p));
const whyText = (p) => {
  const st = statusOf(p);
  return st.s === "lock"
    ? `Locked: ${st.lk.why}${st.lk.when ? `, from ${st.lk.when}` : ""}` +
        `${
          p.k !== "d" && p.l > curLvl() ? `. You also need to be Lv ${p.l}` : ""
        }`
    : st.s === "lvl"
      ? `Needs Lv ${p.l}`
      : "";
};
/* lowercase a leading "Needs …" only; names (Personas, Arcana, people) keep their capital */
const lowFirst = (t) => (/^Needs /.test(t) ? "n" + t.slice(1) : t);
/* one sentence: "X is locked: ..." or "You need to be Lv N to fuse X" */
const whySentence = (p) => {
  const st = statusOf(p);
  return st.s === "lock"
    ? `${p.n} is locked: ${whyText(p).replace(/^Locked: /, "")}`
    : st.s === "lvl"
      ? `You need to be Lv ${p.l} to fuse ${p.n}`
      : "";
};
/* inside a recipe row: what each locked ingredient waits for, the level joined on with "and" */
const whyFor = (ps) =>
  ps
    .filter((p) => !usable(p))
    .map((p) => {
      const st = statusOf(p),
        lv = p.k !== "d" && p.l > curLvl();
      return `${p.n}: ${
        st.s === "lock"
          ? `${lowFirst(st.lk.why)}${
              st.lk.when ? `, from ${st.lk.when}` : ""
            }` + `${lv ? `, and Lv ${p.l}` : ""}`
          : `Lv ${p.l}`
      }`;
    })
    .join("; ");

/* ---------- fusion ---------- */
/* Two Arcana: the chart gives the Arcana; the result is the lowest Persona of it at or above
   floor(average base level)+1. Past the highest one, the fan data gives the highest (not confirmed by a guide).
   Same Arcana: the highest Persona at or below average+1, never an ingredient.
   Special-fusion Personas are never normal results; locked ones are skipped until unlocked. */
function fuse(A, B, ign) {
  if (A === B) return null;
  const sp = PAIR_SPECIAL.get([A.n, B.n].sort().join("|"));
  if (sp) return { p: sp, special: 1 };
  const ra = COMP.chart[A.ai][B.ai];
  if (ra < 0) return null;
  const list = NORM[COMP.arcana[ra]] || [],
    s = A.l + B.l;
  const ok = (p) => p !== A && p !== B && !dlcOff(p) && (ign || !lockOf(p));
  const tag = (r) => {
    if (r && r.p.k === "d") r.dlcr = 1;
    return r;
  };
  if (A.a !== B.a) {
    const t = Math.floor(s / 2) + 1;
    let top = null;
    for (const p of list) {
      if (!ok(p)) continue;
      if (p.l >= t) return tag({ p });
      top = p;
    }
    return tag(top ? { p: top, cap: 1 } : null);
  }
  let r = null,
    a = null,
    b = null;
  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    if (!ok(p)) continue;
    if (!r && 2 * p.l <= s + 2) r = p;
    if (!a && 2 * p.l < s) a = p;
    if (!b && p.l <= Math.floor(s / 2)) b = p;
  }
  return tag(r ? { p: r, same: 1, differ: a !== r || b !== r } : null);
}
const TBS = {};
function table(ign) {
  ign = ign === undefined ? !!PT.opts.ignore : !!ign;
  const c = TBS[ign];
  if (c && c.v === LOCKV) return c;
  const fw = new Map(),
    rv = new Map(),
    ps = COMP.personas,
    add = (m, k, e) => {
      let l = m.get(k);
      if (!l) m.set(k, (l = []));
      l.push(e);
    };
  for (let i = 0; i < ps.length; i++)
    for (let j = i + 1; j < ps.length; j++) {
      const r = fuse(ps[i], ps[j], ign);
      if (!r) continue;
      const e = {
        a: ps[i],
        b: ps[j],
        r: r.p,
        special: r.special,
        differ: r.differ,
        cap: r.cap,
        dlcr: r.dlcr,
      };
      add(fw, ps[i], e);
      add(fw, ps[j], e);
      add(rv, r.p, e);
    }
  return (TBS[ign] = { v: LOCKV, fw, rv });
}
/* recipes that make T: its special recipe, or every normal pair */
const recipesOf = (T, ign) =>
  T.rec
    ? [{ ings: T.rec.map((n) => CP[n]), special: 1 }]
    : (table(ign).rv.get(T) || []).map((e) => ({
        ings: [e.a, e.b],
        differ: e.differ,
        special: e.special,
        cap: e.cap,
        dlcr: e.dlcr,
      }));
const ingScore = (p) => {
  const o = mine(p);
  return o && o.held ? 0 : o && o.reg ? 1 : usable(p) ? 2 : 3;
};
const sortRecipes = (rs) =>
  rs.sort(
    (x, y) =>
      x.ings.reduce((s, p) => s + ingScore(p), 0) -
        y.ings.reduce((s, p) => s + ingScore(p), 0) ||
      lsum(x.ings) - lsum(y.ings),
  );
/* a locked Persona has no recipes while locks count; with "show locked" on, list the ones that open later */
const recipesFor = (T) => {
  const lockedT = !PT.opts.ignore && !T.rec && statusOf(T).s === "lock";
  return {
    rs: sortRecipes(recipesOf(T, lockedT && PT.opts.locked ? true : undefined)),
    lockedT,
  };
};

/* ---------- skills and inheritance ---------- */
function canInherit(T, s) {
  const d = SK[s];
  if (!d) return { ok: false, why: "not a known skill" };
  if (!d[3]) return { ok: false, why: "never passed on by fusion" };
  const i = COMP.inheritElems.indexOf(d[0]);
  if (i < 0)
    return d[0] === "spe"
      ? { ok: false, why: "no fusion passes it on" }
      : { ok: true };
  return COMP.inheritTypes[T.inh][i] === "1"
    ? { ok: true }
    : { ok: false, why: `${T.n} can't inherit ${ELN[d[0]]} skills` };
}
const cantInherit = (T) =>
  COMP.inheritElems
    .filter((e, i) => COMP.inheritTypes[T.inh][i] === "0")
    .map((e) => ELN[e]);
const learnLv = (X, s) => {
  const r = X.sk.find(([n]) => n === s);
  return r ? r[1] || X.l : null;
};
/* skills X has now: the ones he entered; else its base skills plus what it learned by the level he entered */
function hasNow(X, s) {
  const o = mine(X);
  if (o && o.sk && o.sk.some(Boolean)) return o.sk.includes(s);
  const at = (o && o.lvl) || 0;
  return X.sk.some(([n, l]) => n === s && (l === 0 || l <= at));
}
/* how he gets X: carrying it (or starting the build from it), registered (summon for yen),
   a DLC Persona from a pack he owns (summon), or not at all */
const dlcOwned = (p) =>
  p.k === "d" && !!p.u && p.u.t === "dlc" && !!PT.dlc[p.u.pack];
function getIng(p, S) {
  const o = mine(p),
    start = S && p === S ? 1 : 0;
  if (o && o.held) return { k: "held", y: 0, reg: !!o.reg, start };
  if (o && o.reg)
    return {
      k: "reg",
      y: o.cost != null ? o.cost : estCost(p),
      est: o.cost == null,
      hi: o.cost == null && !!o.lvl && o.lvl > p.l,
      start,
    };
  if (dlcOwned(p)) return { k: "reg", y: estCost(p), est: 1, dlc: 1, start };
  if (start) return { k: "held", y: 0, start };
  return { k: "none", y: 0 };
}
/* what X brings to a fusion without help: a skill his copy has, or one it learns at a level he can reach */
function direct(X, s) {
  if (hasNow(X, s)) return { how: "has" };
  const lv = learnLv(X, s);
  if (!lv || !lvOk(lv)) return null;
  /* with its skills entered, a skill learned at or below its level was dropped: levelling won't bring it back */
  const o = mine(X);
  if (o && o.sk && o.sk.some(Boolean) && lv <= (o.lvl || X.l)) return null;
  return { how: "level", lv };
}
/* the same for a fresh copy, fused or summoned at base: its base skills, and what it learns by levelling */
function baseDirect(X, s) {
  const lv = learnLv(X, s);
  if (lv == null) return null;
  return lv <= X.l ? { how: "has" } : lvOk(lv) ? { how: "level", lv } : null;
}
const supplies = (Y, g, s) =>
  g.k === "none" || g.dlc ? baseDirect(Y, s) : direct(Y, s);
const okIng = (p, S) => p === S || usable(p);
const HOWRANK = { has: 0, level: 1, via: 2 };
const betterHow = (d, b) =>
  !b ||
  HOWRANK[d.how] < HOWRANK[b.how] ||
  (d.how === "level" && b.how === "level" && d.lv < b.lv);

/* every way to supply ingredient X: use or summon it, mark it missing, or fuse it first from a recipe that passes on
   wanted skills. Worked out once per X; each recipe then drops the ways that use its own ingredients or the target */
function optsAll(X, W, S, memo) {
  if (memo.has(X)) return memo.get(X);
  const g = getIng(X, S),
    out = [],
    dcov = new Map();
  for (const s of W) {
    const d = supplies(X, g, s);
    if (d) dcov.set(s, { X, ...d });
  }
  if (g.k !== "none")
    out.push({
      X,
      mode: g.k,
      g,
      cov: dcov,
      cost: g.y,
      summons: g.k === "reg" ? [[X, g]] : [],
      held: g.k === "held" ? [[X, g]] : [],
      miss: [],
      rc: null,
    });
  else
    out.push({
      X,
      mode: "none",
      cov: dcov,
      cost: 0,
      summons: [],
      held: [],
      miss: [X],
      rc: null,
    });
  /* the Persona he starts from is used as it is; one he carries isn't fused again while he holds it */
  if (g.start || g.k === "held") {
    memo.set(X, out);
    return out;
  }
  const can = W.filter((s) => !dcov.has(s) && canInherit(X, s).ok);
  if (g.k === "none" || can.length) {
    const cands = [];
    for (const rc of recipesOf(X)) {
      if (rc.ings.some((Y) => Y === X) || !rc.ings.every((Y) => okIng(Y, S)))
        continue;
      const gs = rc.ings.map((Y) => [Y, getIng(Y, S)]),
        cov = new Map();
      for (const s of W) {
        const d = baseDirect(X, s);
        if (d) cov.set(s, { X, ...d });
      }
      for (const s of W) {
        if (cov.has(s) || !canInherit(X, s).ok) continue;
        let b = null,
          by = null;
        for (const [Y, h] of gs) {
          const d = supplies(Y, h, s);
          if (d && betterHow(d, b)) {
            b = d;
            by = Y;
          }
        }
        if (b)
          cov.set(s, { X, how: "via", by, lv: b.how === "level" ? b.lv : 0 });
      }
      if (g.k !== "none" && ![...cov.keys()].some((s) => !dcov.has(s)))
        continue;
      cands.push({
        X,
        mode: "make",
        rc,
        cov,
        cost: gs.reduce((t, [, h]) => t + h.y, 0),
        summons: gs.filter(([, h]) => h.k === "reg"),
        held: gs.filter(([, h]) => h.k === "held"),
        miss: gs.filter(([, h]) => h.k === "none").map(([Y]) => Y),
      });
    }
    cands.sort(
      (a, b) =>
        b.cov.size - a.cov.size ||
        a.miss.length - b.miss.length ||
        a.cost - b.cost ||
        lsum(a.rc.ings) - lsum(b.rc.ings),
    );
    out.push(...cands);
  }
  memo.set(X, out);
  return out;
}
function optsFor(X, W, S, EX, memo) {
  const out = [];
  let mk = 0;
  for (const o of optsAll(X, W, S, memo)) {
    if (o.mode === "make") {
      if (o.rc.ings.some((Y) => EX.includes(Y)) || mk >= 6) continue;
      mk++;
    }
    out.push(o);
  }
  return out;
}
/* the date a request opens, from the Guide's request table, when that table gives one */
var REQOPEN = null;
function reqOpen(n) {
  if (!REQOPEN) {
    if (!document.querySelectorAll) return "";
    const rows = document.querySelectorAll("#reqs tbody tr");
    if (!rows.length) return "";
    REQOPEN = {};
    for (const tr of rows) {
      const td = tr.cells,
        a = td[1] && td[1].querySelector("a");
      if (a) REQOPEN[td[0].textContent.trim()] = a.textContent.trim();
    }
  }
  return REQOPEN[String(n)] || "";
}
/* a missing Persona costs more to plan around when it's a special fusion, and much more when it's locked */
const missWeight = (p) => (p.rec ? p.rec.length : 1) + (usable(p) ? 0 : 10);
/* a missing part he can fuse tonight from what he carries or has registered; a
   carried copy that isn't registered is used once */
function ownRecipe(p, inPlan, taken) {
  if (p.rec || dlcOff(p) || !usable(p)) return null;
  const r =
    sortRecipes(
      recipesOf(p).filter((x) =>
        x.ings.every((y) => {
          const o = mine(y) || {};
          return (
            usable(y) && !inPlan.has(y) && (o.reg || (o.held && !taken.has(y)))
          );
        }),
      ),
    )[0] || null;
  if (r) for (const y of r.ings) if ((mine(y) || {}).held) taken.add(y);
  return r;
}
function scoreSel(sel, W, S) {
  const cov = new Map();
  for (const o of sel)
    for (const [s, c] of o.cov) {
      const b = cov.get(s);
      if (!b || HOWRANK[c.how] < HOWRANK[b.how]) cov.set(s, c);
    }
  /* each copy he owns goes into one fusion. A registered one can be summoned again; one he only carries can't */
  const uses = new Map(),
    add = (p, g) => {
      const e = uses.get(p);
      if (e) e.n++;
      else uses.set(p, { g, n: 1 });
    };
  for (const o of sel) {
    if (o.mode === "held" || o.mode === "reg") add(o.X, o.g);
    else if (o.mode === "make")
      for (const [Y, g] of [...o.held, ...o.summons]) add(Y, g);
  }
  let clash = 0,
    extra = 0;
  /* a reg use already counts its summon in its option's cost; a held copy
     that's also registered costs a summon for each extra use */
  for (const [p, { g, n }] of uses)
    if (n > 1) {
      if (g.k === "reg") {
      } else if (g.reg) {
        const c = mine(p).cost;
        extra += (n - 1) * (c != null ? c : estCost(p));
      } else clash += n - 1;
    }
  /* a carried copy that's also the next Social Link pick has to be summoned back after */
  for (const [p, { g }] of uses)
    if (g.k === "held" && soonHas(p.n)) {
      if (g.reg) {
        const c = mine(p).cost;
        extra += c != null ? c : estCost(p);
      } else clash++;
    }
  const miss = sel.flatMap((o) => o.miss),
    leaves = sel.flatMap((o) => (o.mode === "make" ? o.rc.ings : [o.X]));
  return {
    sel,
    cov,
    uses,
    got: W.filter((s) => cov.has(s)).length,
    clash,
    miss: miss.length,
    missW: miss.reduce((t, p) => t + missWeight(p), 0),
    start: S && uses.has(S) ? 1 : 0,
    makes: sel.filter((o) => o.mode === "make").length,
    cost: sel.reduce((t, o) => t + o.cost, 0) + extra,
    lsum: lsum(leaves),
  };
}
const cmpSel = (x, y) =>
  y.got - x.got ||
  x.clash - y.clash ||
  x.missW - y.missW ||
  y.start - x.start ||
  x.makes - y.makes ||
  x.cost - y.cost ||
  x.lsum - y.lsum;
/* pick one way to supply each ingredient: every combination for small recipes, else one ingredient at a time */
function combine(rc, T, W, S, memo) {
  const I = rc.ings,
    os = I.map((X) => optsFor(X, W, S, [T, ...I.filter((Y) => Y !== X)], memo));
  let best = null;
  const better = (sc) => !best || cmpSel(sc, best) < 0;
  if (os.reduce((t, o) => t * o.length, 1) <= 400) {
    const walk = (i, sel) => {
      if (i === os.length) {
        const sc = scoreSel(sel, W, S);
        if (better(sc)) best = sc;
        return;
      }
      for (const o of os[i]) walk(i + 1, [...sel, o]);
    };
    walk(0, []);
  } else {
    let sel = os.map((o) => o[0]);
    for (let pass = 0; pass < 2; pass++)
      for (let i = 0; i < os.length; i++) {
        let b = scoreSel(sel, W, S);
        for (const o of os[i]) {
          const t = sel.slice();
          t[i] = o;
          const sc = scoreSel(t, W, S);
          if (cmpSel(sc, b) < 0) {
            b = sc;
            sel = t;
          }
        }
      }
    best = scoreSel(sel, W, S);
  }
  return best;
}

var SOONC = null;
function soonHas(n) {
  if (!SOONC) SOONC = new Map();
  if (!SOONC.has(n))
    SOONC.set(n, typeof soonPick === "function" && !!soonPick(n));
  return SOONC.get(n);
}
function buildPlans(T, want, S) {
  const memo = new Map(),
    ign = PT.opts.ignore;
  SOONC = null;
  const nat = [],
    inh = [],
    blocked = [];
  for (const s of want) {
    const lv = learnLv(T, s);
    if (lv != null) nat.push([s, lv]);
    else {
      const c = canInherit(T, s);
      c.ok ? inh.push(s) : blocked.push([s, c.why]);
    }
  }
  const plans = [];
  let skipped = 0;
  const rf = recipesFor(T),
    rs = rf.rs,
    lockedT = rf.lockedT || dlcOff(T);
  const tooHigh = !ign && T.k !== "d" && T.l > curLvl() && !mine(T);
  for (const rc of rs) {
    const ok = !lockedT && rc.ings.every((p) => okIng(p, S));
    if (!ok && !PT.opts.locked) {
      skipped++;
      continue;
    }
    const b = combine(rc, T, inh, S, memo);
    /* parts he can fuse tonight from his own count as steps with their summon costs, not as missing */
    const inPlan = new Set(
        [
          T,
          S,
          ...rc.ings,
          ...b.sel.flatMap((o) => (o.rc ? o.rc.ings : [])),
        ].filter(Boolean),
      ),
      taken = new Set(),
      own = new Map();
    let left = [],
      oc = 0;
    for (const Y of new Set(b.sel.flatMap((o) => o.miss))) {
      const pre = new Set(taken),
        r = ownRecipe(Y, inPlan, taken);
      if (!r) {
        left.push(Y);
        continue;
      }
      own.set(Y, r);
      /* a carried copy that's also the next Social Link pick: summon it back
         after if registered, else it clashes (as in scoreSel) */
      for (const y of r.ings) {
        const o = mine(y) || {},
          c = o.cost != null ? o.cost : estCost(y);
        if (!(o.held && !pre.has(y))) oc += c;
        else if (soonHas(y.n)) {
          if (o.reg) oc += c;
          else b.clash++;
        }
      }
    }
    /* a part two fusions need is made once by the steps, so the second use counts against the plan */
    {
      const all = b.sel.flatMap((o) => o.miss);
      b.clash += all.length - new Set(all).size;
    }
    if (own.size) {
      b.miss = left.length;
      b.missW = left.reduce((t, p) => t + missWeight(p), 0) + own.size * 0.5;
      b.cost += oc;
    }
    b.own = own;
    /* passing on more than one skill in one fusion isn't confirmed for every
       level, so such a plan isn't called ready */
    const multi =
      b.cov.size > 1 ||
      b.sel.some(
        (o) =>
          o.mode === "make" &&
          [...b.cov.values()].filter((c) => c.how === "via" && c.X === o.X)
            .length > 1,
      );
    plans.push({
      rc,
      ok: ok ? 1 : 0,
      ...b,
      multi,
      complete:
        ok && b.got === inh.length && !b.miss && !b.clash && !tooHigh && !multi
          ? 1
          : 0,
    });
  }
  plans.sort((x, y) => y.ok - x.ok || y.complete - x.complete || cmpSel(x, y));
  return { nat, inh, blocked, plans, skipped, lockedT, tooHigh };
}

/* ---------- views ---------- */
let listQ = "",
  listA = "",
  listMine = false;
const affCells = (r) =>
  COMP.elems
    .map((e, i) => {
      const c = RES[r[i]] || RES["-"];
      return (
        `<span class="af ${c[1]}" role="img" aria-label="${ELN[e]}: ` +
        `${c[2] || "normal"}" title="${ELN[e]}${c[2] ? ": " + c[2] : ""}"><b>` +
        `${ELS[e]}</b>${c[0] || "·"}</span>`
      );
    })
    .join("");
/* in the Personas list the two boxes already say registered or carrying, so only his own level shows */
const statusChip = (p, inList) => {
  const st = statusOf(p),
    o = mine(p);
  let h = "";
  if (o && !inList)
    h += `<span class="st mine">${o.held ? "Carrying" : "Registered"}${o.lvl ? ` · Lv ${o.lvl}` : ""}</span>`;
  else if (o && o.lvl) h += `<span class="st mine">Yours Lv ${o.lvl}</span>`;
  if (st.s === "lock")
    h +=
      `<span class="st lock">` +
      `${esc(
        st.lk.when
          ? `From ${st.lk.when}`
          : st.lk.dlc
            ? "Not owned"
            : st.lk.req
              ? `Request #${st.lk.req}` +
                `${reqOpen(st.lk.req) ? `, from ${reqOpen(st.lk.req)}` : ""}`
              : "Locked",
      )}</span>`;
  else if (st.s === "lvl") h += needsLv(p);
  return h;
};
/* shown only above the level the page goes by, which is never below a level he typed */
const needsLv = (p) =>
  `<span class="st lvl${state.lvl ? " hi" : ""}">Needs Lv ${p.l}</span>`;
const kindTag = (p) =>
  p.k === "s"
    ? `<span class="kt">Special</span>`
    : p.k === "d"
      ? `<span class="kt dlc">DLC</span>`
      : "";
const ownCls = (p, canGet = usable) =>
  canGet(p) ? (mine(p) ? "own" : "") : "lk";
/* a recipe's ingredient, with the level it needs when that level is all that keeps him from using it */
const ingHtml = (p, canGet) =>
  pn(p, ownCls(p, canGet)) + (canGet(p) && !usable(p) ? ` ${needsLv(p)}` : "");
const DIFFER =
  `<span class="flag" title="Guides give different rules for ` +
  `same-Arcana fusion. Check in game.">sources differ</span>`;
const CAPPED =
  `<span class="flag" title="These two add up past the highest Persona ` +
  `of the result's Arcana. The fan data (aqiu384) gives the highest one; ` +
  `no guide confirms it.">unconfirmed</span>`;
const DLCR =
  `<span class="flag" title="A DLC Persona as a normal fusion result: ` +
  `only the fan data (aqiu384) says so.">fan data only</span>`;
const FLAGNOTE =
  `<p class="lead"><span class="flag">sources differ</span>, <span ` +
  `class="flag">unconfirmed</span> and <span class="flag">fan data only` +
  `</span> mark a recipe the guides disagree on or don't confirm. Check ` +
  `it in game.</p>`;
const flagNote = (h) => (/class="flag" title=/.test(h) ? FLAGNOTE : "");
const flags = (rc) =>
  (rc.differ ? " " + DIFFER : "") +
  (rc.cap ? " " + CAPPED : "") +
  (rc.dlcr ? " " + DLCR : "");

/* where the Persona views think he is, and any option that changes what they show */
function ptNowText() {
  const from = atK();
  return PT.opts.ignore
    ? "Planning past your progress: every Persona and level counts, except DLC you don't own"
    : `At ${
        PT.dateK
          ? `${
              Math.floor(PT.dateK / 100) % 100
            }/${PT.dateK % 100} (date you set)`
          : from < 99999999
            ? `${Math.floor(from / 100) % 100}/${from % 100}`
            : "the end"
      }` + `, Lv ${curLvl()}`;
}
function settingsHtml() {
  const on = [PT.opts.locked && "showing what you can't get yet"].filter(
    Boolean,
  );
  return (
    `<p class="ptline"><span>${esc(ptNowText())}` +
    `${on.length ? ` · <span class="on">${on.join(", ")}</span>` : ""}` +
    `</span><button type="button" class="sm" data-openset>Change` +
    `</button></p>`
  );
}
function panelCompHtml() {
  return (
    `<h3 class="lab">Progress</h3><label class="ck"><input ` +
    `type="checkbox" data-opt="locked" ${PT.opts.locked ? "checked" : ""}>` +
    `<span>Show what I can't get yet` +
    `</span></label>
<label class="ck"><input type="checkbox" ` +
    `data-opt="ignore" ${PT.opts.ignore ? "checked" : ""}><span>Plan past ` +
    `my progress</span></label>
${setupHtml()}`
  );
}
/* the game's year runs April 2009 to March 2010, so a month and a day name one date */
const MON = [
  "",
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const yrOf = (m) => (m >= 4 ? 2009 : 2010),
  dimOf = (m) => new Date(yrOf(m), m, 0).getDate();
function dateFrom(m, d) {
  if (!m) return null;
  const k = yrOf(m) * 1e4 + m * 100 + Math.min(Math.max(1, d || 1), dimOf(m));
  return Math.max(20090407, Math.min(20100305, k));
}
function setupHtml() {
  const dk = PT.dateK,
    m = dk ? Math.floor(dk / 100) % 100 : 0,
    d = dk ? dk % 100 : 0;
  return (
    `<div>
<div><h3 class="lab">Game date</h3><p class="lead">Starts from ` +
    `what you've checked off. Pick a month to plan as if you were on ` +
    `another day. Your level is the field ` +
    `above.</p>
<div class="dsel"><label class="fld"><span>Month</span>` +
    `<select data-pt="month"><option value="">From what I've checked off` +
    `</option>${[4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3]
      .map(
        (x) =>
          `<option value="${x}"${x === m ? " selected" : ""}>${MON[x]} ` +
          `${yrOf(x)}</option>`,
      )
      .join("")}` +
    `</select></label>
<label class="fld"><span>Day</span><select ` +
    `data-pt="day"${m ? "" : " disabled"}>` +
    `${Array.from(
      { length: m ? dimOf(m) : 31 },
      (_, i) =>
        `<option value="${i + 1}"${i + 1 === d ? " selected" : ""}>${i + 1}` +
        `</option>`,
    ).join("")}` +
    `</select></label></div></div>
<div><h3 class="lab">DLC owned</h3><p ` +
    `class="lead">Owned packs add their Personas to the compendium. <span ` +
    `class="unsure">Going by the fan data, they also become normal fusion ` +
    `results; no guide confirms it.</span></p>` +
    `${COMP.packs
      .map(
        (k) =>
          `<label class="ck"><input type="checkbox" data-pack="${k.id}" ` +
          `${PT.dlc[k.id] ? "checked" : ""}><span>${esc(k.name)} <small>` +
          `${k.personas.length} Personas</small></span></label>`,
      )
      .join("")}</div>
<div><h3 class="lab">Elizabeth's ` +
    `requests done</h3><p class="lead">Only the ones whose reward unlocks ` +
    `a Persona.</p>` +
    `${REQ_UNLOCKS.map(
      (p) =>
        `<label class="ck"><input type="checkbox" data-req="${p.u.n}" ` +
        `${PT.req.includes(p.u.n) ? "checked" : ""}><span>#${p.u.n} ` +
        `${esc(p.u.item)} <small>${
          p.u.ask ? esc(p.u.ask) + "; " : ""
        }unlocks ` +
        `${esc(p.n)}</small></span></label>`,
    ).join("")}</div>
</div>`
  );
}

function renderPersonas() {
  const el = document.getElementById("personas");
  if (!el.dataset.built) {
    el.dataset.built = 1;
    el.innerHTML =
      `<h2>Personas</h2><div id="pset"></div>
<div class="filt"><input type="search" ` +
      `id="pq" placeholder="Search Personas or skills" aria-label="Search ` +
      `Personas or skills"><select id="pa" aria-label="Arcana"><option ` +
      `value="">All Arcana</option>` +
      `${ARC_ORDER.map((a) => `<option>${a}</option>`).join("")}</select>
<select id="pm" aria-label="Which ` +
      `Personas"><option value="">All Personas</option><option ` +
      `value="1">Only mine</option>` +
      `</select></div>
<div class="tw"><table class="plist"><thead><tr>` +
      `<th>Persona</th><th class="n">Lv</th><th class="afh">Affinities</th>` +
      `<th>Status</th><th class="rgh"><span>Registered</span></th><th ` +
      `class="rgh"><span>Carrying</span></th></tr></thead><tbody id="prows">` +
      `</tbody></table></div><p class="lead" id="phid"></p>`;
    el.querySelector("#pq").addEventListener("input", (e) => {
      listQ = e.target.value.trim().toLowerCase();
      renderRows();
    });
    el.querySelector("#pa").addEventListener("change", (e) => {
      listA = e.target.value;
      renderRows();
    });
    el.querySelector("#pm").addEventListener("change", (e) => {
      listMine = !!e.target.value;
      renderRows();
    });
  }
  document.getElementById("pset").innerHTML = settingsHtml() + carryWarning();
  renderRows();
}
function renderRows() {
  let hid = 0,
    hidAbove = 0;
  const rows = COMP.personas.filter((p) => {
    if (listA && p.a !== listA) return false;
    if (listMine && !mine(p)) return false;
    if (
      listQ &&
      !p.n.toLowerCase().includes(listQ) &&
      !p.sk.some(([s]) => s.toLowerCase().includes(listQ))
    )
      return false;
    if (!listed(p)) {
      hid++;
      return false;
    }
    if (hiddenByLevel(p)) {
      hidAbove++;
      return false;
    }
    return true;
  });
  document.getElementById("prows").innerHTML =
    rows
      .map((p) => {
        const dim = !obtainable(p);
        return (
          `<tr class="${dim ? "dim" : ""}" style="--c:${ARC[p.a].c}"><td><span ` +
          `class="pill">${p.a}</span>${pn(p, ownCls(p, obtainable))}` +
          `${kindTag(p)}${
            listQ && !p.n.toLowerCase().includes(listQ)
              ? `<small class="skm">${p.sk
                  .filter(([s]) => s.toLowerCase().includes(listQ))
                  .slice(0, 2)
                  .map(
                    ([s, l]) =>
                      `${esc(s)} ${l ? `at Lv ${l}` : "from the start"}`,
                  )
                  .join(", ")}</small>`
              : ""
          }</td><td class="n">${p.l}` +
          `</td><td class="afc"><span class="afs">${affCells(p.r)}</span></td>` +
          `<td class="stc">${statusChip(p, 1)}</td>` +
          `${
            statusOf(p).s === "lock" || dlcOff(p)
              ? `<td class="rgc"></td><td class="rgc"></td>`
              : `<td class="rgc"><label class="lreg"><input type="checkbox" ` +
                `data-lreg="${esc(p.n)}" ${
                  (mine(p) || {}).reg ? "checked" : ""
                } ` +
                `aria-label="${esc(p.n)} registered"></label></td><td class="rgc">` +
                `<label class="lreg"><input type="checkbox" data-lheld="${esc(p.n)}" ` +
                `${
                  (mine(p) || {}).held ? "checked" : ""
                } aria-label="${esc(p.n)} ` +
                `carrying"></label></td>`
          }</tr>`
        );
      })
      .join("") || `<tr><td colspan="6">Nothing matches.</td></tr>`;
  const lockedNote = hid
    ? `${more(hid, "Persona", "Personas")} you can't get yet ` +
      `${hid === 1 ? "is" : "are"} hidden. Turn on "Show what I can't get ` +
      `yet" in Settings to see ${hid === 1 ? "it" : "them"}.`
    : "";
  const levelNote = hidAbove
    ? `${more(hidAbove, "Persona", "Personas")} above Lv ${curLvl()} ` +
      `${hidAbove === 1 ? "is" : "are"} hidden. Turn on "Show Personas ` +
      `above my level" in Settings to see ${hidAbove === 1 ? "it" : "them"}.`
    : "";
  document.getElementById("phid").textContent = [lockedNote, levelNote]
    .filter(Boolean)
    .join(" ");
}

function recipeRows(T, rs, limit, lockedT, canGet, mark) {
  const out = [];
  let hidden = 0;
  for (const rc of rs) {
    const ok = !lockedT && rc.ings.every(canGet);
    if (!ok && !PT.opts.locked && !rc.special) {
      hidden++;
      continue;
    }
    out.push({ rc, ok });
  }
  const n = out.length,
    cut = limit && n > limit ? out.slice(0, limit) : out;
  return {
    html: cut
      .map(({ rc, ok }) => {
        const w = whyFor(rc.ings.filter((p) => !canGet(p)));
        return (
          `<li class="${ok ? "" : "dim"}">` +
          `${rc.ings.map((p) => ingHtml(p, canGet)).join(" + ")}` +
          `${mark ? mark(rc) : ""}${flags(rc)}` +
          `${w ? ` <small>${esc(w)}</small>` : ""}</li>`
        );
      })
      .join(""),
    n,
    hidden,
    more: n - cut.length,
  };
}
const needLine = (n, listed) =>
  n
    ? `<p class="lead">${
        listed
          ? more(n, "more recipe needs", "more recipes need")
          : more(n, "recipe needs", "recipes need")
      }` + ` Personas you can't get yet.</p>`
    : "";

/* the warning when more Personas are marked carrying than the game lets him
   carry; his boxes stay as he set them */
function carryWarning() {
  const carried = COMP.personas.filter((p) => (mine(p) || {}).held).length;
  return carried > CARRY_LIMIT.most
    ? `<p class="carrywarn">You've marked ${carried} Personas as carrying; ` +
        `you can carry ${CARRY_LIMIT.most} at most.</p>`
    : "";
}
/* the header button: what he has of it, or a way to add it */
function mineBtn(p) {
  const o = mine(p) || {};
  return o.reg || o.held
    ? `<button type="button" class="mine-b" data-gomy>My copy: ` +
        `${o.held ? "carrying" : "registered"}` +
        `${o.lvl ? ` · Lv ${o.lvl}` : ""}</button>`
    : statusOf(p).s === "lock" || dlcOff(p)
      ? ""
      : `<button type="button" class="main" data-addreg="${esc(p.n)}">I have this Persona</button>`;
}
function renderPersona(slug) {
  const el = document.getElementById("persona");
  const p = BYSLUG[slug];
  if (!p) {
    el.innerHTML = `<p class="lead">No Persona by that name. <a href="#personas">All Personas</a></p>`;
    return;
  }
  const A = ARC[p.a],
    st = statusOf(p),
    o = mine(p) || {};
  const skillRows =
    p.sk
      .map(([s, l]) => {
        const d = SK[s] || [];
        return (
          `<tr><td class="n">${l ? l : "Base"}</td><td>${esc(s)}` +
          `${d[3] ? "" : ` <span class="flag">not passed on</span>`}</td><td>` +
          `${ELN[d[0]] || ""}</td><td class="n">${esc(d[1] || "")}</td><td>` +
          `${esc(d[2] || "Not in the sources")}</td></tr>`
        );
      })
      .join("") +
    (p.th || [])
      .map((s) => {
        const d = SK[s] || [];
        return (
          `<tr class="th"><td class="n">Theurgy</td><td>${esc(s)}</td><td>` +
          `${ELN[d[0]] || ""}</td><td class="n">${esc(d[1] || "")}</td><td>` +
          `${esc(d[2] || "")}</td></tr>`
        );
      })
      .join("");
  const no = cantInherit(p);
  const { rs: rs0, lockedT } = recipesFor(p);
  const sr = typeof SCHED_REC === "function" ? SCHED_REC(p) : null;
  const isSr = (rc) =>
    sr &&
    rc.ings.length === 2 &&
    sr.rec.every((n) => rc.ings.some((x) => x.n === n));
  const rs = sr ? [...rs0.filter(isSr), ...rs0.filter((rc) => !isSr(rc))] : rs0;
  const R = recipeRows(p, rs, 12, lockedT, obtainable, (rc) =>
    isSr(rc)
      ? ` <span class="kt">Schedule, ${sr.day.m}/${sr.day.d}</span>`
      : "",
  );
  const fw = (table().fw.get(p) || []).filter(
    (e) => !e.special || e.r.rec.length === 2,
  );
  const groups = new Map();
  let fwHidden = 0;
  for (const e of fw) {
    const partner = e.a === p ? e.b : e.a;
    const vis = (obtainable(partner) && obtainable(e.r)) || PT.opts.locked;
    if (!vis) {
      fwHidden++;
      continue;
    }
    if (!groups.has(e.r)) groups.set(e.r, []);
    groups.get(e.r).push({ partner, e });
  }
  const gl = [...groups].sort((x, y) => x[0].l - y[0].l);
  const becomes = gl
    .map(
      ([r, ps]) =>
        `<li class="${obtainable(r) ? "" : "dim"}"><span class="res">` +
        `${pn(r, ownCls(r, obtainable))} ` +
        `<small>${r.a} · Lv ${r.l}${ps[0].e.special ? " · special" : ""}` +
        `</small></span><span ` +
        `class="with">with ${ps
          .sort(
            (a, b) =>
              ingScore(a.partner) - ingScore(b.partner) ||
              a.partner.l - b.partner.l,
          )
          .map(
            (x) =>
              pn(x.partner, ownCls(x.partner, obtainable)) +
              (x.e.differ || x.e.cap || x.e.dlcr
                ? `<sup class="flag" title="` +
                  `${
                    x.e.differ
                      ? "Guides differ on same-Arcana results"
                      : x.e.cap
                        ? "Level rule past the top of an Arcana is unconfirmed"
                        : "Only the fan data makes DLC Personas normal results"
                  }">?</sup>`
                : ""),
          )
          .join(", ")}</span></li>`,
    )
    .join("");
  const partOf = (PART_OF.get(p.n) || [])
    .filter((r) => r.rec.length > 2)
    .filter((r) => {
      const vis =
        PT.opts.locked ||
        (obtainable(r) && r.rec.every((x) => !CP[x] || obtainable(CP[x])));
      if (!vis) fwHidden++;
      return vis;
    })
    .map(
      (r) =>
        `<li class="${obtainable(r) ? "" : "dim"}"><span class="res">` +
        `${pn(r, ownCls(r, obtainable))} ` +
        `<small>${r.a} · Lv ${r.l} · special</small></span><span ` +
        `class="with">with ${r.rec
          .filter((x) => x !== p.n)
          .map((x) => pn(x, ownCls(CP[x], obtainable)))
          .join(" + ")}</span></li>`,
    )
    .join("");
  const skOpts =
    o.sk && o.sk.some(Boolean)
      ? o.sk
      : p.sk.filter(([s, l]) => !l).map(([s]) => s);
  const nerd = p.n === "Arsene";
  const dlc =
    p.u && p.u.t === "dlc"
      ? `<p class="lead">From the ${esc(PACK[p.u.pack].name)}. Summon it from ` +
        `the compendium once the pack is installed, for ${yen(estCost(p))} ` +
        `est. <span class="unsure">One guide (Siliconera) says the first ` +
        `summon is free.</span>` +
        `${
          p.rec
            ? nerd
              ? " The fan data (aqiu384) also lists a special recipe for it, and The " +
                "Nerd Stash confirms it."
              : ` <span class="unsure">The fan data (aqiu384) also lists a special ` +
                `recipe for it; no guide confirms one.</span>`
            : ` <span class="unsure">The fan data (aqiu384) also lets it come out ` +
              `of normal fusions once installed; no guide confirms it.</span>`
        }</p>`
      : "";
  const lockedN = lockedT && !PT.opts.locked ? recipesOf(p, true).length : 0;
  const makeHead = p.rec
    ? p.k === "d"
      ? `<p class="lead">${
          nerd
            ? "Special recipe from the fan data and The Nerd Stash."
            : "Special recipe from the fan data only."
        }</p>`
      : `<p class="lead">Special fusion only.</p>`
    : lockedT && PT.opts.locked
      ? `<p class="lead">These open once ${esc(p.n)} is unlocked.</p>`
      : lockedN
        ? `<p class="lead">${more(lockedN, "recipe opens", "recipes open")} ` +
          `once ${esc(p.n)} is unlocked. Turn on "Show what I can't get yet" in ` +
          `Settings to see ${lockedN === 1 ? "it" : "them"}.</p>`
        : "";
  el.innerHTML =
    `<div class="ph" style="--c:${A.c}">${backLink("#personas", "All Personas")}
<div class="phh"><a class="pill" ` +
    `href="#social/${A.slug}">${p.a}</a><h2>${esc(p.n)}</h2><span ` +
    `class="lvb" title="Base level">Lv ${p.l}</span>${kindTag(p)}` +
    `${
      st.s !== "lock"
        ? statusChip(p).replace(/<span class="st mine">.*?<\/span>/, "")
        : statusChip(p).replace(
            /<span class="st (lvl|lock|mine)">.*?<\/span>/g,
            "",
          )
    }` +
    `${mineBtn(p)}</div>
${
  st.s === "lock"
    ? `<p class="lockwhy">${esc(whyText(p).replace(/([^.!?])$/, "$1."))}` +
      `${
        st.s === "lock" && st.lk.day
          ? ` <a href="#day-${st.lk.day}">See the day</a>`
          : ""
      }` +
      `${
        st.s === "lock" && st.lk.req
          ? ` <button type="button" class="sm" data-reqdone="${st.lk.req}">I've ` +
            `done this request</button>`
          : ""
      }</p>`
    : ""
}
${dlc}${(p.x || []).map((x) => `<p class="unsure">${esc(x)}</p>`).join("")}${settingsHtml()}</div>
<div class="pgrid" style="--c:${A.c}">
<section class="card"><h3>Stats` +
    `</h3><div class="stats" role="img" aria-label="` +
    `${STATS.map((x, i) => `${x} ${p.st[i]}`).join(", ")}">` +
    `${p.st
      .map(
        (v, i) =>
          `<span class="sn">${STATS[i]}</span><span class="sb"><i style="width:` +
          `${Math.round((v / Math.max(...p.st)) * 100)}%"></i></span><span ` +
          `class="sv">${v}</span>`,
      )
      .join("")}</div>
<h4>Affinities</h4><div class="afs ` +
    `big">${affCells(p.r)}</div><p class="lead">Wk weak, Rs resists, Nu ` +
    `nulls, Rp repels, Dr drains. Sl Slash, Stk Strike, Pi Pierce, then ` +
    `Fire, Ice, Elec, Wind, Light, Dark, Almighty.` +
    `</p></section>
<section class="card mycopy" id="mycopy" tabindex="-1"><h3>My copy</h3>
<div class="own" data-n="${esc(p.n)}` +
    `"><label class="ck"><input type="checkbox" data-own="reg" ` +
    `${o.reg ? "checked" : ""}><span>Registered in my compendium` +
    `</span></label>
<label class="ck"><input type="checkbox" data-own="held" ${o.held ? "checked" : ""}><span>Carrying it now</span></label>
${carryWarning()}
${
  o.def
    ? `<p class="lead">Your first Persona, so it counts as carried. Uncheck ` +
      `it if you've fused it away.</p>`
    : o.route
      ? `<p class="lead">Set from the schedule: you checked off the line that ` +
        `${o.held ? "gets it" : "uses it"} (${md(o.day)}). Change either box ` +
        `if your game differs.</p>`
      : ""
}
${
  o.reg || o.held
    ? `<div class="ofl"><label class="fld"><span>Level</span><input ` +
      `type="number" inputmode="numeric" min="1" max="99" data-own="lvl" ` +
      `value="${o.lvl || ""}" placeholder="` +
      `${p.l}"></label>
<label class="fld"><span>Summon cost</span><input ` +
      `type="number" inputmode="numeric" min="0" data-own="cost" value="` +
      `${o.cost != null ? o.cost : ""}" placeholder="${estCost(p)}">` +
      `</label></div>
<p class="why" data-ownmsg role="status" hidden></p><p ` +
      `class="lead">Leave cost empty to use the estimate, ${yen(estCost(p))} ` +
      `at base stats. <span class="unsure">Estimate from the fan data's ` +
      `formula; it matches the prices Samurai Gamers lists, such as Pixie ` +
      `¥2,169 and Thor ¥46,521.</span></p>
<h4>${esc(p.n)}'s skills now</h4>` +
      `<div class="osk">` +
      `${Array.from(
        { length: 8 },
        (_, i) =>
          `<input data-ac="s" autocomplete="off" autocapitalize="off" ` +
          `spellcheck="false" data-sk="${i}" value="${esc((o.sk || [])[i] || "")}` +
          `" placeholder="${esc(i < skOpts.length ? skOpts[i] : "empty")}" ` +
          `aria-label="Skill ${i + 1}">`,
      ).join("")}</div>
<p class="lead">Leave every slot ` +
      `empty to use its base skills, plus what it learns by the level above. ` +
      `Fill any slot and only the filled skills count. The Builder plans ` +
      `from these.</p>`
    : `<p class="lead">Not in your compendium yet. Check a box above once ` +
      `you have it, then enter its level, summon cost and skills.</p>`
}</div>
<p><a class="btn" href="#fuse" data-plan="${esc(p.n)}">Plan a build for ${esc(p.n)}</a></p></section>
<section class="card"><h3>How to ` +
    `make it</h3>${makeHead}` +
    `${
      R.html || !lockedN
        ? `<ul class="rl">` +
          `${
            R.html ||
            `<li>${
              p.k === "d" && !p.rec && dlcOff(p)
                ? "Mark its pack as owned in Settings to see recipes."
                : "No recipe you can use yet." +
                  (p.k !== "d" &&
                  !p.rec &&
                  !p.u &&
                  p.n !== START &&
                  !(typeof GATES !== "undefined" && GATES[p.n])
                    ? " Shuffle Time can also hand out Persona cards, depending on the floor."
                    : "")
            }</li>`
          }</ul>`
        : ""
    }
${flagNote(R.html)}${
      R.more
        ? `<p class="lead">${R.more} more. <a href="#fuse" data-make="` +
          `${esc(p.n)}">See them all</a></p>`
        : ""
    }` +
    `${needLine(R.hidden, !!R.html)}</section>
<section class="card wide"><h3>Skills` +
    `</h3><div class="tw"><table class="sk"><thead><tr><th class="n">Lv` +
    `</th><th>Skill</th><th>Type</th><th class="n">Cost</th><th>Effect</th>` +
    `</tr></thead><tbody>${skillRows}</tbody>` +
    `</table></div>
<p class="lead">Inherits: ${
      no.length ? `can't take ${no.join(", ")} skills.` : "any element."
    }` +
    `${
      p.h
        ? ` Heart item: ${esc(p.h[0])}` +
          `${
            p.h[1]
              ? `, at Lv ${p.h[1]} <span class="unsure">(level from one data set)</span>`
              : ""
          }.`
        : " No heart item."
    }` +
    `</p></section>
<section class="card"><h3>What it can become</h3><ul ` +
    `class="bl">` +
    `${
      becomes || (partOf ? "" : "<li>Nothing you can make with it yet.</li>")
    }` +
    `${partOf}</ul>` +
    `${
      /class="flag"/.test(becomes)
        ? `<p class="lead"><sup class="flag">?</sup> marks a result the guides ` +
          `disagree on or don't confirm. Check it in game.</p>`
        : ""
    }` +
    `${
      fwHidden
        ? `<p class="lead">` +
          `${
            becomes || partOf
              ? more(fwHidden, "more needs", "more need")
              : fwHidden + (fwHidden === 1 ? " result needs" : " results need")
          }` +
          ` a partner or result you can't get yet.</p>`
        : ""
    }</section>
</div>`;
}

/* one plan as steps in play order: summon, level the parents, fuse the parts, level, then the final fusion */
function planHtml(T, pl, i, S) {
  const rc = pl.rc,
    steps = [],
    shop = [],
    missing = [],
    used = new Map();
  /* how to get a Persona the plan lacks, without using the target, the start or anything else in this plan */
  const inPlan = new Set(
    [
      T,
      S,
      ...rc.ings,
      ...pl.sel.flatMap((o) => (o.rc ? o.rc.ings : [])),
    ].filter(Boolean),
  );
  const missHow = (p) => {
    if (dlcOff(p)) return `needs the ${esc(PACK[p.u.pack].name)}`;
    if (!usable(p)) return esc(lowFirst(whySentence(p)));
    if (p.rec) return `special fusion: ${p.rec.map(esc).join(" + ")}`;
    const r = sortRecipes(
      recipesOf(p).filter((x) =>
        x.ings.every((y) => usable(y) && !inPlan.has(y)),
      ),
    )[0];
    if (r) return `fuse ${r.ings.map((x) => esc(x.n)).join(" + ")}`;
    return recipesOf(p).some((x) => x.ings.every(usable))
      ? "its recipes use Personas this plan already uses"
      : "no fusion makes it from what you can get now";
  };
  /* a missing part whose recipe he already has (carried or registered) is fused from it as normal steps */
  const fromMine = (p) => (pl.own && pl.own.get(p)) || null;
  /* why he can't get a part yet, without its name: a pack he doesn't own, a lock, or his level */
  const cantGet = (p) =>
    dlcOff(p)
      ? `it needs the ${PACK[p.u.pack].name}`
      : usable(p)
        ? ""
        : statusOf(p).s === "lvl"
          ? `you need to be Lv ${p.l}`
          : whyText(p).replace(/^Locked: /, "");
  const gotFirst = new Set();
  const getFirst = (ps) => {
    const left = [];
    for (const Y of ps)
      if (gotFirst.has(Y)) {
        steps.push(
          `<span class="lockwhy">This plan uses ${pn(Y)} in two fusions, and ` +
            `these steps make one. Make a second the same way, or pick another ` +
            `plan.</span>`,
        );
        continue;
      } else if (!used.has(Y)) {
        gotFirst.add(Y);
        used.set(Y, 0);
        const r = fromMine(Y);
        if (r) {
          for (const y of r.ings) {
            const o = mine(y) || {};
            use(y, o.held && !used.get(y) ? { k: "held" } : { reg: true });
          }
          steps.push(
            `Fuse ${r.ings.map((x) => pn(x)).join(" + ")} into ${pn(Y)}.`,
          );
          continue;
        }
        left.push(Y);
        const h = missHow(Y);
        steps.push(
          cantGet(Y)
            ? `You need ${pn(Y)}, which you can't get yet: ${esc(cantGet(Y))}.`
            : /^(fuse|special fusion)/.test(h)
              ? `Get ${pn(Y)} first (${h}).`
              : `You need ${pn(Y)}. ${h.charAt(0).toUpperCase() + h.slice(1)}.`,
        );
      }
    return left;
  };
  const MULTI = ` <sup class="flag">?</sup>`;
  /* the first use of a copy he carries is free; a registered one is summoned
     for each use; a second use of one he only carries clashes */
  const use = (p, g) => {
    const n = used.get(p) || 0;
    used.set(p, n + 1);
    if (n === 0 && g.k === "held") {
      steps.push(
        g.start ? `Start from ${pn(p)}.` : `Use the ${pn(p)} you're carrying.`,
      );
      /* it may be what he brings to the next Social Link */
      const sp = typeof soonPick === "function" ? soonPick(p.n) : null,
        o = mine(p) || {};
      if (sp) {
        if (o.reg) {
          const c = o.cost != null ? o.cost : estCost(p);
          steps.push(
            `${pn(p)} is your ${esc(sp.a)} pick for ${md(sp.it.day)}: summon it back after.`,
          );
          shop.push([p, { y: c, est: o.cost == null, back: md(sp.it.day) }]);
        } else
          steps.push(
            `<span class="lockwhy">${pn(p)} is your ${esc(sp.a)} pick for ` +
              `${md(sp.it.day)}, and it isn't registered: fusing it leaves nothing ` +
              `to bring.</span>`,
          );
      }
      return;
    }
    if (g.k === "reg" || g.reg) {
      const c = mine(p).cost,
        y = g.k === "reg" ? g.y : c != null ? c : estCost(p),
        est = g.k === "reg" ? g.est : c == null;
      steps.push(`Summon ${pn(p)}${n ? " again" : ""} from the compendium.`);
      shop.push([p, { y, est, dlc: g.dlc, hi: g.hi, again: n > 0 }]);
      return;
    }
    steps.push(
      `<span class="lockwhy">This plan needs a second ${pn(p)}, and you ` +
        `only carry one. Register it first, or pick another plan.</span>`,
    );
  };
  let lvNeed = false;
  const lvLine = (X, n, ss) => {
    const o = mine(X),
      at = (o && o.lvl) || X.l,
      k = ss.map(esc).join(" and ");
    if (at < n) lvNeed = true;
    return o && !o.def
      ? at >= n
        ? `${pn(X)} is Lv ${at}, so it knows ${k}.`
        : `${pn(X)} is Lv ${at}${o.lvl ? "" : " unless you registered it higher"}: level it to ${n} so it learns ${k}.`
      : `Level ${pn(X)} to ${n} so it learns ${k}.`;
  };
  const lvSteps = (list) => {
    const m = new Map();
    for (const [X, n, s] of list) {
      if (!m.has(X)) m.set(X, { n: 0, s: [] });
      const e = m.get(X);
      e.n = Math.max(e.n, n);
      e.s.push(s);
    }
    for (const [X, e] of m) steps.push(lvLine(X, e.n, e.s));
  };
  /* each part fused first, in order: its ingredients, their levels, the fusion */
  for (const o of pl.sel)
    if (o.mode === "make") {
      missing.push(...getFirst(o.miss));
      for (const [Y, g] of [...o.held, ...o.summons]) use(Y, g);
      lvSteps(
        [...pl.cov]
          .filter(([, c]) => c.how === "via" && c.X === o.X && c.lv)
          .map(([s, c]) => [c.by, c.lv, s]),
      );
      const picks = [...pl.cov]
        .filter(([, c]) => c.how === "via" && c.X === o.X)
        .map(([s]) => s);
      steps.push(
        `Fuse ${o.rc.ings.map((p) => pn(p)).join(" + ")} into ${pn(o.X)}` +
          `${
            picks.length ? ` and pass on ${picks.map(esc).join(", ")}` : ""
          }.` +
          `${o.rc.differ || o.rc.cap || o.rc.dlcr ? " " + flags(o.rc) : ""}` +
          `${picks.length > 1 ? MULTI : ""}`,
      );
    }
  /* levelling a Persona goes right under the step that gets it */
  const lvAt = [...pl.cov].filter(([, c]) => c.how === "level"),
    lvDone = new Set();
  for (const o of pl.sel) {
    if (o.mode === "held" || o.mode === "reg") {
      use(o.X, o.g);
      const l = lvAt.filter(([, c]) => c.X === o.X);
      l.forEach((e) => lvDone.add(e));
      lvSteps(l.map(([s, c]) => [c.X, c.lv, s]));
    } else if (o.mode === "none") missing.push(...getFirst(o.miss));
  }
  lvSteps(lvAt.filter((e) => !lvDone.has(e)).map(([s, c]) => [c.X, c.lv, s]));
  const pick = [...pl.cov.keys()];
  steps.push(
    `Fuse ${rc.ings.map((p) => pn(p)).join(" + ")} into ${pn(T)}` +
      `${pick.length ? ` and pass on ${pick.map(esc).join(", ")}` : ""}.` +
      `${pick.length > 1 ? MULTI : ""}`,
  );
  const total = shop.reduce((t, [, g]) => t + g.y, 0),
    uniq = [...new Set(missing)];
  const learners = (s) =>
    COMP.personas
      .filter((p) => learnLv(p, s) != null && usable(p))
      .sort(
        (a, b) =>
          lvOk(learnLv(b, s)) - lvOk(learnLv(a, s)) ||
          learnLv(a, s) - learnLv(b, s),
      )
      .slice(0, 3)
      .map((p) => {
        const l = learnLv(p, s);
        return `${esc(p.n)} at ${l === p.l ? "base" : "Lv " + l}${lvOk(l) ? "" : ", above yours"}`;
      });
  const lost = (pl.lost || []).map((s) => {
    const l = learners(s);
    return `${esc(s)}${l.length ? ` (learned by ${l.join(", ")})` : ""}`;
  });
  return (
    `<li class="plan${pl.ok ? "" : " dim"}"><div class="plh"><b>${i + 1}` +
    `</b>${rc.ings.map((p) => pn(p, ownCls(p))).join(" + ")}` +
    `${rc.special ? ` <span class="kt">Special</span>` : ""}` +
    `${flags(rc)}
<span class="cov">${[
      pl.want ? `${pl.got}/${pl.want} skills` : "",
      pl.complete ? (lvNeed ? "ready after levelling" : "ready") : "",
    ]
      .filter(Boolean)
      .join(" · ")}` +
    `</span></div>
${pl.ok ? "" : `<p class="lockwhy">${esc(whyFor(rc.ings) || (pl.lockedT ? whySentence(T) : ""))}</p>`}
<ol>${steps.map((s) => `<li>${s}</li>`).join("")}</ol>
${lost.length ? `<p class="lead">Nothing in this plan passes on ${lost.join("; ")}.</p>` : ""}
${
  shop.length || uniq.length
    ? `<table class="shop"><tbody>` +
      `${shop
        .map(
          ([p, g]) =>
            `<tr><td>Summon ${esc(p.n)}` +
            `${g.back ? ` back for ${g.back}` : g.again ? " again" : ""}` +
            `${
              g.dlc
                ? ` <small>DLC, may be free the first time (one guide)</small>`
                : g.hi
                  ? ` <small>costs more at its registered level</small>`
                  : ""
            }` +
            `</td><td class="n">${g.hi ? "from " : ""}${yen(g.y)}` +
            `${g.est ? " est." : ""}</td></tr>`,
        )
        .join("")}
${uniq
  .map(
    (p) =>
      (cantGet(p)
        ? `<tr class="miss lk"><td>Can't get yet: ${pn(p)} <small>` +
          `${esc(cantGet(p))}</small></td>`
        : `<tr class="miss nr"><td>Not registered: ${pn(p)} <small>${missHow(p)}` +
          `</small></td>`) + `<td class="n">no price</td></tr>`,
  )
  .join("")}
${
  total
    ? `<tr class="tot"><td>Total${
        uniq.length ? " (plus what's missing)" : ""
      }` +
      `</td><td class="n">` +
      `${total && shop.some(([, g]) => g.hi) ? "from " : ""}${yen(total)}` +
      `${shop.some(([, g]) => g.est) ? " est." : ""}</td></tr>`
    : ""
}` +
      `</tbody></table>`
    : ""
}</li>`
  );
}

function renderFuse() {
  const el = document.getElementById("fuse");
  if (!el.dataset.built) {
    el.dataset.built = 1;
    el.innerHTML =
      `<h2>Fuse</h2><div id="fset"></div>
<section class="card" aria-labelledby="builder-heading">` +
      `<h3 id="builder-heading">Builder</h3><p class="lead">Pick a target, ` +
      `the skills you want on it, and a ` +
      `Persona to start from if you have one. Plans prefer what you carry ` +
      `and have registered, and can fuse an ingredient first to pass a ` +
      `skill on.</p>
<div class="bform"><label class="fld"><span>Target` +
      `</span><input data-ac="p" autocapitalize="off" spellcheck="false" ` +
      `id="bt" placeholder="Persona name" ` +
      `autocomplete="off"></label>
<label class="fld"><span>Start from</span>` +
      `<input data-ac="p" autocapitalize="off" spellcheck="false" id="bs" ` +
      `placeholder="Optional" ` +
      `autocomplete="off"></label>
<label class="fld"><span>Add a skill` +
      `</span><input data-ac="s" autocapitalize="off" spellcheck="false" ` +
      `id="bk" placeholder="Skill name" autocomplete="off">` +
      `</label></div>
<p class="why" id="bmsg" role="status" hidden></p><div ` +
      `class="bsk" id="bsk"></div><div id="bout" aria-live="polite">` +
      `</div></section>
<section class="card" aria-labelledby="calculator-heading">` +
      `<h3 id="calculator-heading">Calculator</h3><div ` +
      `class="bform"><label class="fld"><span>Persona A</span><input ` +
      `data-ac="p" autocapitalize="off" spellcheck="false" id="ca" ` +
      `placeholder="Persona name" autocomplete="off"></label><label ` +
      `class="fld"><span>Persona B</span><input data-ac="p" ` +
      `autocapitalize="off" spellcheck="false" id="cb" placeholder="Persona ` +
      `name" autocomplete="off"></label></div><p class="why" id="abmsg" ` +
      `role="status" hidden></p><div id="cout" ` +
      `aria-live="polite"></div>
<div class="bform"><label class="fld">` +
      `<span>Recipes for</span><input data-ac="p" autocapitalize="off" ` +
      `spellcheck="false" id="cm" placeholder="Persona name" ` +
      `autocomplete="off"></label></div><p class="why" id="cmsg" ` +
      `role="status" hidden></p><div id="mout" aria-live="polite"></div>` +
      `</section>`;
    const say = (id, t) => {
      const m = el.querySelector(id);
      m.textContent = t;
      m.hidden = !t;
    };
    /* names match without caring about case; an unknown name says so instead of vanishing */
    const look = (id) => {
      const inp = el.querySelector(id),
        v = inp.value.trim(),
        p = v ? findP(v) : null;
      if (p) inp.value = p.n;
      return { n: p ? p.n : "", m: v && !p ? `No Persona named "${v}".` : "" };
    };
    const pick = (id, msg) => {
      const r = look(id);
      say(msg, r.m);
      return r.n;
    };
    el.querySelector("#bt").addEventListener("change", () => {
      PT.plan.t = pick("#bt", "#bmsg");
      ptSave();
      renderBuild();
    });
    el.querySelector("#bs").addEventListener("change", () => {
      PT.plan.s = pick("#bs", "#bmsg");
      ptSave();
      renderBuild();
    });
    el.querySelector("#bk").addEventListener("change", (e) => {
      const v = e.target.value.trim(),
        s = findS(v);
      if (s && !PT.plan.sk.includes(s) && PT.plan.sk.length < 8) {
        PT.plan.sk.push(s);
        ptSave();
      }
      say(
        "#bmsg",
        v && !s
          ? `No skill named "${v}".`
          : s && PT.plan.sk.length >= 8 && !PT.plan.sk.includes(s)
            ? "Not added: 8 skills is the most a Persona holds (one source). Remove one first."
            : "",
      );
      e.target.value = "";
      renderBuild();
    });
    el.querySelector("#bsk").addEventListener("click", (e) => {
      const b = e.target.closest("[data-rm]");
      if (!b) return;
      PT.plan.sk = PT.plan.sk.filter((s) => s !== b.dataset.rm);
      ptSave();
      renderBuild();
    });
    for (const id of ["#ca", "#cb"])
      el.querySelector(id).addEventListener("change", () => {
        const a = look("#ca"),
          b = look("#cb");
        PT.calc.a = a.n;
        PT.calc.b = b.n;
        say("#abmsg", [a.m, b.m].filter(Boolean).join(" "));
        ptSave();
        renderCalc();
      });
    el.querySelector("#cm").addEventListener("change", () => {
      PT.calc.m = pick("#cm", "#cmsg");
      ptSave();
      renderCalc();
    });
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-settarget]");
      if (!b) return;
      PT.plan.t = b.dataset.settarget;
      el.querySelector("#bt").value = PT.plan.t;
      ptSave();
      renderFuse();
    });
  }
  document.getElementById("fset").innerHTML = settingsHtml();
  /* a box he's typing in keeps what he typed when a repaint comes in */
  const setV = (id, v) => {
    const i = el.querySelector(id);
    if (i && i !== document.activeElement) i.value = v;
  };
  setV("#bt", PT.plan.t);
  setV("#bs", PT.plan.s);
  setV("#ca", PT.calc.a);
  setV("#cb", PT.calc.b);
  setV("#cm", PT.calc.m);
  renderBuild();
  renderCalc();
}

function renderCalc() {
  const el = document.getElementById("fuse");
  const A = CP[PT.calc.a],
    B = CP[PT.calc.b];
  let h = "";
  if (A && B) {
    const r = fuse(A, B, !!PT.opts.ignore),
      lockedOut = !PT.opts.ignore && COMP.chart[A.ai][B.ai] >= 0;
    h = r
      ? `<p class="calc">${pn(A)} + ${pn(B)} = ${pn(r.p)} <small>${r.p.a} · ` +
        `Lv ${r.p.l}${r.special ? " · special" : ""}</small>` +
        `${flags(r)}</p>${[r.p, A, B]
          .filter((p) => (!usable(p) && !dlcOff(p)) || dlcOff(p))
          .map((p) => `<p class="lockwhy">${esc(whySentence(p))}.</p>`)
          .join("")}`
      : A === B
        ? `<p class="lead">Pick two different Personas.</p>`
        : `<p class="lead">These two don't fuse into anything${lockedOut ? " you can get yet" : ""}.</p>`;
    if (r && r.differ)
      h += `<p class="unsure">Same-Arcana fusion: guides give different rules, so check this one in game.</p>`;
    if (r && r.cap)
      h +=
        `<p class="unsure">These two add up past the highest ${esc(r.p.a)} ` +
        `Persona. The fan data gives the highest one; no guide confirms it, so ` +
        `check in game.</p>`;
  }
  el.querySelector("#cout").innerHTML = h;
  const M = CP[PT.calc.m];
  if (M) {
    const { rs, lockedT } = recipesFor(M);
    const R = recipeRows(M, rs, 0, lockedT, usable);
    const n = lockedT && !PT.opts.locked ? recipesOf(M, true).length : 0;
    const why = !usable(M)
      ? `<p class="lockwhy">${esc(whySentence(M))}.` +
        `${
          n
            ? ` ${more(
                n,
                "recipe opens",
                "recipes open",
              )} once it's unlocked. Turn ` +
              `on "Show what I can't get yet" in Settings to see ` +
              `${n === 1 ? "it" : "them"}.`
            : ""
        }</p>`
      : "";
    el.querySelector("#mout").innerHTML =
      `${why}${
        R.html || !n
          ? `<ul class="rl">${
              R.html || "<li>No recipe you can use yet.</li>"
            }</ul>`
          : ""
      }` + `${flagNote(R.html)}${needLine(R.hidden, !!R.html)}`;
  } else el.querySelector("#mout").innerHTML = "";
}

function renderBuild() {
  const el = document.getElementById("fuse");
  const T = CP[PT.plan.t],
    S = CP[PT.plan.s],
    want = PT.plan.sk;
  el.querySelector("#bsk").innerHTML = want
    .map(
      (s) =>
        `<button type="button" class="skc" data-rm="${esc(s)}" ` +
        `aria-label="Remove ${esc(s)}">${esc(s)} <small>` +
        `${ELN[(SK[s] || [])[0]] || ""}</small> ×</button>`,
    )
    .join("");
  const out = el.querySelector("#bout");
  if (!T && !want.length) {
    out.innerHTML = S
      ? `<p class="lead">See what ${pn(S)} can become on its page, or add a target or skills.</p>`
      : "";
    return;
  }
  if (!T) {
    /* skills only: who learns them, and which targets can hold them all */
    const learners = want
      .map((s) => {
        const ls = COMP.personas
          .filter((p) => learnLv(p, s) != null && shown(p))
          .sort((a, b) => learnLv(a, s) - learnLv(b, s));
        return (
          `<li><span class="res"><b>${esc(s)}</b> <small>` +
          `${ELN[(SK[s] || [])[0]] || ""}` +
          `${
            SK[s] && !SK[s][3] ? " · not passed on" : ""
          }</small></span><span ` +
          `class="with">${
            ls
              .slice(0, 10)
              .map(
                (p) =>
                  `${pn(p, ownCls(p))} <small>${learnLv(p, s) === p.l ? "at base" : "Lv " + learnLv(p, s)}</small>`,
              )
              .join(", ") || "Nobody you can get yet."
          }${ls.length > 10 ? ` <small>and ${ls.length - 10} more</small>` : ""}</span></li>`
        );
      })
      .join("");
    const fits = COMP.personas
      .filter(
        (p) =>
          shown(p) &&
          want.every((s) => learnLv(p, s) != null || canInherit(p, s).ok),
      )
      .map((p) => ({ p, n: want.filter((s) => learnLv(p, s) != null).length }))
      .sort((a, b) => usable(b.p) - usable(a.p) || b.n - a.n || b.p.l - a.p.l)
      .slice(0, 12);
    out.innerHTML =
      `<h4>Who learns them</h4><ul class="bl">${learners}</ul><h4>Targets ` +
      `that can hold all of them</h4><ul class="rl">` +
      `${
        fits
          .map(
            ({ p, n }) =>
              `<li class="${usable(p) ? "" : "dim"}">${pn(p)} <small>${p.a} · Lv ` +
              `${p.l}${n ? ` · learns ${n} itself` : ""}</small> <button ` +
              `type="button" class="sm" data-settarget="${esc(p.n)}" ` +
              `aria-label="Plan ${esc(p.n)}">Plan</button></li>`,
          )
          .join("") || "<li>None you can get yet.</li>"
      }</ul>`;
    return;
  }
  const B = buildPlans(T, want, S);
  let h = "";
  if (B.tooHigh && statusOf(T).s !== "lock")
    h +=
      `<p class="lockwhy">You need to be Lv ${T.l} to fuse ${esc(T.n)}.` +
      `${
        B.plans.length
          ? " The plans below work once you are."
          : ` Turn on "Plan past my progress" in Settings to plan anyway.`
      }</p>`;
  if (!usable(T) && statusOf(T).s === "lock") {
    const lk = statusOf(T).lk;
    h +=
      `<p class="lockwhy">${esc(whySentence(T))}.` +
      `${
        dlcOff(T)
          ? " Mark the pack as owned in Settings."
          : lk.req
            ? ` <button type="button" class="sm" data-reqdone="${lk.req}">I've done ` +
              `this request</button>`
            : ` Turn on "Plan past my progress" in Settings to plan anyway.`
      }</p>`;
  }
  if (T.k === "d")
    h +=
      `<p class="lead">${esc(T.n)} can also be summoned from the ` +
      `compendium, with no level ` +
      `needed${
        dlcOwned(T) && !mine(T)
          ? `, for ${yen(estCost(T))} est. <span class="unsure">One guide ` +
            `(Siliconera) says the first summon is free.</span>`
          : "."
      }</p>`;
  {
    const base = B.nat.filter(([, l]) => l === T.l),
      lat = B.nat.filter(([, l]) => l !== T.l);
    if (base.length)
      h += `<p class="lead">${esc(T.n)} has ${base.map(([s]) => esc(s)).join(", ")} from the start.</p>`;
    if (lat.length)
      h += `<p class="lead">${esc(T.n)} learns ${lat.map(([s, l]) => `${esc(s)} at Lv ${l}`).join(", ")} itself.</p>`;
  }
  {
    const o = mine(T) || {};
    if (o.reg && !o.held)
      h +=
        `<p class="lead">${esc(T.n)} is in your compendium: summon it for ` +
        `${yen(o.cost != null ? o.cost : estCost(T))}` +
        `${o.cost == null ? " est." : "."} Fuse a new one only for other ` +
        `skills.</p>`;
  }
  if ((mine(T) || {}).held)
    h +=
      `<p class="unsure">You carry ${esc(T.n)} now. In the series you can't ` +
      `hold two of the same Persona, so you'd fuse it away first; no P3R ` +
      `guide here confirms it.</p>`;
  if (B.blocked.length)
    h += `<p class="why">${B.blocked.map(([s, w]) => `${esc(s)}: ${esc(w)}`).join(". ")}.</p>`;
  const innate = T.sk.filter(([s, l]) => !l).length;
  if (B.inh.length) {
    h +=
      `<p class="lead">To pass on: ${B.inh.map(esc).join(", ")}. ${esc(T.n)}` +
      ` starts with ${more(innate, "skill", "skills")}. <span ` +
      `class="unsure">One source says 8 is the most. How many skills one ` +
      `fusion passes on isn't confirmed; see Where sources differ in the <a ` +
      `href="#diffs">Guide</a>.</span></p>`;
  }
  if (S && !B.plans.some((p) => p.start))
    h +=
      `<p class="lead">No recipe for ${esc(T.n)} uses ${esc(S.n)}, directly ` +
      `or one fusion back. ${pn(S)}'s page shows what it can become.</p>`;
  const top = B.plans.slice(0, 6);
  for (const pl of top) {
    pl.want = B.inh.length;
    pl.lockedT = B.lockedT;
    pl.lost = B.inh.filter((s) => !pl.cov.has(s));
  }
  const ph = top.map((pl, i) => planHtml(T, pl, i, S)).join("");
  h += top.length
    ? `<ol class="plans">${ph}</ol>` +
      `${
        /<sup class="flag">/.test(ph)
          ? `<p class="lead"><sup class="flag">?</sup> Passing on more than one ` +
            `skill at once isn't confirmed for every level; check in game.</p>`
          : ""
      }` +
      `${
        /class="miss nr"/.test(ph)
          ? `<p class="lead">Have one marked "Not registered" already? Mark it ` +
            `registered on its page.</p>`
          : ""
      }`
    : `<p class="lead">No recipe you can use ` +
      `yet${
        B.skipped
          ? `: ${more(
              B.skipped,
              "recipe needs",
              "recipes need",
            )} Personas you ` +
            `can't get yet. Turn on "Show what I can't get yet" in Settings to see ` +
            `${B.skipped === 1 ? "it" : "them"}`
          : ""
      }.</p>`;
  const rest = B.plans.length - top.length;
  if (rest > 0)
    h +=
      `<p class="lead">${more(
        rest,
        "more recipe ranks",
        "more recipes rank",
      )}` + ` lower. Every recipe is on ${pn(T)}'s page.</p>`;
  out.innerHTML = h;
}

/* the views repaint after checkoffs, level or playthrough changes; paint() refreshes locks first */
function paintComp() {
  const h = decodeURIComponent(location.hash.slice(1));
  /* a repaint replaces the controls; put focus back on the one he was using */
  const a = document.activeElement;
  let sel = null;
  if (a && a !== document.body) {
    if (a.id) sel = "#" + CSS.escape(a.id);
    else
      for (const k of [
        "data-opt",
        "data-own",
        "data-sk",
        "data-pack",
        "data-req",
        "data-pt",
        "data-lreg",
        "data-lheld",
      ])
        if (a.hasAttribute(k)) {
          sel = `[${k}="${CSS.escape(a.getAttribute(k))}"]`;
          break;
        }
  }
  if (!document.getElementById("personas").hidden) renderPersonas();
  if (!document.getElementById("persona").hidden && h.startsWith("p/"))
    renderPersona(h.slice(2));
  if (!document.getElementById("fuse").hidden) renderFuse();
  if (sel && !document.contains(a)) {
    const v =
      document.querySelector(`main section:not([hidden]) ${sel}`) ||
      document.querySelector(`#setpanel ${sel}`);
    if (v) v.focus({ preventScroll: true });
  }
  if (acIn && !acIn.isConnected) acClose();
}
function compEvents() {
  acInit();
  for (const m of [
    document.querySelector("main"),
    document.getElementById("setpanel"),
  ]) {
    m.addEventListener("change", (e) => {
      const t = e.target;
      if (t.dataset.opt) {
        PT.opts[t.dataset.opt] = t.checked;
        ptSave();
        paint();
        return;
      }
      if (t.dataset.pack) {
        PT.dlc[t.dataset.pack] = t.checked;
        ptSave();
        paint();
        return;
      }
      if (t.dataset.req) {
        const n = +t.dataset.req;
        PT.req = PT.req.filter((x) => x !== n);
        if (t.checked) PT.req.push(n);
        ptSave();
        paint();
        return;
      }
      if (t.dataset.pt === "month" || t.dataset.pt === "day") {
        const box = t.closest(".dsel");
        PT.dateK = dateFrom(
          +box.querySelector('[data-pt="month"]').value,
          +box.querySelector('[data-pt="day"]').value,
        );
        ptSave();
        paint();
        return;
      }
      /* the Registered column on the Personas list: a whole Arcana in one pass */
      if (t.dataset.lreg) {
        setOwn(t.dataset.lreg, { reg: t.checked });
        paint();
        return;
      }
      if (t.dataset.lheld) {
        setOwn(t.dataset.lheld, { held: t.checked });
        paint();
        return;
      }
      const own = t.closest(".own");
      if (!own) return;
      const n = own.dataset.n;
      if (t.dataset.own === "reg" || t.dataset.own === "held") {
        const on = t.checked;
        leaveBox(t);
        setOwn(n, { [t.dataset.own]: on });
        paint();
        return;
      }
      /* level, cost and skill fields save without redrawing, so typing moves on to the next field */
      OWN_DIRTY = true;
      const P = CP[n],
        o = mine(P) || {},
        msg = own.querySelector("[data-ownmsg]"),
        say = (x) => {
          if (msg) {
            msg.textContent = x;
            msg.hidden = !x;
            msg.classList.toggle("ok", /Saved/.test(x));
          }
        };
      const head = () => {
        const hb = document.querySelector(
          ".phh [data-gomy],.phh [data-addreg]",
        );
        if (hb) hb.outerHTML = mineBtn(P);
      };
      /* a value it can't use is cleared and says why; only a usable one registers the Persona */
      if (t.dataset.own) {
        const raw = t.value.trim(),
          v = Math.round(+raw),
          lv = t.dataset.own === "lvl",
          bad = !!(t.validity && t.validity.badInput),
          k = t.dataset.own;
        const good =
          !bad && raw !== "" && (lv ? v >= P.l && v <= 99 : v >= 0 && v < 1e7);
        if (good)
          setOwn(n, { [k]: v, ...(o.reg || o.held ? {} : { reg: true }) });
        else if (raw === "" && !bad) {
          if (PT.own[n]) setOwn(n, { [k]: null });
        } else t.value = o[k] != null ? o[k] : "";
        say(
          bad || (raw !== "" && !good)
            ? lv
              ? v >= 1 && v < P.l
                ? `That's below ${n}'s base level, ${P.l}.`
                : `Level runs from ${P.l}, its base level, to 99.`
              : "Cost has to be a whole number of yen, under 10,000,000."
            : good || raw === ""
              ? "Saved"
              : "",
        );
        head();
      } else if (t.dataset.sk) {
        const sk = (o.sk || []).slice();
        while (sk.length < 8) sk.push("");
        const v = t.value.trim(),
          sn = findS(v);
        if (v && !sn) {
          t.value = (o.sk || [])[+t.dataset.sk] || "";
          say(`No skill named "${v}".`);
          return;
        }
        if (sn && !P.sk.some(([s]) => s === sn)) {
          const c = canInherit(P, sn);
          if (!c.ok) {
            sk[+t.dataset.sk] = sn;
            t.value = sn;
            setOwn(n, { sk, ...(o.reg || o.held ? {} : { reg: true }) });
            say(
              `${c.why.startsWith(n) ? c.why : `${sn} can't be passed on by fusion`}. Saved as taught by a skill card.`,
            );
            head();
            return;
          }
        }
        say("Saved");
        sk[+t.dataset.sk] = sn || "";
        t.value = sn || "";
        if (sn || PT.own[n])
          setOwn(n, {
            sk: sk.some(Boolean) ? sk : [],
            ...(o.reg || o.held ? {} : { reg: true }),
          });
        head();
      }
      const chk = own.querySelector('[data-own="reg"]');
      if (chk) chk.checked = !!(mine(CP[n]) || {}).reg;
    });
    m.addEventListener("click", (e) => {
      const t = e.target.closest("[data-plan],[data-make]");
      if (!t) return;
      const put = (id, v) => {
        const i = document.getElementById(id);
        if (i) i.value = v;
      };
      if (t.dataset.plan) {
        PT.plan.t = t.dataset.plan;
        put("bt", PT.plan.t);
        ptSave();
      } else if (t.dataset.make) {
        PT.calc.m = t.dataset.make;
        put("cm", PT.calc.m);
        ptSave();
      }
    });
  }
  /* an Elizabeth request he has handed in, marked from the Persona it unlocks */
  document.querySelector("main").addEventListener("click", (e) => {
    const t = e.target.closest("[data-reqdone]");
    if (!t) return;
    const n = +t.dataset.reqdone;
    if (!PT.req.includes(n)) PT.req.push(n);
    ptSave();
    refreshLocks();
    paint();
  });
  document.querySelector("main").addEventListener("click", (e) => {
    const t = e.target.closest("[data-addreg],[data-gomy]");
    if (!t) return;
    if (t.dataset.addreg) {
      setOwn(t.dataset.addreg, { reg: true, held: true });
      paint();
    }
    const c = document.getElementById("mycopy");
    if (!c) return;
    c.scrollIntoView({ block: "start" });
    const f = c.querySelector('[data-own="reg"]');
    if (f) f.focus({ preventScroll: true });
  });
  /* a name box selects its old value on focus, so a new lookup starts by typing */
  document.addEventListener("focusin", (e) => {
    const t = e.target;
    if (
      t.matches &&
      t.matches(
        'input[data-ac],#lvl,input[data-own="lvl"],input[data-own="cost"]',
      ) &&
      t.value
    )
      setTimeout(() => {
        try {
          t.select();
        } catch (x) {}
      }, 0);
  });
}

/* ---------- type-ahead for Persona and skill boxes (a datalist doesn't work well on iPhone and iPad) ---------- */
const acNorm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
function pNames() {
  return COMP.personas.map((p) => p.n);
}
function acItems(kind, q) {
  const n = acNorm(q);
  if (!n) return [];
  const src =
    kind === "p"
      ? COMP.personas.map((p) => ({ v: p.n, p }))
      : Object.keys(SK).map((s) => ({ v: s }));
  const sc = (x) => {
    const v = acNorm(x.v);
    if (v === n) return -1;
    if (v.startsWith(n)) return 0;
    if (
      x.v
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .some((w) => w.startsWith(n))
    )
      return 1;
    return v.includes(n) ? 2 : 9;
  };
  return src
    .map((x) => ({ ...x, s: sc(x) }))
    .filter((x) => x.s < 9)
    .sort(
      (a, b) =>
        a.s - b.s ||
        (a.p && b.p
          ? a.p.l - b.p.l
          : (parseInt((SK[a.v] || [])[1]) || 0) -
            (parseInt((SK[b.v] || [])[1]) || 0)) ||
        a.v.localeCompare(b.v),
    )
    .slice(0, 8);
}
let acl = null,
  acIn = null,
  acI = -1,
  acRows = [],
  acPress = false;
function acOpen() {
  return !!acl && !acl.hidden;
}
function acClose() {
  if (!acl) return;
  acl.hidden = true;
  acRows = [];
  acI = -1;
  if (acIn) {
    acIn.setAttribute("aria-expanded", "false");
    acIn.removeAttribute("aria-activedescendant");
  }
}
/* against the visible part of the screen, so the iPhone and iPad keyboard never covers the list */
function acPlace() {
  if (!acIn) return;
  const r = acIn.getBoundingClientRect(),
    vv = window.visualViewport,
    vt = vv ? vv.offsetTop : 0,
    vh = vv ? vv.height : innerHeight;
  const below = vt + vh - r.bottom - 8,
    above = r.top - vt - 8,
    up = below < 220 && above > below,
    mh = Math.max(120, up ? above : below);
  acl.style.left =
    Math.max(8, Math.min(r.left, innerWidth - Math.max(r.width, 260) - 8)) +
    "px";
  acl.style.width = Math.max(r.width, 260) + "px";
  acl.style.maxHeight = mh + "px";
  acl.style.bottom = "";
  acl.style.top =
    (up
      ? Math.max(vt + 4, r.top - 4 - Math.min(acl.scrollHeight, mh))
      : r.bottom + 4) + "px";
}
function acShow(inp) {
  acIn = inp;
  acRows = acItems(inp.dataset.ac, inp.value);
  acI = -1;
  if (!acRows.length) {
    acClose();
    return;
  }
  const own = inp.dataset.sk != null && inp.closest(".own"),
    T = own ? CP[own.dataset.n] : null;
  acl.innerHTML = acRows
    .map((x, i) => {
      if (x.p) {
        const A = ARC[x.p.a];
        return (
          `<li role="option" id="acl-${i}" style="--c:${A.c}"><b>${esc(x.v)}</b>` +
          `<small>${esc(x.p.a)} · Lv ${x.p.l}` +
          `${usable(x.p) ? "" : " · can't get yet"}</small></li>`
        );
      }
      const d = SK[x.v] || [],
        no = T && !T.sk.some(([s]) => s === x.v) && !canInherit(T, x.v).ok;
      return (
        `<li role="option" id="acl-${i}"><b>${esc(x.v)}</b><small>` +
        `${esc(
          [ELN[d[0]], d[1], no && `${T.n} can't inherit it`]
            .filter(Boolean)
            .join(" · "),
        )}` +
        `</small></li>`
      );
    })
    .join("");
  acl.hidden = false;
  inp.setAttribute("aria-expanded", "true");
  acMark(0);
  acPlace();
}
function acMark(i) {
  acI = i;
  for (const [k, li] of [...acl.children].entries())
    li.setAttribute("aria-selected", k === i ? "true" : "false");
  if (i >= 0) {
    acIn.setAttribute("aria-activedescendant", "acl-" + i);
    acl.children[i].scrollIntoView({ block: "nearest" });
  } else acIn.removeAttribute("aria-activedescendant");
}
function acPick(i) {
  const x = acRows[i],
    inp = acIn;
  if (!x || !inp) return;
  inp.value = x.v;
  acClose();
  inp.dispatchEvent(new Event("change", { bubbles: true }));
}
function acInit() {
  acl = document.createElement("ul");
  acl.id = "acl";
  acl.setAttribute("role", "listbox");
  acl.hidden = true;
  document.body.appendChild(acl);
  document.addEventListener("focusin", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.ac && !t.hasAttribute("role")) {
      t.setAttribute("role", "combobox");
      t.setAttribute("aria-autocomplete", "list");
      t.setAttribute("aria-controls", "acl");
      t.setAttribute("aria-expanded", "false");
      t.setAttribute("autocomplete", "off");
    }
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.ac) acShow(t);
  });
  document.addEventListener(
    "keydown",
    (e) => {
      const t = e.target;
      if (!(t.dataset && t.dataset.ac) || !acOpen() || t !== acIn) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        acMark(Math.min(acRows.length - 1, acI + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        acMark(Math.max(-1, acI - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        acPick(Math.max(0, acI));
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        acClose();
      }
    },
    true,
  );
  document.addEventListener("focusout", (e) => {
    if (e.target === acIn)
      setTimeout(() => {
        if (!acPress && document.activeElement !== acIn) acClose();
      }, 120);
  });
  acl.addEventListener("pointerdown", (e) => {
    acPress = true;
    e.preventDefault();
  });
  acl.addEventListener("click", (e) => {
    acPress = false;
    const li = e.target.closest("li");
    if (li) acPick(+li.id.slice(4));
  });
  document.addEventListener("pointerup", () =>
    setTimeout(() => {
      acPress = false;
    }, 0),
  );
  window.addEventListener(
    "scroll",
    () => {
      if (acOpen()) acPlace();
    },
    { passive: true },
  );
  if (window.visualViewport)
    for (const ev of ["resize", "scroll"])
      visualViewport.addEventListener(ev, () => {
        if (acOpen()) acPlace();
      });
}
