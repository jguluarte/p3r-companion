const F = require("../lib/harness.js")();
const S = require("../../data/check/recipes_sample.json");
for (const [t, v] of Object.entries(S)) {
  if (v.total2_stated == null) continue;
  const rs = F.recipesOf(F.CP[t]);
  const nd = rs.filter((rc) => rc.ings.every((p) => p.k !== "d")).length;
  console.log(
    t,
    "mine",
    rs.length,
    nd,
    "theirs",
    v.total2_stated,
    v.total2_nondlc_stated,
  );
}
const B = F.buildPlans(F.CP["Jack Frost"], ["Dia", "Mazio", "Agi"], null);
console.log(B.blocked, B.inh);
