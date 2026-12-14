const { JSDOM, VirtualConsole } = require("jsdom");
const fs = require("fs");
const html = fs.readFileSync(process.argv[2], "utf8");
const vc = new VirtualConsole();
const errs = [];
vc.on("jsdomError", (e) => errs.push(e.message));
const mk = (st) =>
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
    },
  });
let dom = mk(),
  w = dom.window,
  d = w.document;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chips = (k) =>
  [...d.querySelectorAll(`#day-${k} .carry`)].map((x) => x.textContent);
const prep = (k) =>
  [...d.querySelectorAll(`.prep[data-k="${k}"] .chip`)].map(
    (x) => x.textContent,
  );
(async () => {
  await sleep(400);
  console.log(
    "lvnote fresh",
    d.querySelector(".lvnote") && d.querySelector(".lvnote").textContent,
  );
  const dorm = [...d.querySelectorAll("label.it")].find((l) =>
    /Language Made Easy/.test(l.textContent),
  );
  console.log("dorm tag", dorm.querySelector(".tag").textContent);
  const mb = [...d.querySelectorAll("label.it")].find((l) =>
    /Last chance for Mad Bull/.test(l.textContent),
  );
  console.log("mad bull miss", !!mb.querySelector(".miss"));
  for (const upto of [20090514, 20090608]) {
    const ids = [];
    for (const day of d.querySelectorAll("section.day")) {
      if (+day.id.slice(4) >= upto) continue;
      for (const b of day.querySelectorAll("input[data-id]"))
        ids.push(b.dataset.id);
      for (const b of day.querySelectorAll("input[data-sub]"))
        ids.push(b.dataset.sub + "~" + b.dataset.n);
    }
    dom = mk(JSON.stringify({ done: ids, t: Date.now() }));
    w = dom.window;
    d = w.document;
    await sleep(500);
    console.log(
      "== upto",
      upto,
      "lvnote",
      d.querySelector(".lvnote") && d.querySelector(".lvnote").textContent,
    );
    for (const k of [
      upto,
      upto + 1,
      upto + 2,
      upto + 3,
      upto + 4,
      upto + 5,
      upto + 6,
    ])
      if (d.getElementById("day-" + k)) {
        const c = chips(k),
          p = prep(k);
        if (c.length || p.length) console.log(k, c, p);
      }
    console.log(
      "held",
      w
        .pNames()
        .filter((n) => (w.mine({ n }) || {}).held)
        .join(", "),
    );
    console.log(
      "reg",
      w
        .pNames()
        .filter((n) => (w.mine({ n }) || {}).reg)
        .join(", "),
    );
  }
  console.log("errors", errs);
  process.exit(0);
})();
