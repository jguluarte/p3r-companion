const F = require("../lib/harness.js")();
const show = (B) =>
  B.plans
    .slice(0, 4)
    .map(
      (p) =>
        `${p.rc.ings.map((x) => x.n).join("+")} got${p.got} clash${p.clash} ` +
        `missW${p.missW} start${p.start} cost${p.cost} ` +
        `complete${p.complete} | ` +
        p.sel
          .map(
            (o) =>
              o.X.n +
              ":" +
              o.mode +
              (o.rc ? "(" + o.rc.ings.map((y) => y.n).join("+") + ")" : ""),
          )
          .join(", "),
    )
    .join("\n");
F.PT.opts.ignore = true;
let B = F.buildPlans(F.CP["Jack Frost"], ["Dia", "Mazio"], null);
console.log(show(B));
const all = B.plans.filter((p) => p.clash);
console.log("plans with clash", all.length, "of", B.plans.length);
F.PT.own["Orpheus"] = { reg: true, held: true };
F.PT.own["Pixie"] = { reg: true };
F.PT.own["Lilim"] = { reg: true };
F.refreshLocks();
B = F.buildPlans(F.CP["Jack Frost"], ["Dia", "Mazio"], null);
console.log("--registered\n" + show(B));
B = F.buildPlans(F.CP["Jack Frost"], ["Dia"], F.CP["Pixie"]);
console.log("--start Pixie\n" + show(B));
F.PT.dlc = {};
B = F.buildPlans(F.CP["Arsene"], [], null);
console.log("--arsene no dlc", B.plans.length, B.skipped, B.lockedT);
const p5 = F.COMP.packs.find((k) => k.personas.includes("Arsene"));
F.PT.dlc[p5.id] = true;
F.refreshLocks();
console.log("arsene lock", F.lockOf("Arsene"));
