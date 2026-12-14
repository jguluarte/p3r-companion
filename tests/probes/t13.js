const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const vc = new VirtualConsole();
const errs = [];
vc.on("jsdomError", (e) => errs.push(e.message));
const mk = (st, pt) =>
  new JSDOM(html, {
    runScripts: "dangerously",
    url: "https://x.test/",
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(w) {
      w.Element.prototype.scrollIntoView = function () {};
      w.scrollTo = () => {};
      w.CSS = { escape: (s) => s };
      if (st) w.localStorage.setItem("p3r-100-v1", st);
      if (pt) w.localStorage.setItem("p3r-pt-v1", pt);
    },
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  let dom = mk(),
    w = dom.window,
    d = w.document;
  await sleep(400);
  const ids = [];
  for (const day of d.querySelectorAll("section.day")) {
    if (+day.id.slice(4) >= 20090514) continue;
    for (const b of day.querySelectorAll("input[data-id]"))
      ids.push(b.dataset.id);
  }
  const st = JSON.stringify({ done: ids, t: Date.now() });
  // a saved level on a schedule-carried Persona, no reg/held keys
  dom = mk(
    st,
    JSON.stringify({ v: 1, own: { Onmoraki: { lvl: 12 } }, opts: {} }),
  );
  w = dom.window;
  d = w.document;
  await sleep(500);
  console.log(
    "lvl only keeps carry",
    ((o) =>
      JSON.stringify({ reg: o && o.reg, held: o && o.held, lvl: o && o.lvl }))(
      w.mine({ n: "Onmoraki" }),
    ),
  );
  // old save with explicit marks equal to derived ones: trimmed
  dom = mk(
    st,
    JSON.stringify({
      v: 1,
      own: { Onmoraki: { reg: true, held: true } },
      opts: {},
    }),
  );
  w = dom.window;
  d = w.document;
  await sleep(500);
  console.log(
    "trim keeps reg, drops held",
    JSON.stringify(JSON.parse(w.localStorage.getItem("p3r-pt-v1")).own),
    "t",
    JSON.parse(w.localStorage.getItem("p3r-pt-v1")).t,
  );
  console.log("errors", errs);
  process.exit(0);
})();
