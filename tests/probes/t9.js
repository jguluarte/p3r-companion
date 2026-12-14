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
const own = () =>
  JSON.parse(w.localStorage.getItem("p3r-pt-v1") || '{"own":{}}').own;
const chip = (re) => {
  const lab = [...d.querySelectorAll("label.it")].find((l) =>
    re.test(l.textContent),
  );
  const c = lab && lab.querySelector(".carry");
  return c ? c.textContent : "(none)";
};
(async () => {
  await sleep(400);
  for (const re of [
    /→ Chariot 2/,
    /→ Chariot 3/,
    /→ Hierophant 1/,
    /→ Emperor 1/,
    /→ Strength 2/,
    /→ Hermit 2/,
    /→ Strength 3/,
    /→ Hermit 4/,
  ])
    console.log(re.source, "|", chip(re));
  console.log(
    "UPNEXT",
    [...d.querySelectorAll("#upnext .ur small")].map((x) => x.textContent),
  );
  console.log(
    "PREP 4/21",
    [...d.querySelectorAll('.prep[data-k="20090421"] .chip')].map(
      (x) => x.textContent,
    ),
  );
  const subs = [...d.querySelectorAll("input[data-sub]")];
  const by = (t) =>
    subs.find(
      (s) =>
        s.parentElement.textContent.includes(t) &&
        s.closest(".pstep").textContent.includes(t),
    );
  const step = (t) =>
    [...d.querySelectorAll(".pstep")].find((p) => p.textContent.includes(t));
  const have = step("Have these 4");
  const fuse = step("Fuse 2 Personas");
  const sb = (p, i) => p.querySelectorAll("input[data-sub]")[i];
  const ch = async (b, v) => {
    b.checked = v;
    b.dispatchEvent(new w.Event("change", { bubbles: true }));
    await sleep(40);
  };
  console.log("chip Strength 2 now", chip(/→ Strength 2/));
  // dsum: check the first line of the current slot
  const nowDay = d.querySelector(".day.now");
  console.log("now day", nowDay.id);
  const first = nowDay.querySelector("input[data-id]");
  await ch(first, true);
  await sleep(2200);
  console.log(
    "dsum",
    nowDay.querySelector(".dsum").hidden,
    nowDay.querySelector(".dsum").textContent,
  );
  console.log("errors", errs);
  process.exit(0);
})();
