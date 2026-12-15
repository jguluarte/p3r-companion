const { mk, sleep, errs } = require("./replay.js");
const CHECK = `(()=>{const out=[];
 for(const [g,picks] of WINP){const used=new Map();const pickNames=new Map(picks.filter(x=>x.b).map(x=>[x.b.p.n,x]));
  for(const x of picks){if(!x.b||x.b.how!=="fuse"||!x.b.rc)continue;
   const again=new Set((x.again||[]).map(a=>a.n)),clash=new Set(x.clash||[]),
    uses=new Set(x.uses||[]);
   const txt=howText(x.b,x);
   for(const y of x.b.rc.ings){const o=mine(y)||{};
    const first=new Set((x.first||[]).map(a=>a.n));const noted=again.has(y.n)||clash.has(y.n)||first.has(y.n);
    if(used.has(y.n)&&!noted)out.push(g+' '+x.a+' '+x.b.p.n+': '+y.n+
     ' already used by '+used.get(y.n)+' in the same box, no note | '+txt);
    const other=pickNames.get(y.n);
    if(other&&other!==x&&!noted)out.push(g+' '+x.a+' '+x.b.p.n+': fuses away '+y.n+
     ' which is the '+other.a+' pick ('+other.b.how+'), no note | '+txt);
    if(routeUses(y.n,1e9)&&!noted)out.push(g+' '+x.a+' '+x.b.p.n+': fuses away '+y.n+
     ' which an unchecked route fusion needs, no note | '+txt);
    if(o.held&&!o.reg&&!uses.has(y.n)&&!noted)out.push(g+' '+x.a+' '+x.b.p.n+
     ': uses carried-only '+y.n+' without uses-up note | '+txt);
    used.set(y.n,x.a)}}
  for(const x of picks){if(!x.b)continue;const it0=x.it;
   for(const it of order){if(it.win!==g||it.kind.arcana!==x.a||!earns(it)||state.done.has(it.id))continue;
    const p=PLAN.get(it.id);
    if(p&&p.b&&p.b.p!==x.b.p)out.push(g+' '+x.a+': box says '+x.b.p.n+' but '+md(it.day)+
     ' chip says '+p.b.p.n+' ('+howText(p.b,p)+')')}}}
 return out})()`;
const run = async (label, done, pt, lvl) => {
  const dom = mk(
    JSON.stringify({ done, t: Date.now() }),
    pt ? JSON.stringify(pt) : null,
  );
  const w = dom.window;
  if (lvl) w.localStorage.setItem("p3r-100-lvl", String(lvl));
  await sleep(900);
  const r = w.__ev(CHECK);
  console.log(
    "--",
    label,
    r.length ? "\n   " + [...new Set(r)].join("\n   ") : "ok",
  );
  return w;
};
module.exports = { run, CHECK };
if (require.main === module)
  (async () => {
    const dom = mk();
    await sleep(600);
    const w = dom.window;
    const order = w.__ev("order").map((it) => ({
      id: it.id,
      k: it.day.key,
      slot: it.slot,
      t: it.text,
      ps: !!it.ps,
    }));
    const dhs = [
      ...new Set(order.filter((o) => o.slot === "DH").map((o) => o.k)),
    ];
    const upto = (k) => order.filter((o) => o.k < k).map((o) => o.id);
    const arg = process.argv[2] || "base";
    if (arg === "base")
      for (const k of dhs) await run("in order to " + k, upto(k));
    if (arg === "lv")
      for (const k of dhs)
        await run(
          "in order to " + k + " typed Lv",
          upto(k),
          null,
          k < 20090601
            ? 15
            : k < 20090801
              ? 30
              : k < 20091001
                ? 45
                : k < 20091201
                  ? 60
                  : 75,
        );
    console.log(errs.slice(0, 3));
    process.exit(0);
  })();
