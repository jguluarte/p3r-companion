const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const vc = new VirtualConsole();
const errs = [];
vc.on("jsdomError", (e) => errs.push(e.message));
const dom = new JSDOM(html, {
  runScripts: "dangerously",
  url: "https://x.test/",
  pretendToBeVisual: true,
  virtualConsole: vc,
  beforeParse(w) {
    w.Element.prototype.scrollIntoView = function () {};
    w.scrollTo = () => {};
    w.CSS = { escape: (s) => s };
  },
});
const w = dom.window;
const d = w.document;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const M = (n) => {
  const o = w.eval(`mine({n:${JSON.stringify(n)}})`);
  return o
    ? `${o.reg ? "R" : ""}${o.held ? "H" : ""}${o.route ? "*" : ""}`
    : "-";
};
const show = (lab, ns) =>
  console.log(lab, ns.map((n) => n + ":" + M(n)).join(" "));
const step = (t) =>
  [...d.querySelectorAll(".pstep")].find((p) => p.textContent.includes(t));
const ch = async (b, v) => {
  b.checked = v;
  b.dispatchEvent(new w.Event("change", { bubbles: true }));
  await sleep(40);
};
const sb = (p, i) => p.querySelectorAll("input[data-sub]")[i];
const N = [
  "Ara Mitama",
  "Jack Frost",
  "Silky",
  "Apsaras",
  "Omoikane",
  "Angel",
  "Valkyrie",
  "Forneus",
  "Onmoraki",
  "Pixie",
];
(async () => {
  await sleep(400);
  console.log("has ROUTE_OWN", typeof w.ROUTE_OWN, typeof w.eval("mine"));
  show("start", N);
  const have = step("Have these 4"),
    fuse = step("Fuse 2 Personas");
  await ch(sb(have, 0), true);
  show("have AM", N);
  await ch(fuse.querySelector("input[data-id]"), true);
  show("fuse both", N);
  await ch(sb(fuse, 1), false);
  show("uncheck sub1", N);
  console.log(
    " sub0 still",
    sb(fuse, 0).checked,
    "parent",
    fuse.querySelector("input[data-id]").checked,
  );
  await ch(sb(fuse, 1), true);
  show("recheck sub1", N);
  const v = step("fuse Valkyrie");
  await ch(v.querySelector("input[data-id]"), true);
  show("valk 5/2", N);
  await ch(v.querySelector("input[data-id]"), false);
  show("unvalk", N);
  // explicit override: uncheck Jack Frost carried? set explicit held false on Omoikane
  w.eval('setOwn("Omoikane",{held:false})');
  show("explicit Omo off", N);
  console.log(
    " stored",
    JSON.stringify(JSON.parse(w.localStorage.getItem("p3r-pt-v1")).own),
  );
  w.eval('setOwn("Omoikane",{held:true})');
  console.log(
    " back to base, stored",
    JSON.stringify(JSON.parse(w.localStorage.getItem("p3r-pt-v1")).own),
  );
  // persona page note
  w.location.hash = "#p/" + "omoikane";
  await sleep(200);
  console.log(
    "page note",
    [...d.querySelectorAll(".own .lead")].map((x) => x.textContent)[0],
  );
  console.log("errors", errs);
  process.exit(0);
})();
