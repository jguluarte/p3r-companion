const F = require("../lib/harness.js")();
const S = require("../../data/check/recipes_sample.json");
let bad = 0,
  tot = 0;
for (const [t, v] of Object.entries(S))
  for (const key of ["recipes", "recipes2"])
    for (const r of v[key] || []) {
      tot++;
      const A = F.CP[r[0]],
        B = F.CP[r[1]];
      const got = A && B ? F.fuse(A, B, true) : null;
      const n = got && got.p.n;
      if (n !== t) {
        bad++;
        console.log("MISMATCH", key, t, r, "->", n);
      }
    }
console.log("sample", tot - bad, "of", tot);
// reverse completeness vs second source lists where present
for (const [t, v] of Object.entries(S)) {
  if (!v.recipes2) continue;
  const T = F.CP[t];
  const mine = new Set(
    F.recipesOf(T).map((rc) =>
      rc.ings
        .map((p) => p.n)
        .sort()
        .join("+"),
    ),
  );
  const theirs = new Set(v.recipes2.map((r) => [...r].sort().join("+")));
  const extra = [...mine].filter((x) => !theirs.has(x)),
    miss = [...theirs].filter((x) => !mine.has(x));
  if (extra.length || miss.length)
    console.log("REV", t, "extra", extra, "missing", miss);
}
const T = F.table();
let n = 0,
  diff = 0;
for (const [k, l] of T.rv) {
  n += l.length;
  diff += l.filter((e) => e.differ).length;
}
console.log("pairs with a result", n, "same-arcana flagged", diff);
console.log(
  "cost Pixie",
  F.estCost(F.CP["Pixie"]),
  "Thor",
  F.estCost(F.CP["Thor"]),
);
const B = F.buildPlans(F.CP["Jack Frost"], ["Dia", "Mazio", "Agi"], null);
console.log(
  JSON.stringify({
    nat: B.nat,
    inh: B.inh,
    blocked: B.blocked,
    top: B.plans.slice(0, 3).map((p) => ({
      ings: p.rc.ings.map((x) => x.n),
      got: p.got,
      miss: p.miss,
      cost: p.cost,
      sel: p.sel.map((o) => [
        o.X.n,
        o.mode,
        o.rc && o.rc.ings.map((y) => y.n).join("+"),
      ]),
      cov: [...p.cov].map(([s, c]) => [s, c.X.n, c.how, c.by && c.by.n, c.lv]),
    })),
  }),
);
let caps = 0;
for (const [k, l] of T.rv) caps += l.filter((e) => e.cap).length;
console.log(
  "capped pairs",
  caps,
  "Mot recipes",
  F.recipesOf(F.CP["Mot"]).length,
);
